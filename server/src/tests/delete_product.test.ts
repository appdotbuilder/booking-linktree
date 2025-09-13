import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, productsTable } from '../db/schema';
import { type DeleteByIdInput, type CreateUserInput, type CreateProductInput } from '../schema';
import { deleteProduct } from '../handlers/delete_product';
import { eq } from 'drizzle-orm';


// Test user input for creating prerequisite data
const testUserInput: CreateUserInput = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'password123',
  profile_picture: null,
  bio: null,
  instagram_url: null,
  twitter_url: null,
  linkedin_url: null
};

// Test product input
const testProductInput: CreateProductInput = {
  user_id: 1, // Will be set after user creation
  name: 'Test Product',
  description: 'A product for testing deletion',
  price: 29.99,
  image_url: null
};

describe('deleteProduct', () => {
  let testUserId: number;
  let testProductId: number;

  beforeEach(async () => {
    await createDB();
    
    // Create test user first
    const userResult = await db.insert(usersTable)
      .values({
        username: testUserInput.username,
        email: testUserInput.email,
        password_hash: 'hashed_password_123', // Simple test hash
        profile_picture: testUserInput.profile_picture,
        bio: testUserInput.bio,
        instagram_url: testUserInput.instagram_url,
        twitter_url: testUserInput.twitter_url,
        linkedin_url: testUserInput.linkedin_url
      })
      .returning()
      .execute();

    testUserId = userResult[0].id;

    // Create test product
    const productResult = await db.insert(productsTable)
      .values({
        user_id: testUserId,
        name: testProductInput.name,
        description: testProductInput.description,
        price: testProductInput.price.toString(),
        image_url: testProductInput.image_url
      })
      .returning()
      .execute();

    testProductId = productResult[0].id;
  });

  afterEach(resetDB);

  it('should delete an existing product successfully', async () => {
    const input: DeleteByIdInput = { id: testProductId };

    const result = await deleteProduct(input);

    expect(result.success).toBe(true);

    // Verify product was actually deleted from database
    const deletedProducts = await db.select()
      .from(productsTable)
      .where(eq(productsTable.id, testProductId))
      .execute();

    expect(deletedProducts).toHaveLength(0);
  });

  it('should throw error when trying to delete non-existent product', async () => {
    const nonExistentId = 99999;
    const input: DeleteByIdInput = { id: nonExistentId };

    await expect(deleteProduct(input)).rejects.toThrow(/Product with ID 99999 not found/i);
  });

  it('should not affect other products when deleting one product', async () => {
    // Create a second product
    const secondProductResult = await db.insert(productsTable)
      .values({
        user_id: testUserId,
        name: 'Second Product',
        description: 'Another product for testing',
        price: '39.99',
        image_url: null
      })
      .returning()
      .execute();

    const secondProductId = secondProductResult[0].id;

    // Delete the first product
    const input: DeleteByIdInput = { id: testProductId };
    const result = await deleteProduct(input);

    expect(result.success).toBe(true);

    // Verify first product is deleted
    const deletedProducts = await db.select()
      .from(productsTable)
      .where(eq(productsTable.id, testProductId))
      .execute();

    expect(deletedProducts).toHaveLength(0);

    // Verify second product still exists
    const remainingProducts = await db.select()
      .from(productsTable)
      .where(eq(productsTable.id, secondProductId))
      .execute();

    expect(remainingProducts).toHaveLength(1);
    expect(remainingProducts[0].name).toBe('Second Product');
  });

  it('should handle deletion of product with zero ID', async () => {
    const input: DeleteByIdInput = { id: 0 };

    await expect(deleteProduct(input)).rejects.toThrow(/Product with ID 0 not found/i);
  });

  it('should handle deletion of product with negative ID', async () => {
    const input: DeleteByIdInput = { id: -1 };

    await expect(deleteProduct(input)).rejects.toThrow(/Product with ID -1 not found/i);
  });
});