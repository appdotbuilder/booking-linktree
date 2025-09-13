import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type UpdateUserInput } from '../schema';
import { updateUser } from '../handlers/update_user';
import bcrypt from 'bcryptjs';

// Test user data for setup
const testUserData = {
  username: 'testuser',
  email: 'test@example.com',
  password_hash: bcrypt.hashSync('password123', 10),
  profile_picture: 'https://example.com/old-pic.jpg',
  bio: 'Original bio',
  instagram_url: 'https://instagram.com/old',
  twitter_url: 'https://twitter.com/old',
  linkedin_url: 'https://linkedin.com/in/old'
};

describe('updateUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update user profile fields', async () => {
    // Create a test user first
    const [createdUser] = await db.insert(usersTable)
      .values(testUserData)
      .returning()
      .execute();

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      username: 'updateduser',
      email: 'updated@example.com',
      profile_picture: 'https://example.com/new-pic.jpg',
      bio: 'Updated bio',
      instagram_url: 'https://instagram.com/new',
      twitter_url: 'https://twitter.com/new',
      linkedin_url: 'https://linkedin.com/in/new'
    };

    const result = await updateUser(updateInput);

    // Verify all updated fields
    expect(result.id).toEqual(createdUser.id);
    expect(result.username).toEqual('updateduser');
    expect(result.email).toEqual('updated@example.com');
    expect(result.profile_picture).toEqual('https://example.com/new-pic.jpg');
    expect(result.bio).toEqual('Updated bio');
    expect(result.instagram_url).toEqual('https://instagram.com/new');
    expect(result.twitter_url).toEqual('https://twitter.com/new');
    expect(result.linkedin_url).toEqual('https://linkedin.com/in/new');

    // Verify password_hash is unchanged
    expect(result.password_hash).toEqual(createdUser.password_hash);

    // Verify timestamps
    expect(result.created_at).toEqual(createdUser.created_at);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(createdUser.updated_at!.getTime());
  });

  it('should update partial user fields', async () => {
    // Create a test user first
    const [createdUser] = await db.insert(usersTable)
      .values(testUserData)
      .returning()
      .execute();

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      bio: 'Only updating bio',
      twitter_url: 'https://twitter.com/newhandle'
    };

    const result = await updateUser(updateInput);

    // Verify only specified fields were updated
    expect(result.bio).toEqual('Only updating bio');
    expect(result.twitter_url).toEqual('https://twitter.com/newhandle');

    // Verify other fields remained unchanged
    expect(result.username).toEqual(testUserData.username);
    expect(result.email).toEqual(testUserData.email);
    expect(result.profile_picture).toEqual(testUserData.profile_picture);
    expect(result.instagram_url).toEqual(testUserData.instagram_url);
    expect(result.linkedin_url).toEqual(testUserData.linkedin_url);

    // Verify updated_at was changed
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(createdUser.updated_at!.getTime());
  });

  it('should handle nullable fields correctly', async () => {
    // Create a test user first
    const [createdUser] = await db.insert(usersTable)
      .values(testUserData)
      .returning()
      .execute();

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      profile_picture: null,
      bio: null,
      instagram_url: null,
      twitter_url: null,
      linkedin_url: null
    };

    const result = await updateUser(updateInput);

    // Verify nullable fields were set to null
    expect(result.profile_picture).toBeNull();
    expect(result.bio).toBeNull();
    expect(result.instagram_url).toBeNull();
    expect(result.twitter_url).toBeNull();
    expect(result.linkedin_url).toBeNull();

    // Verify non-nullable fields remained unchanged
    expect(result.username).toEqual(testUserData.username);
    expect(result.email).toEqual(testUserData.email);
  });

  it('should save changes to database', async () => {
    // Create a test user first
    const [createdUser] = await db.insert(usersTable)
      .values(testUserData)
      .returning()
      .execute();

    const updateInput: UpdateUserInput = {
      id: createdUser.id,
      username: 'dbtest',
      email: 'dbtest@example.com'
    };

    await updateUser(updateInput);

    // Query database directly to verify changes were persisted
    const updatedUsers = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, createdUser.id))
      .execute();

    expect(updatedUsers).toHaveLength(1);
    expect(updatedUsers[0].username).toEqual('dbtest');
    expect(updatedUsers[0].email).toEqual('dbtest@example.com');
    expect(updatedUsers[0].updated_at).toBeInstanceOf(Date);
    expect(updatedUsers[0].updated_at!.getTime()).toBeGreaterThan(createdUser.updated_at!.getTime());
  });

  it('should throw error when user not found', async () => {
    const updateInput: UpdateUserInput = {
      id: 99999, // Non-existent user ID
      username: 'nonexistent'
    };

    await expect(updateUser(updateInput)).rejects.toThrow(/User with ID 99999 not found/i);
  });

  it('should handle unique constraint violations', async () => {
    // Create two test users
    const [user1] = await db.insert(usersTable)
      .values({
        ...testUserData,
        username: 'user1',
        email: 'user1@example.com'
      })
      .returning()
      .execute();

    const [user2] = await db.insert(usersTable)
      .values({
        ...testUserData,
        username: 'user2',
        email: 'user2@example.com'
      })
      .returning()
      .execute();

    // Try to update user2 with user1's username (should fail due to unique constraint)
    const updateInput: UpdateUserInput = {
      id: user2.id,
      username: 'user1' // This username already exists
    };

    await expect(updateUser(updateInput)).rejects.toThrow();
  });

  it('should handle email unique constraint violations', async () => {
    // Create two test users
    const [user1] = await db.insert(usersTable)
      .values({
        ...testUserData,
        username: 'user1',
        email: 'user1@example.com'
      })
      .returning()
      .execute();

    const [user2] = await db.insert(usersTable)
      .values({
        ...testUserData,
        username: 'user2',
        email: 'user2@example.com'
      })
      .returning()
      .execute();

    // Try to update user2 with user1's email (should fail due to unique constraint)
    const updateInput: UpdateUserInput = {
      id: user2.id,
      email: 'user1@example.com' // This email already exists
    };

    await expect(updateUser(updateInput)).rejects.toThrow();
  });

  it('should only update updated_at when no other fields provided', async () => {
    // Create a test user first
    const [createdUser] = await db.insert(usersTable)
      .values(testUserData)
      .returning()
      .execute();

    const updateInput: UpdateUserInput = {
      id: createdUser.id
    };

    const result = await updateUser(updateInput);

    // Verify all fields except updated_at remained the same
    expect(result.username).toEqual(createdUser.username);
    expect(result.email).toEqual(createdUser.email);
    expect(result.profile_picture).toEqual(createdUser.profile_picture);
    expect(result.bio).toEqual(createdUser.bio);
    expect(result.instagram_url).toEqual(createdUser.instagram_url);
    expect(result.twitter_url).toEqual(createdUser.twitter_url);
    expect(result.linkedin_url).toEqual(createdUser.linkedin_url);
    expect(result.created_at).toEqual(createdUser.created_at);

    // Verify updated_at was changed
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(createdUser.updated_at!.getTime());
  });
});