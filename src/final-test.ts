import 'dotenv/config'
import { drizzle } from 'drizzle-orm/neon-http'

const db = drizzle(process.env.DATABASE_URL!)

async function cleanupAndTest() {
  try {
    console.log('🧹 Очищаю тестовые данные...')
    
    // Удаляем все тестовые данные
    await db.execute(`DELETE FROM flashcards.flashcards WHERE user_id IN (SELECT id FROM flashcards.users WHERE email LIKE '%@example.com');`)
    await db.execute(`DELETE FROM flashcards.users WHERE email LIKE '%@example.com';`)
    
    console.log('✅ Тестовые данные очищены')
    
    // Теперь тестируем создание
    console.log('🔄 Тестирую создание пользователя...')
    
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
    
    console.log('🎉 Тест завершен успешно!')
    console.log('📊 Схема flashcards готова к использованию!')
    
  } catch (error) {
    console.error('❌ Ошибка:', error)
  }
}

cleanupAndTest()
