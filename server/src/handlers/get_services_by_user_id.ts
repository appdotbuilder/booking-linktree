import { db } from '../db';
import { servicesTable } from '../db/schema';
import { type GetServicesByUserIdInput, type Service } from '../schema';
import { eq } from 'drizzle-orm';

export const getServicesByUserId = async (input: GetServicesByUserIdInput): Promise<Service[]> => {
  try {
    const results = await db.select()
      .from(servicesTable)
      .where(eq(servicesTable.user_id, input.user_id))
      .execute();

    // Convert numeric fields back to numbers
    return results.map(service => ({
      ...service,
      price: parseFloat(service.price)
    }));
  } catch (error) {
    console.error('Get services by user ID failed:', error);
    throw error;
  }
};