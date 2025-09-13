import { z } from 'zod';

// User schema
export const userSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string().email(),
  password_hash: z.string(),
  profile_picture: z.string().nullable(),
  bio: z.string().nullable(),
  instagram_url: z.string().nullable(),
  twitter_url: z.string().nullable(),
  linkedin_url: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// Service schema
export const serviceSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  price: z.number(),
  duration_minutes: z.number().int(),
  is_available: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Service = z.infer<typeof serviceSchema>;

// Product schema
export const productSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  price: z.number(),
  image_url: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Product = z.infer<typeof productSchema>;

// Input schemas for creating users
export const createUserInputSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(8),
  profile_picture: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  instagram_url: z.string().nullable().optional(),
  twitter_url: z.string().nullable().optional(),
  linkedin_url: z.string().nullable().optional()
});

export type CreateUserInput = z.infer<typeof createUserInputSchema>;

// Input schemas for updating users
export const updateUserInputSchema = z.object({
  id: z.number(),
  username: z.string().min(3).max(50).optional(),
  email: z.string().email().optional(),
  profile_picture: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  instagram_url: z.string().nullable().optional(),
  twitter_url: z.string().nullable().optional(),
  linkedin_url: z.string().nullable().optional()
});

export type UpdateUserInput = z.infer<typeof updateUserInputSchema>;

// Input schemas for creating services
export const createServiceInputSchema = z.object({
  user_id: z.number(),
  name: z.string().min(1).max(255),
  description: z.string().nullable().optional(),
  price: z.number().positive(),
  duration_minutes: z.number().int().positive(),
  is_available: z.boolean().optional()
});

export type CreateServiceInput = z.infer<typeof createServiceInputSchema>;

// Input schemas for updating services
export const updateServiceInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).max(255).optional(),
  description: z.string().nullable().optional(),
  price: z.number().positive().optional(),
  duration_minutes: z.number().int().positive().optional(),
  is_available: z.boolean().optional()
});

export type UpdateServiceInput = z.infer<typeof updateServiceInputSchema>;

// Input schemas for creating products
export const createProductInputSchema = z.object({
  user_id: z.number(),
  name: z.string().min(1).max(255),
  description: z.string().nullable().optional(),
  price: z.number().positive(),
  image_url: z.string().nullable().optional()
});

export type CreateProductInput = z.infer<typeof createProductInputSchema>;

// Input schemas for updating products
export const updateProductInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).max(255).optional(),
  description: z.string().nullable().optional(),
  price: z.number().positive().optional(),
  image_url: z.string().nullable().optional()
});

export type UpdateProductInput = z.infer<typeof updateProductInputSchema>;

// Schema for getting user by username
export const getUserByUsernameInputSchema = z.object({
  username: z.string()
});

export type GetUserByUsernameInput = z.infer<typeof getUserByUsernameInputSchema>;

// Schema for getting services by user ID
export const getServicesByUserIdInputSchema = z.object({
  user_id: z.number()
});

export type GetServicesByUserIdInput = z.infer<typeof getServicesByUserIdInputSchema>;

// Schema for getting products by user ID
export const getProductsByUserIdInputSchema = z.object({
  user_id: z.number()
});

export type GetProductsByUserIdInput = z.infer<typeof getProductsByUserIdInputSchema>;

// Schema for deleting by ID
export const deleteByIdInputSchema = z.object({
  id: z.number()
});

export type DeleteByIdInput = z.infer<typeof deleteByIdInputSchema>;