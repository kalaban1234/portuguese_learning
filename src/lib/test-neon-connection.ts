import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-http';
import { sql } from 'drizzle-orm';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not defined in environment variables');
  process.exit(1);
}

const connectionString = DATABASE_URL as string;

// Extract host and database from URL for display
const urlMatch = connectionString.match(/@([^/]+)\/([^?]+)/);
const host = urlMatch ? urlMatch[1] : 'unknown';
const database = urlMatch ? urlMatch[2] : 'unknown';

async function testConnection() {
  console.log('🔍 Тестирование подключения к Neon...');
  console.log(`📡 Host: ${host}`);
  console.log(`🗄️  Database: ${database}\n`);
  
  try {
    const db = drizzle(connectionString);
    
    // Тест 1: Базовое подключение
    console.log('1️⃣ Проверка базового подключения...');
    const result = await db.execute(sql`SELECT 1 as test, NOW() as current_time`);
    console.log(`✅ Подключение успешно! Время сервера: ${result.rows[0].current_time}`);
    
    // Тест 2: Проверка версии PostgreSQL
    console.log('\n2️⃣ Проверка версии PostgreSQL...');
    const version = await db.execute(sql`SELECT version()`);
    console.log(`✅ ${String(version.rows[0].version).split(',')[0]}`);
    
    // Тест 3: Список существующих таблиц
    console.log('\n3️⃣ Проверка существующих таблиц в схеме public...');
    const tables = await db.execute(sql`
      SELECT table_name, 
             (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='public' AND columns.table_name=tables.table_name) as column_count
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    if (tables.rows.length === 0) {
      console.log('ℹ️  Таблицы не найдены - это новая пустая база данных');
      console.log('\n💡 Следующие шаги:');
      console.log('   1. Скопируйте эту строку подключения в .env файл');
      console.log('   2. Запустите: npm run db:push (применить миграцию)');
      console.log('   3. Запустите: npm run db:seed (добавить тестовые планы)');
    } else {
      console.log(`📊 Найдено таблиц: ${tables.rows.length}`);
      tables.rows.forEach((row: Record<string, unknown>, index: number) => {
        console.log(`   ${index + 1}. ${row.table_name} (${row.column_count} колонок)`);
      });
      
      // Проверка таблиц подписок
      console.log('\n4️⃣ Проверка таблиц подписок...');
      const subscriptionTables = ['users', 'workspaces', 'workspace_members', 'clients', 'plans', 'subscriptions', 'usage_counters', 'share_links'];
      const existingTableNames = tables.rows.map((row: Record<string, unknown>) => row.table_name);
      
      let missingTables = 0;
      subscriptionTables.forEach(tableName => {
        if (existingTableNames.includes(tableName)) {
          console.log(`✅ ${tableName}`);
        } else {
          console.log(`❌ ${tableName} - отсутствует`);
          missingTables++;
        }
      });
      
      if (missingTables > 0) {
        console.log(`\n⚠️  Отсутствует ${missingTables} таблиц подписок`);
        console.log('💡 Запустите: npm run db:push (применить миграцию)');
      }
      
      // Проверка старых таблиц бота
      console.log('\n5️⃣ Проверка таблиц телеграм бота...');
      const botTables = ['meals', 'digests', 'profiles', 'chat_logs', 'meals_draft'];
      botTables.forEach(tableName => {
        if (existingTableNames.includes(tableName)) {
          console.log(`✅ ${tableName}`);
        } else {
          console.log(`ℹ️  ${tableName} - отсутствует`);
        }
      });
      
      // Если есть таблица plans, проверим данные
      if (existingTableNames.includes('plans')) {
        console.log('\n6️⃣ Проверка планов подписок...');
        const plansCount = await db.execute(sql`SELECT COUNT(*) as count FROM plans`);
        console.log(`📦 Планов в базе: ${plansCount.rows[0].count}`);
        
        if (Number(plansCount.rows[0].count) > 0) {
          const plansList = await db.execute(sql`SELECT code, name, price_cents, level FROM plans ORDER BY code`);
          console.log('📋 Список планов:');
          plansList.rows.forEach((plan: Record<string, unknown>) => {
            const price = plan.price_cents != null ? `€${(Number(plan.price_cents) / 100).toFixed(2)}` : 'Free';
            console.log(`   • ${plan.code}: ${plan.name} (${price}, ${plan.level})`);
          });
        } else {
          console.log('💡 Запустите: npm run db:seed (добавить тестовые планы)');
        }
      }
    }
    
    console.log('\n🎉 Тест подключения завершен успешно!');
    console.log('\n📝 Чтобы использовать это подключение:');
    console.log('   Добавьте в .env файл:');
    console.log(`   DATABASE_URL="${connectionString}"`);
    
    return true;
    
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('\n❌ Ошибка подключения к Neon:');
    
    if (typeof message === 'string' && message.includes('password authentication failed')) {
      console.error('🔐 Ошибка: Неверный пароль или пользователь');
    } else if (typeof message === 'string' && message.includes('does not exist')) {
      console.error('🗄️  Ошибка: База данных не существует');
    } else if (typeof message === 'string' && (message.includes('timeout') || message.includes('ECONNREFUSED'))) {
      console.error('🌐 Ошибка: Не удается подключиться к серверу');
      console.error('   Проверьте интернет соединение');
    } else if (typeof message === 'string' && message.includes('SSL')) {
      console.error('🔒 Ошибка SSL подключения');
    } else {
      console.error('Детали ошибки:');
      console.error(message);
    }
    
    console.error('\n💡 Рекомендации:');
    console.error('   1. Проверьте, что база данных активна в Neon Dashboard');
    console.error('   2. Убедитесь, что строка подключения актуальна');
    console.error('   3. Проверьте firewall и сетевые настройки');
    
    return false;
  }
}

// Запуск теста
testConnection()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Неожиданная ошибка:', error);
    process.exit(1);
  });
