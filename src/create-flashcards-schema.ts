import 'dotenv/config'
import { drizzle } from 'drizzle-orm/neon-http'

const db = drizzle(process.env.DATABASE_URL!)

async function createNewSchema() {
  try {
    console.log('🔄 Создаю новую схему для португальских карточек...')
    
    // Создаем новую схему
    await db.execute(`CREATE SCHEMA IF NOT EXISTS flashcards;`)
    console.log('✅ Схема flashcards создана')
    
    // Создаем таблицы в новой схеме
    await db.execute(`
      CREATE TABLE IF NOT EXISTS flashcards.users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `)
    console.log('✅ Таблица users создана')
    
    await db.execute(`
      CREATE TABLE IF NOT EXISTS flashcards.flashcards (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES flashcards.users(id),
        portuguese TEXT NOT NULL,
        english TEXT NOT NULL,
        difficulty INTEGER NOT NULL DEFAULT 1,
        last_reviewed TIMESTAMP,
        next_review TIMESTAMP,
        is_learned BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `)
    console.log('✅ Таблица flashcards создана')
    
    await db.execute(`
      CREATE TABLE IF NOT EXISTS flashcards.study_sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES flashcards.users(id),
        flashcards_studied INTEGER NOT NULL DEFAULT 0,
        correct_answers INTEGER NOT NULL DEFAULT 0,
        session_duration INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `)
    console.log('✅ Таблица study_sessions создана')
    
    console.log('🎉 Новая схема для португальских карточек создана!')
    
  } catch (error) {
    console.error('❌ Ошибка при создании схемы:', error)
  }
}

createNewSchema()
