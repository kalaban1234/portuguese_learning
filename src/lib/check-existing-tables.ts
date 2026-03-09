import 'dotenv/config';
import { Pool } from '@neondatabase/serverless';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not defined in .env file');
  process.exit(1);
}

async function checkTables() {
  console.log('🔍 Проверка существующих таблиц в базе данных...\n');
  
  try {
    const pool = new Pool({ connectionString: DATABASE_URL });
    const client = await pool.connect();
    
    try {
      // Получаем все таблицы в схеме public
      const result = await client.query(`
        SELECT table_name, 
               (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='public' AND columns.table_name=tables.table_name) as column_count
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name
      `);
      
      console.log('📊 Все таблицы в базе данных:');
      result.rows.forEach((row: Record<string, unknown>, index: number) => {
        console.log(`   ${index + 1}. ${row.table_name} (${row.column_count} колонок)`);
      });
      
      // Проверяем таблицы телеграм бота
      const telegramTables = ['meals', 'digests', 'profiles', 'chat_logs', 'meals_draft'];
      const existingTables = result.rows.map((row: Record<string, unknown>) => row.table_name);
      
      console.log('\n🤖 Таблицы телеграм бота:');
      telegramTables.forEach(tableName => {
        if (existingTables.includes(tableName)) {
          console.log(`   ✅ ${tableName} - найдена`);
        } else {
          console.log(`   ❌ ${tableName} - отсутствует`);
        }
      });
      
      // Проверяем таблицы подписок
      const subscriptionTables = ['users', 'workspaces', 'workspace_members', 'clients', 'plans', 'subscriptions', 'usage_counters', 'share_links'];
      
      console.log('\n💳 Таблицы подписок:');
      subscriptionTables.forEach(tableName => {
        if (existingTables.includes(tableName)) {
          console.log(`   ✅ ${tableName} - найдена`);
        } else {
          console.log(`   ❌ ${tableName} - отсутствует`);
        }
      });
      
    } finally {
      client.release();
      await pool.end();
    }
    
    return true;
    
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('\n❌ Ошибка при проверке таблиц:');
    console.error(message);
    return false;
  }
}

// Запуск проверки
checkTables()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Неожиданная ошибка:', error);
    process.exit(1);
  });

