import { db } from '../db';
import { usersTable } from '../db/schema';
import { type CreateUserInput, type User } from '../schema';
import bcrypt from 'bcryptjs';

export const createUser = async (input: CreateUserInput): Promise<User> => {
  try {
    // Hash the password using bcrypt
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(input.password, saltRounds);

    // Insert user record
    const result = await db.insert(usersTable)
      .values({
        username: input.username,
        email: input.email,
        password_hash,
        profile_picture: input.profile_picture || null,
        bio: input.bio || null,
        instagram_url: input.instagram_url || null,
        twitter_url: input.twitter_url || null,
        linkedin_url: input.linkedin_url || null
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('User creation failed:', error);
    throw error;
  }
};