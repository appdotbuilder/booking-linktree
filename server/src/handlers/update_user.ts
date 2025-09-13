import { db } from '../db';
import { usersTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type UpdateUserInput, type User } from '../schema';

export async function updateUser(input: UpdateUserInput): Promise<User> {
  try {
    // Build the update object with only provided fields
    const updateData: Partial<typeof usersTable.$inferInsert> = {
      updated_at: new Date()
    };

    // Only include fields that are provided in the input
    if (input.username !== undefined) {
      updateData.username = input.username;
    }
    if (input.email !== undefined) {
      updateData.email = input.email;
    }
    if (input.profile_picture !== undefined) {
      updateData.profile_picture = input.profile_picture;
    }
    if (input.bio !== undefined) {
      updateData.bio = input.bio;
    }
    if (input.instagram_url !== undefined) {
      updateData.instagram_url = input.instagram_url;
    }
    if (input.twitter_url !== undefined) {
      updateData.twitter_url = input.twitter_url;
    }
    if (input.linkedin_url !== undefined) {
      updateData.linkedin_url = input.linkedin_url;
    }

    // Update the user and return the updated record
    const result = await db.update(usersTable)
      .set(updateData)
      .where(eq(usersTable.id, input.id))
      .returning()
      .execute();

    // Check if user was found and updated
    if (result.length === 0) {
      throw new Error(`User with ID ${input.id} not found`);
    }

    return result[0];
  } catch (error) {
    console.error('User update failed:', error);
    throw error;
  }
}