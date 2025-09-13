import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schema types
import {
  createUserInputSchema,
  updateUserInputSchema,
  getUserByUsernameInputSchema,
  createServiceInputSchema,
  updateServiceInputSchema,
  getServicesByUserIdInputSchema,
  deleteByIdInputSchema,
  createProductInputSchema,
  updateProductInputSchema,
  getProductsByUserIdInputSchema
} from './schema';

// Import handlers
import { createUser } from './handlers/create_user';
import { getUserByUsername } from './handlers/get_user_by_username';
import { updateUser } from './handlers/update_user';
import { createService } from './handlers/create_service';
import { getServicesByUserId } from './handlers/get_services_by_user_id';
import { updateService } from './handlers/update_service';
import { deleteService } from './handlers/delete_service';
import { createProduct } from './handlers/create_product';
import { getProductsByUserId } from './handlers/get_products_by_user_id';
import { updateProduct } from './handlers/update_product';
import { deleteProduct } from './handlers/delete_product';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // User routes
  createUser: publicProcedure
    .input(createUserInputSchema)
    .mutation(({ input }) => createUser(input)),

  getUserByUsername: publicProcedure
    .input(getUserByUsernameInputSchema)
    .query(({ input }) => getUserByUsername(input)),

  updateUser: publicProcedure
    .input(updateUserInputSchema)
    .mutation(({ input }) => updateUser(input)),

  // Service routes
  createService: publicProcedure
    .input(createServiceInputSchema)
    .mutation(({ input }) => createService(input)),

  getServicesByUserId: publicProcedure
    .input(getServicesByUserIdInputSchema)
    .query(({ input }) => getServicesByUserId(input)),

  updateService: publicProcedure
    .input(updateServiceInputSchema)
    .mutation(({ input }) => updateService(input)),

  deleteService: publicProcedure
    .input(deleteByIdInputSchema)
    .mutation(({ input }) => deleteService(input)),

  // Product routes
  createProduct: publicProcedure
    .input(createProductInputSchema)
    .mutation(({ input }) => createProduct(input)),

  getProductsByUserId: publicProcedure
    .input(getProductsByUserIdInputSchema)
    .query(({ input }) => getProductsByUserId(input)),

  updateProduct: publicProcedure
    .input(updateProductInputSchema)
    .mutation(({ input }) => updateProduct(input)),

  deleteProduct: publicProcedure
    .input(deleteByIdInputSchema)
    .mutation(({ input }) => deleteProduct(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();