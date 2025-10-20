import 'dotenv/config';
import { db } from './db';
import { plans } from '../db/schema';

export async function seedPlans() {
  try {
    // Вставляем планы подписок
    await db.insert(plans).values([
      {
        code: 'free',
        name: 'Free',
        description: 'До 5 клиентов, без бренд-настроек',
        priceCents: null,
        currency: 'EUR',
        periodValue: 1,
        periodUnit: 'month',
        level: 'workspace',
        quotas: {
          max_clients: 5,
          weekly_digest: true
        }
      },
      {
        code: 'pro',
        name: 'Pro',
        description: 'До 100 клиентов, бренд-настройки, гостевые ссылки',
        priceCents: 1900,
        currency: 'EUR',
        periodValue: 1,
        periodUnit: 'month',
        level: 'workspace',
        quotas: {
          max_clients: 100,
          weekly_digest: true,
          share_links: true
        }
      },
      {
        code: 'b2c',
        name: 'B2C',
        description: 'Индивидуальная подписка для клиента',
        priceCents: 500,
        currency: 'EUR',
        periodValue: 1,
        periodUnit: 'month',
        level: 'client',
        quotas: {
          max_photos_week: 200,
          weekly_digest: true
        }
      }
    ]).onConflictDoNothing();

    console.log('✅ Plans seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding plans:', error);
    throw error;
  }
}

// Запуск seed, если файл вызывается напрямую
if (require.main === module) {
  seedPlans()
    .then(() => {
      console.log('Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}
