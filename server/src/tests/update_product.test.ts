import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, productsTable } from '../db/schema';
import { type UpdateProductInput } from '../schema';
import { updateProduct } from '../handlers/update_product';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

// Test user data
const testUser = {
  username: 'testuser',
  email: 'test@example.com',
  password_hash: bcrypt.hashSync('password123', 10)
};

// Test product data
const testProduct = {
  user_id: 1, // Will be set to created user's ID
  name: 'Original Product',
  description: 'Original description',
  price: '29.99', // String for database storage
  image_url: 'http://example.com/image.jpg'
};

describe('updateProduct', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update product name only', async () => {
    // Create prerequisite user
    const userResult = await db.insert(usersTable)
      .values(testUser)
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test product
    const productResult = await db.insert(productsTable)
      .values({ ...testProduct, user_id: userId })
      .returning()
      .execute();
    const productId = productResult[0].id;

    // Test input with only name update
    const updateInput: UpdateProductInput = {
      id: productId,
      name: 'Updated Product Name'
    };

    const result = await updateProduct(updateInput);

    // Verify updated fields
    expect(result.id).toEqual(productId);
    expect(result.name).toEqual('Updated Product Name');
    expect(result.description).toEqual('Original description'); // Should remain unchanged
    expect(result.price).toEqual(29.99); // Should remain unchanged
    expect(typeof result.price).toEqual('number'); // Verify numeric conversion
    expect(result.image_url).toEqual('http://example.com/image.jpg'); // Should remain unchanged
    expect(result.user_id).toEqual(userId);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update multiple fields at once', async () => {
    // Create prerequisite user
    const userResult = await db.insert(usersTable)
      .values(testUser)
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test product
    const productResult = await db.insert(productsTable)
      .values({ ...testProduct, user_id: userId })
      .returning()
      .execute();
    const productId = productResult[0].id;

    // Test input with multiple field updates
    const updateInput: UpdateProductInput = {
      id: productId,
      name: 'Updated Product',
      description: 'Updated description',
      price: 49.99,
      image_url: 'http://example.com/new-image.jpg'
    };

    const result = await updateProduct(updateInput);

    // Verify all updated fields
    expect(result.id).toEqual(productId);
    expect(result.name).toEqual('Updated Product');
    expect(result.description).toEqual('Updated description');
    expect(result.price).toEqual(49.99);
    expect(typeof result.price).toEqual('number'); // Verify numeric conversion
    expect(result.image_url).toEqual('http://example.com/new-image.jpg');
    expect(result.user_id).toEqual(userId);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save updated product to database', async () => {
    // Create prerequisite user
    const userResult = await db.insert(usersTable)
      .values(testUser)
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test product
    const productResult = await db.insert(productsTable)
      .values({ ...testProduct, user_id: userId })
      .returning()
      .execute();
    const productId = productResult[0].id;

    // Test input
    const updateInput: UpdateProductInput = {
      id: productId,
      name: 'Database Test Product',
      price: 99.99
    };

    await updateProduct(updateInput);

    // Query database to verify changes were saved
    const products = await db.select()
      .from(productsTable)
      .where(eq(productsTable.id, productId))
      .execute();

    expect(products).toHaveLength(1);
    const savedProduct = products[0];
    expect(savedProduct.name).toEqual('Database Test Product');
    expect(parseFloat(savedProduct.price)).toEqual(99.99); // Convert from string
    expect(savedProduct.description).toEqual('Original description'); // Unchanged
    expect(savedProduct.updated_at).toBeInstanceOf(Date);
  });

  it('should handle nullable fields correctly', async () => {
    // Create prerequisite user
    const userResult = await db.insert(usersTable)
      .values(testUser)
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test product
    const productResult = await db.insert(productsTable)
      .values({ ...testProduct, user_id: userId })
      .returning()
      .execute();
    const productId = productResult[0].id;

    // Test input with nullable fields set to null
    const updateInput: UpdateProductInput = {
      id: productId,
      description: null,
      image_url: null
    };

    const result = await updateProduct(updateInput);

    // Verify nullable fields
    expect(result.id).toEqual(productId);
    expect(result.description).toBeNull();
    expect(result.image_url).toBeNull();
    expect(result.name).toEqual('Original Product'); // Should remain unchanged
    expect(result.price).toEqual(29.99); // Should remain unchanged
  });

  it('should throw error when product does not exist', async () => {
    const updateInput: UpdateProductInput = {
      id: 999, // Non-existent ID
      name: 'Updated Name'
    };

    await expect(updateProduct(updateInput)).rejects.toThrow(/product with id 999 not found/i);
  });

  it('should update updated_at timestamp', async () => {
    // Create prerequisite user
    const userResult = await db.insert(usersTable)
      .values(testUser)
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test product
    const productResult = await db.insert(productsTable)
      .values({ ...testProduct, user_id: userId })
      .returning()
      .execute();
    const productId = productResult[0].id;
    const originalUpdatedAt = productResult[0].updated_at;

    // Wait a moment to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));

    // Update product
    const updateInput: UpdateProductInput = {
      id: productId,
      name: 'Timestamp Test'
    };

    const result = await updateProduct(updateInput);

    // Verify updated_at timestamp changed
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
  });
});