import 'dotenv/config'
import { drizzle } from 'drizzle-orm/neon-http'
import { eq } from 'drizzle-orm'
import { flashcardUsers, flashcardCards } from './db/schema'

const db = drizzle(process.env.DATABASE_URL!)

async function main() {
  console.log('🔄 Тестирую новую схему португальских карточек...')
  
  // Создаем пользователя
  const user: typeof flashcardUsers.$inferInsert = {
    name: 'João Silva',
    email: 'joao@example.com',
  }

  const newUser = await db.insert(flashcardUsers).values(user).returning()
  console.log('✅ Новый пользователь создан:', newUser[0])

  // Создаем карточку
  const card: typeof flashcardCards.$inferInsert = {
    userId: newUser[0].id,
    portuguese: 'Olá',
    english: 'Hello',
    difficulty: 1,
  }

  const newCard = await db.insert(flashcardCards).values(card).returning()
  console.log('✅ Новая карточка создана:', newCard[0])

  // Получаем все карточки пользователя
  const userCards = await db.select().from(flashcardCards).where(eq(flashcardCards.userId, newUser[0].id))
  console.log('📚 Карточки пользователя:', userCards)

  // Обновляем карточку
  await db
    .update(flashcardCards)
    .set({
      difficulty: 2,
      lastReviewed: new Date(),
    })
    .where(eq(flashcardCards.id, newCard[0].id))
  console.log('✅ Карточка обновлена')

  // Удаляем тестовые данные
  await db.delete(flashcardCards).where(eq(flashcardCards.id, newCard[0].id))
  await db.delete(flashcardUsers).where(eq(flashcardUsers.id, newUser[0].id))
  console.log('🗑️ Тестовые данные удалены')
  
  console.log('🎉 Тест завершен успешно!')
}

main()
