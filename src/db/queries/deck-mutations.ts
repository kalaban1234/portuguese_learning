import { db } from "@/lib/db";
import { decks } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function insertDeck(
  userId: string,
  name: string,
  description?: string
) {
  const [inserted] = await db
    .insert(decks)
    .values({ userId, name, description })
    .returning();

  return inserted;
}

export async function deleteDeckById(deckId: number, userId: string) {
  // Cards are cascade-deleted by the database (onDelete: "cascade" on cards.deckId)
  const [deleted] = await db
    .delete(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
    .returning();

  return deleted;
}
