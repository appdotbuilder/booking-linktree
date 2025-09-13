import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, servicesTable } from '../db/schema';
import { type DeleteByIdInput } from '../schema';
import { deleteService } from '../handlers/delete_service';
import { eq } from 'drizzle-orm';

describe('deleteService', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should delete an existing service', async () => {
    // Create test user first
    const userResult = await db.insert(usersTable)
      .values({
        username: 'testuser',
        email: 'test@example.com',
        password_hash: 'hashedpassword'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create test service
    const serviceResult = await db.insert(servicesTable)
      .values({
        user_id: userId,
        name: 'Test Service',
        description: 'A test service',
        price: '99.99',
        duration_minutes: 60,
        is_available: true
      })
      .returning()
      .execute();

    const serviceId = serviceResult[0].id;

    const input: DeleteByIdInput = { id: serviceId };

    // Delete the service
    const result = await deleteService(input);

    expect(result.success).toBe(true);

    // Verify service is deleted from database
    const deletedService = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, serviceId))
      .execute();

    expect(deletedService).toHaveLength(0);
  });

  it('should throw error when service does not exist', async () => {
    const input: DeleteByIdInput = { id: 999 };

    await expect(deleteService(input)).rejects.toThrow(/Service with id 999 not found/i);
  });

  it('should not affect other services when deleting one service', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        username: 'testuser',
        email: 'test@example.com',
        password_hash: 'hashedpassword'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create two test services
    const service1Result = await db.insert(servicesTable)
      .values({
        user_id: userId,
        name: 'Service 1',
        description: 'First service',
        price: '50.00',
        duration_minutes: 30,
        is_available: true
      })
      .returning()
      .execute();

    const service2Result = await db.insert(servicesTable)
      .values({
        user_id: userId,
        name: 'Service 2',
        description: 'Second service',
        price: '75.00',
        duration_minutes: 45,
        is_available: true
      })
      .returning()
      .execute();

    const service1Id = service1Result[0].id;
    const service2Id = service2Result[0].id;

    // Delete first service
    const input: DeleteByIdInput = { id: service1Id };
    const result = await deleteService(input);

    expect(result.success).toBe(true);

    // Verify first service is deleted
    const deletedService = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, service1Id))
      .execute();

    expect(deletedService).toHaveLength(0);

    // Verify second service still exists
    const remainingService = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, service2Id))
      .execute();

    expect(remainingService).toHaveLength(1);
    expect(remainingService[0].name).toEqual('Service 2');
  });

  it('should handle database errors gracefully', async () => {
    // Create user and service first
    const userResult = await db.insert(usersTable)
      .values({
        username: 'testuser',
        email: 'test@example.com',
        password_hash: 'hashedpassword'
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    const serviceResult = await db.insert(servicesTable)
      .values({
        user_id: userId,
        name: 'Test Service',
        description: 'A test service',
        price: '99.99',
        duration_minutes: 60,
        is_available: true
      })
      .returning()
      .execute();

    const serviceId = serviceResult[0].id;

    // Delete the service first time (should succeed)
    const input: DeleteByIdInput = { id: serviceId };
    const result = await deleteService(input);
    expect(result.success).toBe(true);

    // Try to delete the same service again (should fail)
    await expect(deleteService(input)).rejects.toThrow(/Service with id .* not found/i);
  });
});