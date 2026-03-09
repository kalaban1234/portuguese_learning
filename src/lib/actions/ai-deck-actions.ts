"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import {
  CreateDeckWithAISchema,
  type CreateDeckWithAIInput,
} from "@/lib/schemas/ai-deck-schemas";
import { insertDeck } from "@/db/queries/deck-mutations";
import { insertCardsBulk } from "@/db/queries/card-mutations";
import { getDeckCountByUserId } from "@/db/queries/deck-queries";
import { generateFlashcards } from "@/lib/openai";

export async function createDeckWithAI(input: CreateDeckWithAIInput) {
  const { userId, has } = await auth();
  if (!userId) {
    return { error: "Unauthorized", success: false };
  }

  if (!has({ feature: "ai_flashcard_generation" })) {
    return {
      error: "AI deck generation is a Plus feature. Upgrade to create decks with AI.",
      success: false,
    };
  }

  if (!has({ feature: "unlimited_decks" })) {
    const deckCount = await getDeckCountByUserId(userId);
    if (deckCount >= 3) {
      return {
        error: "Deck limit reached. Upgrade to Plus for unlimited decks.",
        success: false,
      };
    }
  }

  try {
    const validated = CreateDeckWithAISchema.parse(input);

    const deck = await insertDeck(
      userId,
      validated.name,
      `AI-generated: ${validated.topic} (${validated.difficulty})`
    );

    if (!deck) {
      return { error: "Failed to create deck", success: false };
    }

    const flashcards = await generateFlashcards(
      validated.topic,
      validated.cardCount,
      validated.difficulty
    );

    if (flashcards.length > 0) {
      await insertCardsBulk(deck.id, userId, flashcards);
    }

    revalidatePath("/dashboard");
    return { data: deck, success: true };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "ZodError") {
        return { error: "Validation failed", success: false };
      }
      if (error.message.includes("OPENAI_API_KEY")) {
        return { error: "OpenAI API key not configured", success: false };
      }
      return { error: error.message, success: false };
    }
    console.error("Create deck with AI error:", error);
    return { error: "Failed to create deck", success: false };
  }
}
