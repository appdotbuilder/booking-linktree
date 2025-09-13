import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type CreateUserInput } from '../schema';
import { createUser } from '../handlers/create_user';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

// Complete test input with all fields
const testInput: CreateUserInput = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'password123',
  profile_picture: 'https://example.com/avatar.jpg',
  bio: 'This is a test bio',
  instagram_url: 'https://instagram.com/testuser',
  twitter_url: 'https://twitter.com/testuser',
  linkedin_url: 'https://linkedin.com/in/testuser'
};

// Minimal test input
const minimalInput: CreateUserInput = {
  username: 'minimaluser',
  email: 'minimal@example.com',
  password: 'password456',
  profile_picture: null,
  bio: null,
  instagram_url: null,
  twitter_url: null,
  linkedin_url: null
};

describe('createUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a user with all fields', async () => {
    const result = await createUser(testInput);

    // Basic field validation
    expect(result.username).toEqual('testuser');
    expect(result.email).toEqual('test@example.com');
    expect(result.profile_picture).toEqual('https://example.com/avatar.jpg');
    expect(result.bio).toEqual('This is a test bio');
    expect(result.instagram_url).toEqual('https://instagram.com/testuser');
    expect(result.twitter_url).toEqual('https://twitter.com/testuser');
    expect(result.linkedin_url).toEqual('https://linkedin.com/in/testuser');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.password_hash).toBeDefined();
    expect(result.password_hash).not.toEqual('password123'); // Should be hashed
  });

  it('should create a user with minimal fields (nulls)', async () => {
    const result = await createUser(minimalInput);

    expect(result.username).toEqual('minimaluser');
    expect(result.email).toEqual('minimal@example.com');
    expect(result.profile_picture).toBeNull();
    expect(result.bio).toBeNull();
    expect(result.instagram_url).toBeNull();
    expect(result.twitter_url).toBeNull();
    expect(result.linkedin_url).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should hash the password correctly', async () => {
    const result = await createUser(testInput);

    // Password should be hashed, not plain text
    expect(result.password_hash).not.toEqual(testInput.password);
    expect(result.password_hash.length).toBeGreaterThan(50); // bcrypt hashes are typically 60+ chars

    // Verify the hash can be validated against original password
    const isValidPassword = await bcrypt.compare(testInput.password, result.password_hash);
    expect(isValidPassword).toBe(true);

    // Verify wrong password fails validation
    const isInvalidPassword = await bcrypt.compare('wrongpassword', result.password_hash);
    expect(isInvalidPassword).toBe(false);
  });

  it('should save user to database', async () => {
    const result = await createUser(testInput);

    // Query using proper drizzle syntax
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, result.id))
      .execute();

    expect(users).toHaveLength(1);
    expect(users[0].username).toEqual('testuser');
    expect(users[0].email).toEqual('test@example.com');
    expect(users[0].bio).toEqual('This is a test bio');
    expect(users[0].created_at).toBeInstanceOf(Date);
    expect(users[0].updated_at).toBeInstanceOf(Date);
  });

  it('should handle undefined optional fields as null', async () => {
    const inputWithUndefined: CreateUserInput = {
      username: 'undefineduser',
      email: 'undefined@example.com',
      password: 'password789'
      // All optional fields are undefined (not provided)
    };

    const result = await createUser(inputWithUndefined);

    expect(result.profile_picture).toBeNull();
    expect(result.bio).toBeNull();
    expect(result.instagram_url).toBeNull();
    expect(result.twitter_url).toBeNull();
    expect(result.linkedin_url).toBeNull();
  });

  it('should fail with duplicate username', async () => {
    // Create first user
    await createUser(testInput);

    // Try to create second user with same username
    const duplicateUsernameInput: CreateUserInput = {
      ...testInput,
      email: 'different@example.com' // Different email
    };

    await expect(createUser(duplicateUsernameInput)).rejects.toThrow(/duplicate key value violates unique constraint/i);
  });

  it('should fail with duplicate email', async () => {
    // Create first user
    await createUser(testInput);

    // Try to create second user with same email
    const duplicateEmailInput: CreateUserInput = {
      ...testInput,
      username: 'differentuser' // Different username
    };

    await expect(createUser(duplicateEmailInput)).rejects.toThrow(/duplicate key value violates unique constraint/i);
  });

  it('should create multiple users with unique credentials', async () => {
    const user1Input: CreateUserInput = {
      username: 'user1',
      email: 'user1@example.com',
      password: 'password1',
      bio: 'User 1 bio',
      profile_picture: null,
      instagram_url: null,
      twitter_url: null,
      linkedin_url: null
    };

    const user2Input: CreateUserInput = {
      username: 'user2',
      email: 'user2@example.com',
      password: 'password2',
      bio: 'User 2 bio',
      profile_picture: null,
      instagram_url: null,
      twitter_url: null,
      linkedin_url: null
    };

    const result1 = await createUser(user1Input);
    const result2 = await createUser(user2Input);

    // Both should be created successfully
    expect(result1.id).not.toEqual(result2.id);
    expect(result1.username).toEqual('user1');
    expect(result2.username).toEqual('user2');
    expect(result1.password_hash).not.toEqual(result2.password_hash);

    // Verify both exist in database
    const allUsers = await db.select().from(usersTable).execute();
    expect(allUsers).toHaveLength(2);
  });
});