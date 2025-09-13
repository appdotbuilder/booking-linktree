import { db } from '../db';
import { servicesTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type UpdateServiceInput, type Service } from '../schema';

export const updateService = async (input: UpdateServiceInput): Promise<Service> => {
  try {
    // First, check if the service exists
    const existingService = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, input.id))
      .execute();

    if (existingService.length === 0) {
      throw new Error(`Service with id ${input.id} not found`);
    }

    // Prepare update values, only including fields that are provided
    const updateValues: any = {
      updated_at: new Date()
    };

    if (input.name !== undefined) {
      updateValues.name = input.name;
    }

    if (input.description !== undefined) {
      updateValues.description = input.description;
    }

    if (input.price !== undefined) {
      updateValues.price = input.price.toString(); // Convert number to string for numeric column
    }

    if (input.duration_minutes !== undefined) {
      updateValues.duration_minutes = input.duration_minutes;
    }

    if (input.is_available !== undefined) {
      updateValues.is_available = input.is_available;
    }

    // Update the service record
    const result = await db.update(servicesTable)
      .set(updateValues)
      .where(eq(servicesTable.id, input.id))
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const service = result[0];
    return {
      ...service,
      price: parseFloat(service.price) // Convert string back to number
    };
  } catch (error) {
    console.error('Service update failed:', error);
    throw error;
  }
};