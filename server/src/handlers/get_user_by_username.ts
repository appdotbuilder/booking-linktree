import { db } from '../db';
import { usersTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type GetUserByUsernameInput, type User } from '../schema';

export async function getUserByUsername(input: GetUserByUsernameInput): Promise<User | null> {
  try {
    const result = await db.select()
      .from(usersTable)
      .where(eq(usersTable.username, input.username))
      .execute();

    if (result.length === 0) {
      return null;
    }

    const user = result[0];
    return {
      ...user,
      // No numeric fields to convert in users table
    };
  } catch (error) {
    console.error('Failed to get user by username:', error);
    throw error;
  }
}