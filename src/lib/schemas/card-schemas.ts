import { z } from "zod";

export const CreateCardSchema = z.object({
  deckId: z.number().int().positive(),
  front: z.string().min(1, "Front text is required").max(1000),
  back: z.string().min(1, "Back text is required").max(1000),
});

export type CreateCardInput = z.infer<typeof CreateCardSchema>;

export const UpdateCardSchema = z.object({
  id: z.number().int().positive(),
  front: z.string().min(1, "Front text is required").max(1000),
  back: z.string().min(1, "Back text is required").max(1000),
});

export type UpdateCardInput = z.infer<typeof UpdateCardSchema>;

export const DeleteCardSchema = z.object({
  id: z.number().int().positive(),
});

export type DeleteCardInput = z.infer<typeof DeleteCardSchema>;
