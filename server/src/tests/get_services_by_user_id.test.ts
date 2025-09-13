import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, servicesTable } from '../db/schema';
import { type GetServicesByUserIdInput } from '../schema';
import { getServicesByUserId } from '../handlers/get_services_by_user_id';
// No need for bcrypt import since we can use a simple hash for testing

describe('getServicesByUserId', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return services for a user', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        username: 'testuser',
        email: 'test@example.com',
        password_hash: 'hashed_password_123'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create test services for the user
    const serviceData = [
      {
        user_id: userId,
        name: 'Web Design',
        description: 'Professional web design service',
        price: '99.99',
        duration_minutes: 60,
        is_available: true
      },
      {
        user_id: userId,
        name: 'Logo Design',
        description: 'Custom logo creation',
        price: '49.50',
        duration_minutes: 30,
        is_available: false
      }
    ];

    await db.insert(servicesTable)
      .values(serviceData)
      .execute();

    const input: GetServicesByUserIdInput = {
      user_id: userId
    };

    const result = await getServicesByUserId(input);

    // Should return 2 services
    expect(result).toHaveLength(2);

    // Verify first service
    const webDesignService = result.find(s => s.name === 'Web Design');
    expect(webDesignService).toBeDefined();
    expect(webDesignService!.description).toEqual('Professional web design service');
    expect(webDesignService!.price).toEqual(99.99);
    expect(typeof webDesignService!.price).toBe('number');
    expect(webDesignService!.duration_minutes).toEqual(60);
    expect(webDesignService!.is_available).toBe(true);
    expect(webDesignService!.id).toBeDefined();
    expect(webDesignService!.created_at).toBeInstanceOf(Date);
    expect(webDesignService!.updated_at).toBeInstanceOf(Date);

    // Verify second service
    const logoService = result.find(s => s.name === 'Logo Design');
    expect(logoService).toBeDefined();
    expect(logoService!.description).toEqual('Custom logo creation');
    expect(logoService!.price).toEqual(49.50);
    expect(typeof logoService!.price).toBe('number');
    expect(logoService!.duration_minutes).toEqual(30);
    expect(logoService!.is_available).toBe(false);
  });

  it('should return empty array for user with no services', async () => {
    // Create test user with no services
    const userResult = await db.insert(usersTable)
      .values({
        username: 'usernoservices',
        email: 'noservices@example.com',
        password_hash: 'hashed_password_123'
      })
      .returning()
      .execute();

    const input: GetServicesByUserIdInput = {
      user_id: userResult[0].id
    };

    const result = await getServicesByUserId(input);

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return empty array for non-existent user', async () => {
    const input: GetServicesByUserIdInput = {
      user_id: 99999 // Non-existent user ID
    };

    const result = await getServicesByUserId(input);

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return only services for the specified user', async () => {
    // Create two users
    const user1Result = await db.insert(usersTable)
      .values({
        username: 'user1',
        email: 'user1@example.com',
        password_hash: 'hashed_password_123'
      })
      .returning()
      .execute();

    const user2Result = await db.insert(usersTable)
      .values({
        username: 'user2',
        email: 'user2@example.com',
        password_hash: 'hashed_password_123'
      })
      .returning()
      .execute();

    const user1Id = user1Result[0].id;
    const user2Id = user2Result[0].id;

    // Create services for both users
    await db.insert(servicesTable)
      .values([
        {
          user_id: user1Id,
          name: 'User 1 Service',
          description: 'Service by user 1',
          price: '100.00',
          duration_minutes: 60,
          is_available: true
        },
        {
          user_id: user2Id,
          name: 'User 2 Service',
          description: 'Service by user 2',
          price: '200.00',
          duration_minutes: 90,
          is_available: true
        }
      ])
      .execute();

    // Get services for user 1
    const input: GetServicesByUserIdInput = {
      user_id: user1Id
    };

    const result = await getServicesByUserId(input);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('User 1 Service');
    expect(result[0].user_id).toEqual(user1Id);
    expect(result[0].price).toEqual(100.00);
  });

  it('should handle services with null descriptions and preserve data types', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        username: 'testuser',
        email: 'test@example.com',
        password_hash: 'hashed_password_123'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create service with null description
    await db.insert(servicesTable)
      .values({
        user_id: userId,
        name: 'Basic Service',
        description: null,
        price: '25.75',
        duration_minutes: 45,
        is_available: true
      })
      .execute();

    const input: GetServicesByUserIdInput = {
      user_id: userId
    };

    const result = await getServicesByUserId(input);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Basic Service');
    expect(result[0].description).toBeNull();
    expect(result[0].price).toEqual(25.75);
    expect(typeof result[0].price).toBe('number');
    expect(result[0].duration_minutes).toEqual(45);
    expect(typeof result[0].duration_minutes).toBe('number');
    expect(result[0].is_available).toBe(true);
    expect(typeof result[0].is_available).toBe('boolean');
  });
});