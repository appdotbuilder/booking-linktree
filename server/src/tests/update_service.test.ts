import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, servicesTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type UpdateServiceInput } from '../schema';
import { updateService } from '../handlers/update_service';

describe('updateService', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  // Helper function to create a test user
  const createTestUser = async () => {
    const userResult = await db.insert(usersTable)
      .values({
        username: 'testuser',
        email: 'test@example.com',
        password_hash: 'hashed_password'
      })
      .returning()
      .execute();
    return userResult[0];
  };

  // Helper function to create a test service
  const createTestService = async (userId: number) => {
    const serviceResult = await db.insert(servicesTable)
      .values({
        user_id: userId,
        name: 'Original Service',
        description: 'Original description',
        price: '50.00',
        duration_minutes: 60,
        is_available: true
      })
      .returning()
      .execute();
    return serviceResult[0];
  };

  it('should update a service with all fields', async () => {
    const user = await createTestUser();
    const service = await createTestService(user.id);

    const updateInput: UpdateServiceInput = {
      id: service.id,
      name: 'Updated Service Name',
      description: 'Updated description',
      price: 75.50,
      duration_minutes: 90,
      is_available: false
    };

    const result = await updateService(updateInput);

    // Verify all fields are updated
    expect(result.id).toEqual(service.id);
    expect(result.user_id).toEqual(user.id);
    expect(result.name).toEqual('Updated Service Name');
    expect(result.description).toEqual('Updated description');
    expect(result.price).toEqual(75.50);
    expect(typeof result.price).toEqual('number');
    expect(result.duration_minutes).toEqual(90);
    expect(result.is_available).toEqual(false);
    expect(result.created_at).toEqual(service.created_at);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at > service.updated_at).toBe(true);
  });

  it('should update service with partial fields', async () => {
    const user = await createTestUser();
    const service = await createTestService(user.id);

    const updateInput: UpdateServiceInput = {
      id: service.id,
      name: 'Partially Updated Service',
      price: 100.00
    };

    const result = await updateService(updateInput);

    // Verify only specified fields are updated
    expect(result.name).toEqual('Partially Updated Service');
    expect(result.price).toEqual(100.00);
    expect(typeof result.price).toEqual('number');
    
    // Verify unchanged fields remain the same
    expect(result.description).toEqual('Original description');
    expect(result.duration_minutes).toEqual(60);
    expect(result.is_available).toEqual(true);
    expect(result.user_id).toEqual(user.id);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save updated service to database', async () => {
    const user = await createTestUser();
    const service = await createTestService(user.id);

    const updateInput: UpdateServiceInput = {
      id: service.id,
      name: 'Database Updated Service',
      description: null, // Test null description
      price: 25.99,
      is_available: false
    };

    await updateService(updateInput);

    // Query database to verify changes were persisted
    const updatedServices = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, service.id))
      .execute();

    expect(updatedServices).toHaveLength(1);
    const dbService = updatedServices[0];
    
    expect(dbService.name).toEqual('Database Updated Service');
    expect(dbService.description).toBeNull();
    expect(parseFloat(dbService.price)).toEqual(25.99);
    expect(dbService.is_available).toEqual(false);
    expect(dbService.duration_minutes).toEqual(60); // Unchanged
    expect(dbService.updated_at).toBeInstanceOf(Date);
  });

  it('should handle boolean field updates correctly', async () => {
    const user = await createTestUser();
    const service = await createTestService(user.id);

    // Update is_available from true to false
    const updateInput: UpdateServiceInput = {
      id: service.id,
      is_available: false
    };

    const result = await updateService(updateInput);
    expect(result.is_available).toEqual(false);

    // Update is_available from false to true
    const updateInput2: UpdateServiceInput = {
      id: service.id,
      is_available: true
    };

    const result2 = await updateService(updateInput2);
    expect(result2.is_available).toEqual(true);
  });

  it('should handle null description update', async () => {
    const user = await createTestUser();
    const service = await createTestService(user.id);

    const updateInput: UpdateServiceInput = {
      id: service.id,
      description: null
    };

    const result = await updateService(updateInput);
    expect(result.description).toBeNull();

    // Verify in database
    const dbService = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, service.id))
      .execute();
    
    expect(dbService[0].description).toBeNull();
  });

  it('should throw error when service does not exist', async () => {
    const updateInput: UpdateServiceInput = {
      id: 99999, // Non-existent service ID
      name: 'Updated Name'
    };

    expect(updateService(updateInput)).rejects.toThrow(/Service with id 99999 not found/i);
  });

  it('should preserve user_id and created_at when updating', async () => {
    const user = await createTestUser();
    const service = await createTestService(user.id);
    
    const originalCreatedAt = service.created_at;
    const originalUserId = service.user_id;

    const updateInput: UpdateServiceInput = {
      id: service.id,
      name: 'Name Update Only'
    };

    const result = await updateService(updateInput);

    // These fields should never change during update
    expect(result.user_id).toEqual(originalUserId);
    expect(result.created_at).toEqual(originalCreatedAt);
    expect(result.updated_at > originalCreatedAt).toBe(true);
  });

  it('should handle numeric precision correctly', async () => {
    const user = await createTestUser();
    const service = await createTestService(user.id);

    const updateInput: UpdateServiceInput = {
      id: service.id,
      price: 123.456 // Test decimal precision
    };

    const result = await updateService(updateInput);
    
    // Should handle decimal precision properly
    expect(result.price).toBeCloseTo(123.456, 2);
    expect(typeof result.price).toEqual('number');
  });
});