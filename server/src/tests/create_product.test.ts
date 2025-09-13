import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { productsTable, usersTable } from '../db/schema';
import { type CreateProductInput } from '../schema';
import { createProduct } from '../handlers/create_product';
import { eq } from 'drizzle-orm';
// Helper function to create a test user
const createTestUser = async (): Promise<number> => {
  const result = await db.insert(usersTable)
    .values({
      username: 'testuser',
      email: 'test@example.com',
      password_hash: 'test_password_hash',
      profile_picture: null,
      bio: null,
      instagram_url: null,
      twitter_url: null,
      linkedin_url: null
    })
    .returning()
    .execute();
  
  return result[0].id;
};

// Test input with all fields
const testInput: CreateProductInput = {
  user_id: 1, // Will be set dynamically in tests
  name: 'Test Product',
  description: 'A product for testing purposes',
  price: 29.99,
  image_url: 'https://example.com/product.jpg'
};

// Minimal test input
const minimalTestInput: CreateProductInput = {
  user_id: 1, // Will be set dynamically in tests
  name: 'Minimal Product',
  price: 15.50
};

describe('createProduct', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a product with all fields', async () => {
    const userId = await createTestUser();
    const input = { ...testInput, user_id: userId };

    const result = await createProduct(input);

    // Verify returned product structure
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.user_id).toEqual(userId);
    expect(result.name).toEqual('Test Product');
    expect(result.description).toEqual('A product for testing purposes');
    expect(result.price).toEqual(29.99);
    expect(typeof result.price).toBe('number'); // Verify numeric conversion
    expect(result.image_url).toEqual('https://example.com/product.jpg');
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a product with minimal fields', async () => {
    const userId = await createTestUser();
    const input = { ...minimalTestInput, user_id: userId };

    const result = await createProduct(input);

    // Verify required fields
    expect(result.id).toBeDefined();
    expect(result.user_id).toEqual(userId);
    expect(result.name).toEqual('Minimal Product');
    expect(result.price).toEqual(15.50);
    expect(typeof result.price).toBe('number');

    // Verify optional fields are null
    expect(result.description).toBeNull();
    expect(result.image_url).toBeNull();
    
    // Verify timestamps
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save product to database correctly', async () => {
    const userId = await createTestUser();
    const input = { ...testInput, user_id: userId };

    const result = await createProduct(input);

    // Query the database to verify the product was saved
    const savedProducts = await db.select()
      .from(productsTable)
      .where(eq(productsTable.id, result.id))
      .execute();

    expect(savedProducts).toHaveLength(1);
    const savedProduct = savedProducts[0];

    expect(savedProduct.id).toEqual(result.id);
    expect(savedProduct.user_id).toEqual(userId);
    expect(savedProduct.name).toEqual('Test Product');
    expect(savedProduct.description).toEqual('A product for testing purposes');
    expect(parseFloat(savedProduct.price)).toEqual(29.99); // Verify numeric field in DB
    expect(savedProduct.image_url).toEqual('https://example.com/product.jpg');
    expect(savedProduct.created_at).toBeInstanceOf(Date);
    expect(savedProduct.updated_at).toBeInstanceOf(Date);
  });

  it('should handle products with null optional fields correctly', async () => {
    const userId = await createTestUser();
    const inputWithNulls: CreateProductInput = {
      user_id: userId,
      name: 'Product with nulls',
      description: null,
      price: 10.00,
      image_url: null
    };

    const result = await createProduct(inputWithNulls);

    expect(result.description).toBeNull();
    expect(result.image_url).toBeNull();

    // Verify in database
    const savedProducts = await db.select()
      .from(productsTable)
      .where(eq(productsTable.id, result.id))
      .execute();

    const savedProduct = savedProducts[0];
    expect(savedProduct.description).toBeNull();
    expect(savedProduct.image_url).toBeNull();
  });

  it('should throw error when user does not exist', async () => {
    const input = { ...testInput, user_id: 999 }; // Non-existent user

    await expect(createProduct(input)).rejects.toThrow(/User with ID 999 does not exist/i);
  });

  it('should handle decimal prices correctly', async () => {
    const userId = await createTestUser();
    const input = {
      user_id: userId,
      name: 'Decimal Price Product',
      price: 123.45
    };

    const result = await createProduct(input);

    expect(result.price).toEqual(123.45);
    expect(typeof result.price).toBe('number');

    // Verify precision is maintained in database
    const savedProducts = await db.select()
      .from(productsTable)
      .where(eq(productsTable.id, result.id))
      .execute();

    expect(parseFloat(savedProducts[0].price)).toEqual(123.45);
  });

  it('should create multiple products for the same user', async () => {
    const userId = await createTestUser();
    
    const product1 = await createProduct({
      user_id: userId,
      name: 'Product 1',
      price: 10.00
    });

    const product2 = await createProduct({
      user_id: userId,
      name: 'Product 2',
      price: 20.00
    });

    expect(product1.id).not.toEqual(product2.id);
    expect(product1.user_id).toEqual(userId);
    expect(product2.user_id).toEqual(userId);

    // Verify both products exist in database
    const userProducts = await db.select()
      .from(productsTable)
      .where(eq(productsTable.user_id, userId))
      .execute();

    expect(userProducts).toHaveLength(2);
  });
});