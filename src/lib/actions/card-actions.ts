"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import {
  CreateCardSchema,
  UpdateCardSchema,
  DeleteCardSchema,
  type CreateCardInput,
  type UpdateCardInput,
  type DeleteCardInput,
} from "@/lib/schemas/card-schemas";
import { insertCard, updateCardById, deleteCardById } from "@/db/queries/card-mutations";

export async function createCard(input: CreateCardInput) {
  const { userId } = await auth();
  if (!userId) {
    return { error: "Unauthorized", success: false };
  }

  try {
    const validatedInput = CreateCardSchema.parse(input);
    const inserted = await insertCard(
      validatedInput.deckId,
      userId,
      validatedInput.front,
      validatedInput.back
    );

    if (!inserted) {
      return { error: "Deck not found", success: false };
    }

    revalidatePath(`/decks/${validatedInput.deckId}`);
    return { data: inserted, success: true };
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return { error: "Validation failed", success: false };
    }
    console.error("Create card error:", error);
    return { error: "Failed to create card", success: false };
  }
}

export async function updateCard(input: UpdateCardInput) {
  const { userId } = await auth();
  if (!userId) {
    return { error: "Unauthorized", success: false };
  }

  try {
    const validatedInput = UpdateCardSchema.parse(input);
    const updated = await updateCardById(validatedInput.id, userId, {
      front: validatedInput.front,
      back: validatedInput.back,
    });

    if (!updated) {
      return { error: "Card not found", success: false };
    }

    revalidatePath(`/decks/${updated.deckId}`);
    return { data: updated, success: true };
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return { error: "Validation failed", success: false };
    }
    console.error("Update card error:", error);
    return { error: "Failed to update card", success: false };
  }
}

export async function deleteCard(input: DeleteCardInput) {
  const { userId } = await auth();
  if (!userId) {
    return { error: "Unauthorized", success: false };
  }

  try {
    const validatedInput = DeleteCardSchema.parse(input);
    const deleted = await deleteCardById(validatedInput.id, userId);

    if (!deleted) {
      return { error: "Card not found", success: false };
    }

    revalidatePath(`/decks/${deleted.deckId}`);
    return { data: deleted, success: true };
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return { error: "Validation failed", success: false };
    }
    console.error("Delete card error:", error);
    return { error: "Failed to delete card", success: false };
  }
}
