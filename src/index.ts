import 'dotenv/config'
import { drizzle } from 'drizzle-orm/neon-http'
import { eq } from 'drizzle-orm'
import { decks, cards } from './db/schema'

const db = drizzle(process.env.DATABASE_URL!)

async function main() {
  console.log('🔄 Тестирую схему португальских карточек...')

  // Создаем тестовый deck (Clerk userId)
  const deck: typeof decks.$inferInsert = {
    userId: 'test-user-id',
    name: 'Test Deck',
    description: 'Deck for testing',
  }

  const newDeck = await db.insert(decks).values(deck).returning()
  console.log('✅ Новый deck создан:', newDeck[0])

  // Создаем карточку
  const card: typeof cards.$inferInsert = {
    deckId: newDeck[0].id,
    front: 'Olá',
    back: 'Hello',
  }

  const newCard = await db.insert(cards).values(card).returning()
  console.log('✅ Новая карточка создана:', newCard[0])

  // Получаем все карточки в deck
  const deckCards = await db.select().from(cards).where(eq(cards.deckId, newDeck[0].id))
  console.log('📚 Карточки в deck:', deckCards)

  // Обновляем карточку
  await db
    .update(cards)
    .set({
      front: 'Bom dia',
      back: 'Good morning',
    })
    .where(eq(cards.id, newCard[0].id))
  console.log('✅ Карточка обновлена')

  // Удаляем тестовые данные
  await db.delete(cards).where(eq(cards.id, newCard[0].id))
  await db.delete(decks).where(eq(decks.id, newDeck[0].id))
  console.log('🗑️ Тестовые данные удалены')

  console.log('🎉 Тест завершен успешно!')
}

main()
