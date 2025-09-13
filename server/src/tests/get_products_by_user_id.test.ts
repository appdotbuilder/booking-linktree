import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, productsTable } from '../db/schema';
import { type GetProductsByUserIdInput } from '../schema';
import { getProductsByUserId } from '../handlers/get_products_by_user_id';
import { eq } from 'drizzle-orm';

// Test users data
const testUser1 = {
  username: 'testuser1',
  email: 'testuser1@example.com',
  password_hash: 'hashedpassword1'
};

const testUser2 = {
  username: 'testuser2',
  email: 'testuser2@example.com',
  password_hash: 'hashedpassword2'
};

// Test products data
const testProduct1 = {
  name: 'Test Product 1',
  description: 'A product for testing',
  price: '19.99',
  image_url: 'https://example.com/image1.jpg'
};

const testProduct2 = {
  name: 'Test Product 2',
  description: 'Another product for testing',
  price: '29.99',
  image_url: null
};

const testProduct3 = {
  name: 'Test Product 3',
  description: null,
  price: '39.99',
  image_url: 'https://example.com/image3.jpg'
};

describe('getProductsByUserId', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return products for a user with multiple products', async () => {
    // Create test users
    const users = await db.insert(usersTable)
      .values([testUser1, testUser2])
      .returning()
      .execute();

    const user1 = users[0];
    const user2 = users[1];

    // Create products for user1
    await db.insert(productsTable)
      .values([
        { ...testProduct1, user_id: user1.id },
        { ...testProduct2, user_id: user1.id }
      ])
      .execute();

    // Create product for user2
    await db.insert(productsTable)
      .values([
        { ...testProduct3, user_id: user2.id }
      ])
      .execute();

    const input: GetProductsByUserIdInput = { user_id: user1.id };
    const result = await getProductsByUserId(input);

    // Should return only user1's products
    expect(result).toHaveLength(2);
    
    // Check first product
    expect(result[0].name).toEqual('Test Product 1');
    expect(result[0].description).toEqual('A product for testing');
    expect(result[0].price).toEqual(19.99);
    expect(typeof result[0].price).toBe('number');
    expect(result[0].image_url).toEqual('https://example.com/image1.jpg');
    expect(result[0].user_id).toEqual(user1.id);
    expect(result[0].id).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);

    // Check second product
    expect(result[1].name).toEqual('Test Product 2');
    expect(result[1].description).toEqual('Another product for testing');
    expect(result[1].price).toEqual(29.99);
    expect(typeof result[1].price).toBe('number');
    expect(result[1].image_url).toBeNull();
    expect(result[1].user_id).toEqual(user1.id);
  });

  it('should return empty array for user with no products', async () => {
    // Create test user
    const users = await db.insert(usersTable)
      .values([testUser1])
      .returning()
      .execute();

    const user1 = users[0];

    const input: GetProductsByUserIdInput = { user_id: user1.id };
    const result = await getProductsByUserId(input);

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return empty array for non-existent user', async () => {
    const input: GetProductsByUserIdInput = { user_id: 999 };
    const result = await getProductsByUserId(input);

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should handle products with null optional fields', async () => {
    // Create test user
    const users = await db.insert(usersTable)
      .values([testUser1])
      .returning()
      .execute();

    const user1 = users[0];

    // Create product with null optional fields
    await db.insert(productsTable)
      .values([{
        name: 'Minimal Product',
        description: null,
        price: '15.50',
        image_url: null,
        user_id: user1.id
      }])
      .execute();

    const input: GetProductsByUserIdInput = { user_id: user1.id };
    const result = await getProductsByUserId(input);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Minimal Product');
    expect(result[0].description).toBeNull();
    expect(result[0].price).toEqual(15.50);
    expect(typeof result[0].price).toBe('number');
    expect(result[0].image_url).toBeNull();
    expect(result[0].user_id).toEqual(user1.id);
  });

  it('should verify products are saved correctly in database', async () => {
    // Create test user
    const users = await db.insert(usersTable)
      .values([testUser1])
      .returning()
      .execute();

    const user1 = users[0];

    // Create test product
    await db.insert(productsTable)
      .values([{ ...testProduct1, user_id: user1.id }])
      .execute();

    // Query using handler
    const handlerResult = await getProductsByUserId({ user_id: user1.id });

    // Query directly from database for comparison
    const directResult = await db.select()
      .from(productsTable)
      .where(eq(productsTable.user_id, user1.id))
      .execute();

    expect(handlerResult).toHaveLength(1);
    expect(directResult).toHaveLength(1);
    
    // Verify handler properly converts numeric field
    expect(handlerResult[0].price).toEqual(19.99);
    expect(typeof handlerResult[0].price).toBe('number');
    
    // Database stores as string
    expect(directResult[0].price).toEqual('19.99');
    expect(typeof directResult[0].price).toBe('string');
    
    // Other fields should match
    expect(handlerResult[0].name).toEqual(directResult[0].name);
    expect(handlerResult[0].description).toEqual(directResult[0].description);
    expect(handlerResult[0].user_id).toEqual(directResult[0].user_id);
  });

  it('should handle multiple products with different price formats', async () => {
    // Create test user
    const users = await db.insert(usersTable)
      .values([testUser1])
      .returning()
      .execute();

    const user1 = users[0];

    // Create products with different price formats
    await db.insert(productsTable)
      .values([
        { 
          name: 'Product 1',
          description: 'Test product',
          price: '10.00',
          image_url: null,
          user_id: user1.id
        },
        { 
          name: 'Product 2',
          description: 'Test product',
          price: '25.50',
          image_url: null,
          user_id: user1.id
        },
        { 
          name: 'Product 3',
          description: 'Test product',
          price: '100',
          image_url: null,
          user_id: user1.id
        }
      ])
      .execute();

    const input: GetProductsByUserIdInput = { user_id: user1.id };
    const result = await getProductsByUserId(input);

    expect(result).toHaveLength(3);
    
    // Verify all prices are properly converted to numbers
    expect(result[0].price).toEqual(10.00);
    expect(typeof result[0].price).toBe('number');
    
    expect(result[1].price).toEqual(25.50);
    expect(typeof result[1].price).toBe('number');
    
    expect(result[2].price).toEqual(100);
    expect(typeof result[2].price).toBe('number');
  });
});