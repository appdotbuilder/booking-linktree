import { db } from '../db';
import { productsTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type GetProductsByUserIdInput, type Product } from '../schema';

export const getProductsByUserId = async (input: GetProductsByUserIdInput): Promise<Product[]> => {
  try {
    // Query products for the specified user
    const results = await db.select()
      .from(productsTable)
      .where(eq(productsTable.user_id, input.user_id))
      .execute();

    // Convert numeric fields back to numbers before returning
    return results.map(product => ({
      ...product,
      price: parseFloat(product.price) // Convert string back to number
    }));
  } catch (error) {
    console.error('Failed to fetch products by user ID:', error);
    throw error;
  }
};