import { db } from '../db';
import { productsTable } from '../db/schema';
import { type DeleteByIdInput } from '../schema';
import { eq } from 'drizzle-orm';

export const deleteProduct = async (input: DeleteByIdInput): Promise<{ success: boolean }> => {
  try {
    // Check if the product exists first
    const existingProduct = await db.select()
      .from(productsTable)
      .where(eq(productsTable.id, input.id))
      .execute();

    if (existingProduct.length === 0) {
      throw new Error(`Product with ID ${input.id} not found`);
    }

    // Delete the product
    const result = await db.delete(productsTable)
      .where(eq(productsTable.id, input.id))
      .returning()
      .execute();

    // Verify deletion was successful
    if (result.length === 0) {
      throw new Error(`Failed to delete product with ID ${input.id}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Product deletion failed:', error);
    throw error;
  }
};