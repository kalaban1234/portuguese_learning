import 'dotenv/config';
import { db } from './db';
import { sql } from 'drizzle-orm';

export async function checkDatabase() {
  console.log('🔍 Проверка подключения к Neon...');
  
  try {
    // Проверка базового подключения
    await db.execute(sql`SELECT 1 as test`);
    console.log('✅ Подключение к Neon работает!');
    
    // Проверка существования таблиц подписок
    const tables = await db.execute(sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('users', 'workspaces', 'clients', 'plans', 'subscriptions', 'workspace_members', 'usage_counters', 'share_links')
      ORDER BY table_name
    `);
    
    console.log('\n📊 Проверка таблиц подписок:');
    const expectedTables = ['users', 'workspaces', 'clients', 'plans', 'subscriptions', 'workspace_members', 'usage_counters', 'share_links'];
    const foundTables = tables.rows.map((row: Record<string, unknown>) => row.table_name);
    
    if (foundTables.length === 0) {
      console.log('❌ Таблицы подписок не найдены');
      console.log('💡 Запустите миграцию: npm run db:push');
      return false;
    }
    
    expectedTables.forEach(tableName => {
      if (foundTables.includes(tableName)) {
        console.log(`✅ ${tableName}`);
      } else {
        console.log(`❌ ${tableName} - не найдена`);
      }
    });
    
    // Проверка старых таблиц телеграм бота
    const oldTables = await db.execute(sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('meals', 'digests', 'profiles', 'chat_logs')
      ORDER BY table_name
    `);
    
    console.log('\n🤖 Существующие таблицы телеграм бота:');
    if (oldTables.rows.length > 0) {
      oldTables.rows.forEach((row: Record<string, unknown>) => {
        console.log(`✅ ${row.table_name}`);
      });
    } else {
      console.log('ℹ️  Старые таблицы не найдены (возможно, новая база)');
    }
    
    // Проверка планов
    if (foundTables.includes('plans')) {
      const plansCount = await db.execute(sql`SELECT COUNT(*) as count FROM plans`);
      console.log(`\n📦 Планов в базе: ${plansCount.rows[0].count}`);
      
      if (Number(plansCount.rows[0].count) === 0) {
        console.log('💡 Запустите seed для добавления тестовых планов: npm run db:seed');
      } else {
        const plansList = await db.execute(sql`SELECT code, name FROM plans ORDER BY code`);
        console.log('📋 Доступные планы:');
        plansList.rows.forEach((plan: Record<string, unknown>) => {
          console.log(`   • ${plan.code}: ${plan.name}`);
        });
      }
    }
    
    console.log('\n🎉 Проверка завершена успешно!');
    return true;
    
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('\n❌ Ошибка подключения к Neon:');
    
    if (typeof message === 'string' && message.includes('DATABASE_URL is not defined')) {
      console.error('🔧 DATABASE_URL не найден в .env файле');
      console.error('💡 Создайте файл .env с правильной строкой подключения к Neon');
    } else if (typeof message === 'string' && message.includes('password authentication failed')) {
      console.error('🔐 Неверный пароль или пользователь');
      console.error('💡 Проверьте credentials в DATABASE_URL');
    } else if (typeof message === 'string' && message.includes('does not exist')) {
      console.error('🗄️  База данных не существует');
      console.error('💡 Проверьте имя базы данных в DATABASE_URL');
    } else if (typeof message === 'string' && message.includes('connection')) {
      console.error('🌐 Проблема с сетевым подключением');
      console.error('💡 Проверьте интернет соединение и URL Neon');
    } else {
      console.error(error);
    }
    
    return false;
  }
}

// Запуск проверки, если файл вызывается напрямую
if (require.main === module) {
  checkDatabase()
    .then((success) => {
      process.exit(success ? 0 : 1);
    })
    .catch(() => {
      process.exit(1);
    });
}
