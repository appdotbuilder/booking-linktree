import { db } from '../db';
import { servicesTable, usersTable } from '../db/schema';
import { type CreateServiceInput, type Service } from '../schema';
import { eq } from 'drizzle-orm';

export const createService = async (input: CreateServiceInput): Promise<Service> => {
  try {
    // Validate that the user exists
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, input.user_id))
      .execute();

    if (users.length === 0) {
      throw new Error(`User with id ${input.user_id} does not exist`);
    }

    // Insert service record
    const result = await db.insert(servicesTable)
      .values({
        user_id: input.user_id,
        name: input.name,
        description: input.description || null,
        price: input.price.toString(), // Convert number to string for numeric column
        duration_minutes: input.duration_minutes,
        is_available: input.is_available ?? true
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const service = result[0];
    return {
      ...service,
      price: parseFloat(service.price) // Convert string back to number
    };
  } catch (error) {
    console.error('Service creation failed:', error);
    throw error;
  }
};