import 'dotenv/config';
import { Pool } from '@neondatabase/serverless';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not defined in .env file');
  process.exit(1);
}

async function cleanTables() {
  console.log('🧹 Удаление старых таблиц подписок...\n');
  
  try {
    const pool = new Pool({ connectionString: DATABASE_URL });
    const client = await pool.connect();
    
    try {
      // Удаляем таблицы в правильном порядке (с учетом foreign keys)
      const tablesToDrop = [
        'share_links',
        'usage_counters',
        'subscriptions',
        'clients',
        'workspace_members',
        'workspaces',
        'plans',
        'users'
      ];
      
      console.log('📊 Удаление таблиц...');
      for (const table of tablesToDrop) {
        await client.query(`DROP TABLE IF EXISTS ${table} CASCADE`);
        console.log(`   ✅ Удалена: ${table}`);
      }
      
      // Удаляем views
      const viewsToDrop = ['v_subscription_status', 'v_workspace_overview', 'v_client_overview'];
      console.log('\n👁️  Удаление views...');
      for (const view of viewsToDrop) {
        await client.query(`DROP VIEW IF EXISTS ${view} CASCADE`);
        console.log(`   ✅ Удалена: ${view}`);
      }
      
      // Удаляем enums
      const enumsToDrop = ['member_role', 'period_unit', 'subscription_level', 'subscription_status'];
      console.log('\n🔤 Удаление enum типов...');
      for (const enumType of enumsToDrop) {
        await client.query(`DROP TYPE IF EXISTS ${enumType} CASCADE`);
        console.log(`   ✅ Удален: ${enumType}`);
      }
      
      // Удаляем функцию
      console.log('\n⚙️  Удаление функций...');
      await client.query(`DROP FUNCTION IF EXISTS set_updated_at() CASCADE`);
      console.log(`   ✅ Удалена: set_updated_at()`);
      
      console.log('\n✅ Очистка завершена!\n');
      console.log('💡 Теперь запустите: npm run db:migrate:full');
      
    } finally {
      client.release();
      await pool.end();
    }
    
    return true;
    
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('\n❌ Ошибка при очистке:');
    console.error(message);
    return false;
  }
}

// Запуск очистки
cleanTables()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Неожиданная ошибка:', error);
    process.exit(1);
  });

