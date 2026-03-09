import 'dotenv/config';
import { Pool } from '@neondatabase/serverless';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not defined in .env file');
  process.exit(1);
}

async function removeTelegramTables() {
  console.log('🗑️  Удаление таблиц телеграм бота...\n');
  
  try {
    const pool = new Pool({ connectionString: DATABASE_URL });
    const client = await pool.connect();
    
    try {
      // Сначала проверим, какие таблицы существуют
      const result = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('meals', 'digests', 'profiles', 'chat_logs', 'meals_draft')
        ORDER BY table_name
      `);
      
      const existingTables = result.rows.map((row: Record<string, unknown>) => row.table_name);
      
      if (existingTables.length === 0) {
        console.log('ℹ️  Таблицы телеграм бота не найдены - нечего удалять');
        return true;
      }
      
      console.log('📊 Найденные таблицы телеграм бота:');
      existingTables.forEach(table => {
        console.log(`   • ${table}`);
      });
      
      // Удаляем таблицы в правильном порядке (с учетом foreign keys)
      const tablesToDrop = ['meals', 'digests', 'chat_logs', 'meals_draft', 'profiles'];
      
      console.log('\n🗑️  Удаление таблиц...');
      for (const table of tablesToDrop) {
        if (existingTables.includes(table)) {
          await client.query(`DROP TABLE IF EXISTS ${table} CASCADE`);
          console.log(`   ✅ Удалена: ${table}`);
        } else {
          console.log(`   ⏭️  Пропущена: ${table} (не существует)`);
        }
      }
      
      // Проверяем, что таблицы действительно удалены
      const checkResult = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('meals', 'digests', 'profiles', 'chat_logs', 'meals_draft')
        ORDER BY table_name
      `);
      
      if (checkResult.rows.length === 0) {
        console.log('\n✅ Все таблицы телеграм бота успешно удалены!');
      } else {
        console.log('\n⚠️  Некоторые таблицы не удалены:');
        checkResult.rows.forEach((row: Record<string, unknown>) => {
          console.log(`   • ${row.table_name}`);
        });
      }
      
      // Показываем оставшиеся таблицы
      const remainingResult = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name
      `);
      
      console.log('\n📊 Оставшиеся таблицы в базе:');
      remainingResult.rows.forEach((row: Record<string, unknown>) => {
        console.log(`   ✅ ${row.table_name}`);
      });
      
      console.log('\n🎉 Очистка завершена!');
      console.log('💡 Теперь в базе остались только таблицы подписок');
      
    } finally {
      client.release();
      await pool.end();
    }
    
    return true;
    
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('\n❌ Ошибка при удалении таблиц:');
    console.error(message);
    return false;
  }
}

// Запуск удаления
removeTelegramTables()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Неожиданная ошибка:', error);
    process.exit(1);
  });

