import { z } from "zod";

export const CreateDeckSchema = z.object({
  name: z.string().min(1, "Name is required").max(255, "Name too long"),
  description: z.string().max(1000).optional(),
});

export type CreateDeckInput = z.infer<typeof CreateDeckSchema>;

export const DeleteDeckSchema = z.object({
  id: z.number().int().positive(),
});

export type DeleteDeckInput = z.infer<typeof DeleteDeckSchema>;
