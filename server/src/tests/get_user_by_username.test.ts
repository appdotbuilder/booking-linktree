import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type GetUserByUsernameInput } from '../schema';
import { getUserByUsername } from '../handlers/get_user_by_username';
import bcrypt from 'bcryptjs';

describe('getUserByUsername', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should find user by username', async () => {
    // Create a test user first
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    const insertResult = await db.insert(usersTable)
      .values({
        username: 'johndoe',
        email: 'john@example.com',
        password_hash: hashedPassword,
        bio: 'Test bio',
        instagram_url: 'https://instagram.com/johndoe',
        twitter_url: null,
        linkedin_url: null,
        profile_picture: 'https://example.com/profile.jpg'
      })
      .returning()
      .execute();

    const createdUser = insertResult[0];

    // Test the handler
    const input: GetUserByUsernameInput = {
      username: 'johndoe'
    };

    const result = await getUserByUsername(input);

    expect(result).not.toBeNull();
    expect(result!.id).toEqual(createdUser.id);
    expect(result!.username).toEqual('johndoe');
    expect(result!.email).toEqual('john@example.com');
    expect(result!.password_hash).toEqual(hashedPassword);
    expect(result!.bio).toEqual('Test bio');
    expect(result!.instagram_url).toEqual('https://instagram.com/johndoe');
    expect(result!.twitter_url).toBeNull();
    expect(result!.linkedin_url).toBeNull();
    expect(result!.profile_picture).toEqual('https://example.com/profile.jpg');
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return null when user does not exist', async () => {
    const input: GetUserByUsernameInput = {
      username: 'nonexistentuser'
    };

    const result = await getUserByUsername(input);

    expect(result).toBeNull();
  });

  it('should handle case-sensitive username search', async () => {
    // Create a test user with lowercase username
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    await db.insert(usersTable)
      .values({
        username: 'testuser',
        email: 'test@example.com',
        password_hash: hashedPassword
      })
      .execute();

    // Search with different case
    const input: GetUserByUsernameInput = {
      username: 'TestUser'
    };

    const result = await getUserByUsername(input);

    // Should return null because usernames are case-sensitive
    expect(result).toBeNull();
  });

  it('should find user with minimal data (only required fields)', async () => {
    // Create user with only required fields
    const hashedPassword = await bcrypt.hash('minimalpassword', 10);
    const insertResult = await db.insert(usersTable)
      .values({
        username: 'minimaluser',
        email: 'minimal@example.com',
        password_hash: hashedPassword
        // All other fields are nullable and will be null by default
      })
      .returning()
      .execute();

    const createdUser = insertResult[0];

    const input: GetUserByUsernameInput = {
      username: 'minimaluser'
    };

    const result = await getUserByUsername(input);

    expect(result).not.toBeNull();
    expect(result!.id).toEqual(createdUser.id);
    expect(result!.username).toEqual('minimaluser');
    expect(result!.email).toEqual('minimal@example.com');
    expect(result!.password_hash).toEqual(hashedPassword);
    expect(result!.bio).toBeNull();
    expect(result!.instagram_url).toBeNull();
    expect(result!.twitter_url).toBeNull();
    expect(result!.linkedin_url).toBeNull();
    expect(result!.profile_picture).toBeNull();
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should handle special characters in username', async () => {
    // Create user with special characters (within allowed limits)
    const hashedPassword = await bcrypt.hash('specialpassword', 10);
    const insertResult = await db.insert(usersTable)
      .values({
        username: 'user_123',
        email: 'special@example.com',
        password_hash: hashedPassword
      })
      .returning()
      .execute();

    const createdUser = insertResult[0];

    const input: GetUserByUsernameInput = {
      username: 'user_123'
    };

    const result = await getUserByUsername(input);

    expect(result).not.toBeNull();
    expect(result!.id).toEqual(createdUser.id);
    expect(result!.username).toEqual('user_123');
    expect(result!.email).toEqual('special@example.com');
  });
});