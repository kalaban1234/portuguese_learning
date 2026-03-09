import { z } from "zod";

const DIFFICULTY_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

export const CreateDeckWithAISchema = z.object({
  name: z.string().min(1, "Name is required").max(255, "Name too long"),
  topic: z.string().min(1, "Topic is required").max(500),
  cardCount: z.number().int().min(1).max(50),
  difficulty: z.enum(DIFFICULTY_LEVELS),
});

export type CreateDeckWithAIInput = z.infer<typeof CreateDeckWithAISchema>;
