// Example usage of Drizzle ORM with your database
import { db } from './db'
import { decks, cards } from '../db/schema'
import { eq } from 'drizzle-orm'

// Example functions showing how to use Drizzle ORM

// Create a new deck
export async function createDeck(userId: string, name: string, description?: string) {
  const result = await db.insert(decks).values({
    userId,
    name,
    description,
  }).returning()

  return result[0]
}

// Get all decks for a user
export async function getDecksByUserId(userId: string) {
  return await db.select().from(decks).where(eq(decks.userId, userId))
}

// Get deck by ID
export async function getDeckById(id: number) {
  const result = await db.select().from(decks).where(eq(decks.id, id))
  return result[0] || null
}

// Create a card in a deck
export async function createCard(deckId: number, front: string, back: string) {
  const result = await db.insert(cards).values({
    deckId,
    front,
    back,
  }).returning()

  return result[0]
}

// Get cards for a deck
export async function getCardsByDeckId(deckId: number) {
  return await db.select().from(cards).where(eq(cards.deckId, deckId))
}
