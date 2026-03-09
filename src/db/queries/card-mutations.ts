import { db } from "@/lib/db";
import { cards, decks } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function insertCard(deckId: number, userId: string, front: string, back: string) {
  const deck = await db
    .select()
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
    .limit(1);

  if (deck.length === 0) {
    return null;
  }

  const [inserted] = await db
    .insert(cards)
    .values({ deckId, front, back })
    .returning();

  return inserted;
}

export async function insertCardsBulk(
  deckId: number,
  userId: string,
  cardsData: { front: string; back: string }[]
) {
  const deck = await db
    .select()
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
    .limit(1);

  if (deck.length === 0) {
    return [];
  }

  if (cardsData.length === 0) {
    return [];
  }

  const inserted = await db
    .insert(cards)
    .values(cardsData.map((c) => ({ deckId, front: c.front, back: c.back })))
    .returning();

  return inserted;
}

export async function updateCardById(
  cardId: number,
  userId: string,
  updates: { front?: string; back?: string }
) {
  const card = await db.select().from(cards).where(eq(cards.id, cardId)).limit(1);

  if (card.length === 0) {
    return null;
  }

  const deck = await db
    .select()
    .from(decks)
    .where(and(eq(decks.id, card[0].deckId), eq(decks.userId, userId)))
    .limit(1);

  if (deck.length === 0) {
    return null;
  }

  const [updated] = await db
    .update(cards)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(cards.id, cardId))
    .returning();

  return updated;
}

export async function deleteCardById(cardId: number, userId: string) {
  const card = await db.select().from(cards).where(eq(cards.id, cardId)).limit(1);

  if (card.length === 0) {
    return null;
  }

  const deck = await db
    .select()
    .from(decks)
    .where(and(eq(decks.id, card[0].deckId), eq(decks.userId, userId)))
    .limit(1);

  if (deck.length === 0) {
    return null;
  }

  const [deleted] = await db.delete(cards).where(eq(cards.id, cardId)).returning();
  return deleted;
}
