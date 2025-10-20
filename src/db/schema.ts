import { integer, pgTable, varchar, text, timestamp } from "drizzle-orm/pg-core"

// Decks table - stores flashcard decks created by users
export const decks = pgTable("decks", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id", { length: 255 }).notNull(), // Clerk user ID
  name: varchar({ length: 255 }).notNull(),
  description: text(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// Cards table - stores individual flashcards within decks
export const cards = pgTable("cards", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  deckId: integer("deck_id").notNull().references(() => decks.id, { onDelete: "cascade" }),
  front: text().notNull(), // Front of the card (e.g., "Cat" or "When was the battle of hastings?")
  back: text().notNull(), // Back of the card (e.g., "Gato" or "1066")
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})