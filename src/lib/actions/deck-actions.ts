"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import {
  CreateDeckSchema,
  DeleteDeckSchema,
  type CreateDeckInput,
  type DeleteDeckInput,
} from "@/lib/schemas/deck-schemas";
import { insertDeck, deleteDeckById } from "@/db/queries/deck-mutations";
import { getDeckCountByUserId } from "@/db/queries/deck-queries";

export async function createDeck(input: CreateDeckInput) {
  const { userId, has } = await auth();
  if (!userId) {
    return { error: "Unauthorized", success: false };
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
    const validatedInput = CreateDeckSchema.parse(input);
    const inserted = await insertDeck(
      userId,
      validatedInput.name,
      validatedInput.description
    );

    if (!inserted) {
      return { error: "Failed to create deck", success: false };
    }

    revalidatePath("/dashboard");
    return { data: inserted, success: true };
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return { error: "Validation failed", success: false };
    }
    console.error("Create deck error:", error);
    return { error: "Failed to create deck", success: false };
  }
}

export async function deleteDeck(input: DeleteDeckInput) {
  const { userId } = await auth();
  if (!userId) {
    return { error: "Unauthorized", success: false };
  }

  try {
    const validatedInput = DeleteDeckSchema.parse(input);
    const deleted = await deleteDeckById(validatedInput.id, userId);

    if (!deleted) {
      return { error: "Deck not found", success: false };
    }

    revalidatePath("/dashboard");
    return { data: deleted, success: true };
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return { error: "Validation failed", success: false };
    }
    console.error("Delete deck error:", error);
    return { error: "Failed to delete deck", success: false };
  }
}
