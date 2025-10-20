// Example usage of Drizzle ORM with your database
import { db } from './db'
import { usersTable } from '../db/schema'
import { eq } from 'drizzle-orm'

// Example functions showing how to use Drizzle ORM

// Create a new user
export async function createUser(name: string, age: number, email: string) {
  const result = await db.insert(usersTable).values({
    name,
    age,
    email,
  }).returning()
  
  return result[0]
}

// Get all users
export async function getAllUsers() {
  return await db.select().from(usersTable)
}

// Get user by ID
export async function getUserById(id: number) {
  const result = await db.select().from(usersTable).where(eq(usersTable.id, id))
  return result[0] || null
}

// Update user age
export async function updateUserAge(email: string, age: number) {
  const result = await db
    .update(usersTable)
    .set({ age })
    .where(eq(usersTable.email, email))
    .returning()
  
  return result[0]
}

// Delete user
export async function deleteUser(email: string) {
  return await db.delete(usersTable).where(eq(usersTable.email, email))
}
