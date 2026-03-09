import { db } from "@/lib/db";
import { decks, cards } from "@/db/schema";
import { eq, and, inArray, desc, sql, count } from "drizzle-orm";

export async function getDeckCountByUserId(userId: string): Promise<number> {
  const [result] = await db
    .select({ count: count() })
    .from(decks)
    .where(eq(decks.userId, userId));

  return Number(result?.count ?? 0);
}

export async function getDeckById(deckId: number, userId: string) {
  const results = await db
    .select()
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
    .limit(1);

  return results[0] ?? null;
}

export type DeckWithStats = {
  id: number;
  name: string;
  description: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  cardCount: number;
};

export async function getUserDecksWithStats(userId: string): Promise<DeckWithStats[]> {
  const rawDecks = await db
    .select({
      id: decks.id,
      name: decks.name,
      description: decks.description,
      createdAt: decks.createdAt,
      updatedAt: decks.updatedAt,
    })
    .from(decks)
    .where(eq(decks.userId, userId))
    .orderBy(desc(decks.createdAt));

  const deckIds = rawDecks
    .map((deck) => deck.id)
    .filter((id): id is number => typeof id === "number");

  let deckCardCounts: { deckId: number; total: number }[] = [];

  if (deckIds.length > 0) {
    deckCardCounts = await db
      .select({
        deckId: cards.deckId,
        total: sql<number>`count(${cards.id})`,
      })
      .from(cards)
      .where(inArray(cards.deckId, deckIds))
      .groupBy(cards.deckId);
  }

  const countsMap = new Map(
    deckCardCounts.map((item) => [item.deckId, Number(item.total)])
  );

  return rawDecks.map((deck) => ({
    ...deck,
    cardCount: countsMap.get(deck.id) ?? 0,
  }));
}
