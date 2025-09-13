import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { servicesTable, usersTable } from '../db/schema';
import { type CreateServiceInput, type CreateUserInput } from '../schema';
import { createService } from '../handlers/create_service';
import { eq } from 'drizzle-orm';

// Test user data
const testUser: CreateUserInput = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'testpassword123',
  profile_picture: null,
  bio: null,
  instagram_url: null,
  twitter_url: null,
  linkedin_url: null
};

// Test service data
const testServiceInput: CreateServiceInput = {
  user_id: 1, // Will be set after user creation
  name: 'Test Service',
  description: 'A service for testing',
  price: 99.99,
  duration_minutes: 60,
  is_available: true
};

describe('createService', () => {
  let userId: number;

  beforeEach(async () => {
    await createDB();
    
    // Create test user first
    const userResult = await db.insert(usersTable)
      .values({
        username: testUser.username,
        email: testUser.email,
        password_hash: 'hashed_password',
        profile_picture: testUser.profile_picture,
        bio: testUser.bio,
        instagram_url: testUser.instagram_url,
        twitter_url: testUser.twitter_url,
        linkedin_url: testUser.linkedin_url
      })
      .returning()
      .execute();
    
    userId = userResult[0].id;
  });

  afterEach(resetDB);

  it('should create a service with all fields', async () => {
    const serviceInput = { ...testServiceInput, user_id: userId };
    const result = await createService(serviceInput);

    // Basic field validation
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.user_id).toEqual(userId);
    expect(result.name).toEqual('Test Service');
    expect(result.description).toEqual('A service for testing');
    expect(result.price).toEqual(99.99);
    expect(typeof result.price).toBe('number');
    expect(result.duration_minutes).toEqual(60);
    expect(result.is_available).toBe(true);
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save service to database', async () => {
    const serviceInput = { ...testServiceInput, user_id: userId };
    const result = await createService(serviceInput);

    // Query the database to verify the service was saved
    const services = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, result.id))
      .execute();

    expect(services).toHaveLength(1);
    const savedService = services[0];
    expect(savedService.user_id).toEqual(userId);
    expect(savedService.name).toEqual('Test Service');
    expect(savedService.description).toEqual('A service for testing');
    expect(parseFloat(savedService.price)).toEqual(99.99);
    expect(savedService.duration_minutes).toEqual(60);
    expect(savedService.is_available).toBe(true);
    expect(savedService.created_at).toBeInstanceOf(Date);
    expect(savedService.updated_at).toBeInstanceOf(Date);
  });

  it('should create service with minimal required fields', async () => {
    const minimalInput: CreateServiceInput = {
      user_id: userId,
      name: 'Minimal Service',
      price: 25.50,
      duration_minutes: 30
    };

    const result = await createService(minimalInput);

    expect(result.id).toBeDefined();
    expect(result.user_id).toEqual(userId);
    expect(result.name).toEqual('Minimal Service');
    expect(result.description).toBeNull();
    expect(result.price).toEqual(25.50);
    expect(result.duration_minutes).toEqual(30);
    expect(result.is_available).toBe(true); // Should default to true
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should handle null description correctly', async () => {
    const serviceInput = {
      ...testServiceInput,
      user_id: userId,
      description: null
    };

    const result = await createService(serviceInput);

    expect(result.description).toBeNull();

    // Verify in database
    const services = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, result.id))
      .execute();

    expect(services[0].description).toBeNull();
  });

  it('should set is_available to false when specified', async () => {
    const serviceInput = {
      ...testServiceInput,
      user_id: userId,
      is_available: false
    };

    const result = await createService(serviceInput);

    expect(result.is_available).toBe(false);

    // Verify in database
    const services = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, result.id))
      .execute();

    expect(services[0].is_available).toBe(false);
  });

  it('should handle decimal prices correctly', async () => {
    const serviceInput = {
      ...testServiceInput,
      user_id: userId,
      price: 123.45
    };

    const result = await createService(serviceInput);

    expect(result.price).toEqual(123.45);
    expect(typeof result.price).toBe('number');

    // Verify in database - stored as string but should parse back correctly
    const services = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, result.id))
      .execute();

    expect(parseFloat(services[0].price)).toEqual(123.45);
  });

  it('should throw error when user does not exist', async () => {
    const serviceInput = {
      ...testServiceInput,
      user_id: 99999 // Non-existent user ID
    };

    expect(createService(serviceInput)).rejects.toThrow(/User with id 99999 does not exist/i);
  });

  it('should create multiple services for same user', async () => {
    const service1Input = {
      ...testServiceInput,
      user_id: userId,
      name: 'Service 1'
    };

    const service2Input = {
      ...testServiceInput,
      user_id: userId,
      name: 'Service 2',
      price: 149.99
    };

    const result1 = await createService(service1Input);
    const result2 = await createService(service2Input);

    expect(result1.id).not.toEqual(result2.id);
    expect(result1.user_id).toEqual(userId);
    expect(result2.user_id).toEqual(userId);
    expect(result1.name).toEqual('Service 1');
    expect(result2.name).toEqual('Service 2');
    expect(result1.price).toEqual(99.99);
    expect(result2.price).toEqual(149.99);

    // Verify both services exist in database
    const services = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.user_id, userId))
      .execute();

    expect(services).toHaveLength(2);
  });
});