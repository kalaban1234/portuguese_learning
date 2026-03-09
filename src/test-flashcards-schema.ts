import 'dotenv/config'
import { drizzle } from 'drizzle-orm/neon-http'

const db = drizzle(process.env.DATABASE_URL!)

async function testFlashcardsSchema() {
  try {
    console.log('🔄 Тестирую схему flashcards...')
    
    // Проверяем, что схема существует
    const schemaCheck = await db.execute(`
      SELECT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name = 'flashcards';
    `)
    
    if (schemaCheck.rows.length === 0) {
      console.log('❌ Схема flashcards не найдена')
      return
    }
    
    console.log('✅ Схема flashcards найдена')
    
    // Проверяем таблицы в схеме flashcards
    const tablesCheck = await db.execute(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'flashcards' 
      ORDER BY table_name;
    `)
    
    console.log('📊 Таблицы в схеме flashcards:')
    tablesCheck.rows.forEach((row: Record<string, unknown>, index: number) => {
      console.log(`${index + 1}. ${row.table_name}`)
    })
    
    // Тестируем вставку данных
    console.log('🔄 Тестирую вставку данных...')
    
    const insertUser = await db.execute(`
      INSERT INTO flashcards.users (name, email) 
      VALUES ('João Silva', 'joao@example.com') 
      RETURNING id, name, email;
    `)
    
    console.log('✅ Пользователь создан:', insertUser.rows[0])
    
    const insertCard = await db.execute(`
      INSERT INTO flashcards.flashcards (user_id, portuguese, english, difficulty) 
      VALUES (${insertUser.rows[0].id}, 'Olá', 'Hello', 1) 
      RETURNING id, portuguese, english, difficulty;
    `)
    
    console.log('✅ Карточка создана:', insertCard.rows[0])
    
    // Получаем все карточки пользователя
    const userCards = await db.execute(`
      SELECT f.*, u.name as user_name 
      FROM flashcards.flashcards f 
      JOIN flashcards.users u ON f.user_id = u.id 
      WHERE f.user_id = ${insertUser.rows[0].id};
    `)
    
    console.log('📚 Карточки пользователя:', userCards.rows)
    
    // Очищаем тестовые данные
    await db.execute(`DELETE FROM flashcards.flashcards WHERE user_id = ${insertUser.rows[0].id};`)
    await db.execute(`DELETE FROM flashcards.users WHERE id = ${insertUser.rows[0].id};`)
    console.log('🗑️ Тестовые данные удалены')
    
    console.log('🎉 Тест завершен успешно!')
    
  } catch (error) {
    console.error('❌ Ошибка:', error)
  }
}

testFlashcardsSchema()
