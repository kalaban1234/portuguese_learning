import OpenAI from "openai";

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set in environment variables");
  }
  return new OpenAI({ apiKey });
}

const FLASHCARD_SYSTEM_PROMPT = `You are a flashcard generator for language learning (Portuguese and other languages).
Generate flashcards in JSON format. Each card has "front" and "back" fields.
- "front": question, word, or prompt (in the source language or English)
- "back": answer, translation, or explanation

Rules:
- Create clear, useful flashcards appropriate for the given CEFR level (A1=beginner, A2=elementary, B1=intermediate, B2=upper-intermediate, C1=advanced, C2=proficient)
- Match vocabulary and grammar complexity to the difficulty level
- Return ONLY valid JSON array: [{"front":"...","back":"..."}, ...]
- No markdown, no code blocks, no extra text
- Keep front and back concise (one line each when possible)`;

export type Flashcard = { front: string; back: string };

export async function generateFlashcards(
  topic: string,
  count: number,
  difficulty: string
): Promise<Flashcard[]> {
  const client = getOpenAIClient();

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: FLASHCARD_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Generate exactly ${count} flashcards on the topic: "${topic}". Difficulty level: ${difficulty}. Return only the JSON array.`,
      },
    ],
    temperature: 0.7,
  });

  const content = response.choices[0]?.message?.content?.trim();
  if (!content) {
    throw new Error("OpenAI returned empty response");
  }

  // Strip markdown code blocks if present
  let jsonStr = content;
  const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1].trim();
  }

  const parsed = JSON.parse(jsonStr) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error("OpenAI response is not an array");
  }

  const cards: Flashcard[] = parsed
    .filter(
      (item): item is { front?: string; back?: string } =>
        item != null && typeof item === "object"
    )
    .map((item) => ({
      front: String(item.front ?? "").trim() || "Empty",
      back: String(item.back ?? "").trim() || "Empty",
    }))
    .filter((c) => c.front !== "Empty" || c.back !== "Empty");

  return cards;
}
