import { db } from "@/lib/db";
import { cards } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function getCardsByDeckId(deckId: number) {
  return db
    .select()
    .from(cards)
    .where(eq(cards.deckId, deckId))
    .orderBy(desc(cards.updatedAt));
}
