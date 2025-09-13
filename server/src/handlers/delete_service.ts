import { db } from '../db';
import { servicesTable } from '../db/schema';
import { type DeleteByIdInput } from '../schema';
import { eq } from 'drizzle-orm';

export const deleteService = async (input: DeleteByIdInput): Promise<{ success: boolean }> => {
  try {
    // First check if service exists
    const existingService = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.id, input.id))
      .limit(1)
      .execute();

    if (existingService.length === 0) {
      throw new Error(`Service with id ${input.id} not found`);
    }

    // Delete the service
    const result = await db.delete(servicesTable)
      .where(eq(servicesTable.id, input.id))
      .returning()
      .execute();

    return { success: result.length > 0 };
  } catch (error) {
    console.error('Service deletion failed:', error);
    throw error;
  }
};