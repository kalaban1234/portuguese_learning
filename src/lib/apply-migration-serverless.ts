import 'dotenv/config';
import { Pool, neon } from '@neondatabase/serverless';
import { readFileSync } from 'fs';
import { join } from 'path';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not defined in .env file');
  process.exit(1);
}

const connectionString = DATABASE_URL as string;

async function applyMigration() {
  console.log('🚀 Применение полной SQL миграции к Neon...\n');
  
  try {
    // Используем Pool для прямого подключения (поддерживает множественные команды)
    const pool = new Pool({ connectionString });
    const sql = neon(connectionString);
    
    // Читаем SQL файл
    const sqlFile = join(process.cwd(), 'migrations', 'subscriptions-schema.sql');
    const sqlContent = readFileSync(sqlFile, 'utf-8');
    
    console.log('📄 Загружен файл: migrations/subscriptions-schema.sql');
    console.log('📊 Выполнение миграции (это может занять несколько секунд)...\n');
    
    // Применяем SQL через Pool
    const client = await pool.connect();
    try {
      await client.query(sqlContent);
    } finally {
      client.release();
      await pool.end();
    }
    
    console.log('✅ Миграция успешно применена!\n');
    
    // Проверяем результат
    console.log('🔍 Проверка созданных объектов...\n');
    
    // 1. Проверка таблиц
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('users', 'workspaces', 'workspace_members', 'clients', 'plans', 'subscriptions', 'usage_counters', 'share_links')
      ORDER BY table_name
    `;
    
    console.log('📊 Таблицы:');
    tables.forEach((row: Record<string, unknown>) => {
      console.log(`   ✅ ${row.table_name}`);
    });
    
    // 2. Проверка views
    const views = await sql`
      SELECT table_name 
      FROM information_schema.views 
      WHERE table_schema = 'public' 
      AND table_name IN ('v_subscription_status', 'v_workspace_overview', 'v_client_overview')
      ORDER BY table_name
    `;
    
    console.log('\n👁️  Views:');
    views.forEach((row: Record<string, unknown>) => {
      console.log(`   ✅ ${row.table_name}`);
    });
    
    // 3. Проверка функций
    const functions = await sql`
      SELECT routine_name 
      FROM information_schema.routines 
      WHERE routine_schema = 'public' 
      AND routine_name = 'set_updated_at'
    `;
    
    console.log('\n⚙️  Функции:');
    functions.forEach((row: Record<string, unknown>) => {
      console.log(`   ✅ ${row.routine_name}()`);
    });
    
    // 4. Проверка триггеров
    const triggers = await sql`
      SELECT trigger_name, event_object_table 
      FROM information_schema.triggers 
      WHERE trigger_schema = 'public' 
      AND trigger_name LIKE 'trg_%_updated'
      ORDER BY trigger_name
    `;
    
    console.log('\n⚡ Триггеры:');
    triggers.forEach((row: Record<string, unknown>) => {
      console.log(`   ✅ ${row.trigger_name} на ${row.event_object_table}`);
    });
    
    // 5. Проверка enums
    const enums = await sql`
      SELECT typname 
      FROM pg_type 
      WHERE typname IN ('member_role', 'period_unit', 'subscription_level', 'subscription_status')
      ORDER BY typname
    `;
    
    console.log('\n🔤 Enum типы:');
    enums.forEach((row: Record<string, unknown>) => {
      console.log(`   ✅ ${row.typname}`);
    });
    
    // 6. Проверка планов
    const plansCount = await sql`SELECT COUNT(*) as count FROM plans`;
    console.log(`\n📦 Планов в базе: ${plansCount[0].count}`);
    
    if (Number(plansCount[0].count) > 0) {
      const plansList = await sql`
        SELECT code, name, price_cents, level 
        FROM plans 
        ORDER BY code
      `;
      console.log('📋 Тарифные планы:');
      plansList.forEach((plan: Record<string, unknown>) => {
        const price = plan.price_cents != null ? `€${(Number(plan.price_cents) / 100).toFixed(2)}` : 'Free';
        console.log(`   • ${plan.code}: ${plan.name} (${price}, ${plan.level})`);
      });
    }
    
    console.log('\n🎉 Все готово! Схема подписок успешно установлена.\n');
    console.log('💡 Следующие шаги:');
    console.log('   - Запустите: npm run db:studio (просмотр данных в Drizzle Studio)');
    console.log('   - Запустите: npm run db:check (проверка подключения)');
    console.log('   - Теперь можно создавать UI компоненты дашборда!');
    
    return true;
    
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('\n❌ Ошибка при применении миграции:');
    console.error(message);
    
    if (typeof message === 'string' && message.includes('relation') && message.includes('does not exist')) {
      console.error('\n💡 Возможная причина: отсутствует таблица profiles');
      console.error('   Эта миграция предполагает, что таблица profiles уже существует');
      console.error('   Если это не так, закомментируйте строку profile_id в таблице clients');
    } else if (typeof message === 'string' && message.includes('already exists')) {
      console.error('\n💡 Некоторые объекты уже существуют - это нормально');
      console.error('   Миграция идемпотентна и использует IF NOT EXISTS');
    }
    
    return false;
  }
}

// Запуск миграции
applyMigration()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Неожиданная ошибка:', error);
    process.exit(1);
  });
