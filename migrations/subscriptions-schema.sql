/*============================================================
  SUBSCRIPTIONS DASHBOARD — MVP SCHEMA (Neon/Postgres, Drizzle-friendly)
  — DOES NOT MODIFY existing meals/digests/profiles/chat_logs
  — Adds multitenancy, roles, clients, plans, subscriptions, quotas
============================================================*/

SET search_path = public;

/*----------------------------
  0) Enums & helpers
----------------------------*/
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'member_role') THEN
    CREATE TYPE member_role AS ENUM ('owner','admin','coach','analyst','viewer');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'period_unit') THEN
    CREATE TYPE period_unit AS ENUM ('day','week','month','year');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'subscription_level') THEN
    CREATE TYPE subscription_level AS ENUM ('workspace','client');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'subscription_status') THEN
    CREATE TYPE subscription_status AS ENUM ('inactive','trialing','active','past_due','canceled');
  END IF;
END$$;

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END$$ LANGUAGE plpgsql;

/*----------------------------
  1) users — Clerk cache
----------------------------*/
CREATE TABLE IF NOT EXISTS users (
  id              BIGSERIAL PRIMARY KEY,
  clerk_user_id   TEXT        NOT NULL UNIQUE,
  email           TEXT,
  full_name       TEXT,
  avatar_url      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS users_clerk_idx ON users(clerk_user_id);

DROP TRIGGER IF EXISTS trg_users_updated ON users;
CREATE TRIGGER trg_users_updated
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/*----------------------------
  2) workspaces — tenants
----------------------------*/
CREATE TABLE IF NOT EXISTS workspaces (
  id              BIGSERIAL PRIMARY KEY,
  owner_user_id   BIGINT      NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  name            TEXT        NOT NULL,
  slug            TEXT        UNIQUE,
  settings        JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ws_owner_idx ON workspaces(owner_user_id);

DROP TRIGGER IF EXISTS trg_ws_updated ON workspaces;
CREATE TRIGGER trg_ws_updated
  BEFORE UPDATE ON workspaces
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/*----------------------------
  3) workspace_members — roles
----------------------------*/
CREATE TABLE IF NOT EXISTS workspace_members (
  id              BIGSERIAL PRIMARY KEY,
  workspace_id    BIGINT       NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id         BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role            member_role  NOT NULL DEFAULT 'viewer',
  invited_by      BIGINT       REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, user_id)
);
CREATE INDEX IF NOT EXISTS wsm_ws_idx   ON workspace_members(workspace_id);
CREATE INDEX IF NOT EXISTS wsm_user_idx ON workspace_members(user_id);

DROP TRIGGER IF EXISTS trg_wsm_updated ON workspace_members;
CREATE TRIGGER trg_wsm_updated
  BEFORE UPDATE ON workspace_members
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/*----------------------------
  4) clients — end users
  Link to your profiles/Telegram/chat_id
----------------------------*/
CREATE TABLE IF NOT EXISTS clients (
  id               BIGSERIAL PRIMARY KEY,
  workspace_id     BIGINT      NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  profile_id       BIGINT      REFERENCES profiles(id) ON DELETE SET NULL,
  telegram_id      BIGINT,
  chat_id          BIGINT,
  assigned_coach   BIGINT      REFERENCES users(id) ON DELETE SET NULL,
  note             TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, telegram_id)
);
CREATE INDEX IF NOT EXISTS clients_ws_idx     ON clients(workspace_id);
CREATE INDEX IF NOT EXISTS clients_tele_idx   ON clients(telegram_id);
CREATE INDEX IF NOT EXISTS clients_chat_idx   ON clients(chat_id);

DROP TRIGGER IF EXISTS trg_clients_updated ON clients;
CREATE TRIGGER trg_clients_updated
  BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/*----------------------------
  5) plans — SKUs & quotas
----------------------------*/
CREATE TABLE IF NOT EXISTS plans (
  id               BIGSERIAL PRIMARY KEY,
  code             TEXT UNIQUE,
  name             TEXT NOT NULL,
  description      TEXT,
  price_cents      INTEGER,
  currency         TEXT,
  period_value     INTEGER NOT NULL DEFAULT 1,
  period_unit      period_unit NOT NULL DEFAULT 'month',
  level            subscription_level NOT NULL DEFAULT 'workspace',
  quotas           JSONB,
  metadata         JSONB,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_plans_updated ON plans;
CREATE TRIGGER trg_plans_updated
  BEFORE UPDATE ON plans
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/*----------------------------
  6) subscriptions — WS or Client
----------------------------*/
CREATE TABLE IF NOT EXISTS subscriptions (
  id                   BIGSERIAL PRIMARY KEY,
  level                subscription_level NOT NULL,
  workspace_id         BIGINT             REFERENCES workspaces(id) ON DELETE CASCADE,
  client_id            BIGINT             REFERENCES clients(id)    ON DELETE CASCADE,
  plan_id              BIGINT             NOT NULL REFERENCES plans(id) ON DELETE RESTRICT,

  status               subscription_status NOT NULL DEFAULT 'inactive',
  trial_end_at         TIMESTAMPTZ,
  start_at             TIMESTAMPTZ,
  current_period_end   TIMESTAMPTZ,
  canceled_at          TIMESTAMPTZ,

  provider             TEXT,
  provider_customer_id TEXT,
  provider_sub_id      TEXT,
  provider_price_id    TEXT,
  provider_data        JSONB,

  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT subscriptions_owner_chk CHECK (
    (level = 'workspace' AND workspace_id IS NOT NULL AND client_id IS NULL)
    OR
    (level = 'client'    AND client_id    IS NOT NULL AND workspace_id IS NOT NULL)
  )
);
CREATE INDEX IF NOT EXISTS subs_ws_idx     ON subscriptions(workspace_id) WHERE level='workspace';
CREATE INDEX IF NOT EXISTS subs_cl_idx     ON subscriptions(client_id)    WHERE level='client';
CREATE INDEX IF NOT EXISTS subs_status_idx ON subscriptions(status);

DROP TRIGGER IF EXISTS trg_subs_updated ON subscriptions;
CREATE TRIGGER trg_subs_updated
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/*----------------------------
  7) usage_counters — quotas metering
----------------------------*/
CREATE TABLE IF NOT EXISTS usage_counters (
  id              BIGSERIAL PRIMARY KEY,
  workspace_id    BIGINT REFERENCES workspaces(id) ON DELETE CASCADE,
  client_id       BIGINT REFERENCES clients(id)    ON DELETE CASCADE,
  metric          TEXT   NOT NULL,
  period_start    DATE   NOT NULL,
  period_end      DATE   NOT NULL,
  value           INTEGER NOT NULL DEFAULT 0,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, client_id, metric, period_start, period_end)
);
CREATE INDEX IF NOT EXISTS uc_ws_metric_idx ON usage_counters(workspace_id, metric, period_start);
CREATE INDEX IF NOT EXISTS uc_client_idx    ON usage_counters(client_id, metric, period_start);

/*----------------------------
  8) share_links — optional guest access
----------------------------*/
CREATE TABLE IF NOT EXISTS share_links (
  id              BIGSERIAL PRIMARY KEY,
  workspace_id    BIGINT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  created_by      BIGINT NOT NULL REFERENCES users(id)      ON DELETE CASCADE,
  scope           JSONB  NOT NULL,
  token_hash      TEXT   NOT NULL UNIQUE,
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at      TIMESTAMPTZ
);

/*----------------------------
  9) views — for dashboard
----------------------------*/
CREATE OR REPLACE VIEW v_subscription_status AS
SELECT
  s.id,
  s.level,
  s.workspace_id,
  s.client_id,
  s.plan_id,
  s.status,
  s.trial_end_at,
  s.start_at,
  s.current_period_end,
  s.canceled_at,
  CASE
    WHEN s.status = 'canceled' THEN 'canceled'
    WHEN s.current_period_end IS NOT NULL AND s.current_period_end < NOW() THEN 'inactive'
    ELSE s.status::TEXT
  END AS effective_status
FROM subscriptions s;

CREATE OR REPLACE VIEW v_workspace_overview AS
SELECT
  w.id AS workspace_id,
  w.name,
  COUNT(DISTINCT c.id)                        AS clients_total,
  COUNT(DISTINCT m.user_id) FILTER (WHERE m.role IN ('owner','admin','coach')) AS coaches_total,
  COUNT(DISTINCT s.id) FILTER (WHERE s.level='workspace' AND (s.status IN ('trialing','active'))) AS active_ws_subs,
  COUNT(DISTINCT s2.id) FILTER (WHERE s2.level='client' AND (s2.status IN ('trialing','active')))  AS active_client_subs
FROM workspaces w
LEFT JOIN clients c           ON c.workspace_id = w.id
LEFT JOIN workspace_members m ON m.workspace_id = w.id
LEFT JOIN subscriptions s     ON s.workspace_id = w.id AND s.level='workspace'
LEFT JOIN subscriptions s2    ON s2.workspace_id = w.id AND s2.level='client'
GROUP BY w.id, w.name;

CREATE OR REPLACE VIEW v_client_overview AS
SELECT
  c.id            AS client_id,
  c.workspace_id,
  c.telegram_id,
  c.chat_id,
  c.profile_id,
  c.assigned_coach,
  s.status        AS sub_status,
  s.current_period_end,
  s.plan_id
FROM clients c
LEFT JOIN LATERAL (
  SELECT s1.*
  FROM subscriptions s1
  WHERE s1.level='client' AND s1.client_id=c.id
  ORDER BY s1.created_at DESC
  LIMIT 1
) s ON TRUE;

/*----------------------------
  10) helpful indexes for existing data (non-destructive)
----------------------------*/
CREATE INDEX IF NOT EXISTS meals_chat_idx   ON meals(chat_id, eaten_at DESC);
CREATE INDEX IF NOT EXISTS digests_chat_idx ON digests(chat_id, for_date DESC);

/*----------------------------
  11) seed plans (idempotent)
----------------------------*/
INSERT INTO plans (code, name, description, price_cents, currency, period_value, period_unit, level, quotas)
VALUES
  ('free',  'Free',  'До 5 клиентов, без бренд-настроек',                 NULL, 'EUR', 1, 'month', 'workspace', '{"max_clients":5,"weekly_digest":true}'::jsonb),
  ('pro',   'Pro',   'До 100 клиентов, бренд-настройки, гостевые ссылки',  1900, 'EUR', 1, 'month', 'workspace', '{"max_clients":100,"weekly_digest":true,"share_links":true}'::jsonb),
  ('b2c',   'B2C',   'Индивидуальная подписка для клиента',                 500, 'EUR', 1, 'month', 'client',    '{"max_photos_week":200,"weekly_digest":true}'::jsonb)
ON CONFLICT (code) DO NOTHING;

