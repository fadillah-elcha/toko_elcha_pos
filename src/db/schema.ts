import { pgTable, text, integer, boolean, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table (maps to Firebase Auth UID as id)
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  username: text('username').notNull().unique(),
  email: text('email'),
  password: text('password'), // for local fallback if any, or hashed password
  role: text('role').notNull(), // 'ADMIN' | 'KASIR'
  avatar: text('avatar'),
  active: boolean('active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Categories table
export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
});

// Products table
export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  sku: text('sku').notNull().unique(),
  price: integer('price').notNull(),
  costPrice: integer('cost_price').notNull(),
  stock: integer('stock').notNull(),
  minStock: integer('min_stock').notNull(),
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'cascade' }),
  image: text('image'),
});

// Transactions table
export const transactions = pgTable('transactions', {
  id: text('id').primaryKey(),
  invoiceNo: text('invoice_no').notNull().unique(),
  date: text('date').notNull(), // ISO String
  cashierId: text('cashier_id'),
  cashierName: text('cashier_name').notNull(),
  subtotal: integer('subtotal').notNull(),
  discountAmount: integer('discount_amount').notNull(),
  total: integer('total').notNull(),
  paymentMethod: text('payment_method').notNull(), // 'CASH' | 'DEBIT' | 'QRIS'
  amountPaid: integer('amount_paid').notNull(),
  change: integer('change').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Transaction Details table
export const transactionDetails = pgTable('transaction_details', {
  id: text('id').primaryKey(),
  transactionId: text('transaction_id').references(() => transactions.id, { onDelete: 'cascade' }),
  productId: text('product_id'),
  productName: text('product_name').notNull(),
  price: integer('price').notNull(),
  costPrice: integer('cost_price').notNull(),
  quantity: integer('quantity').notNull(),
  discountPercent: integer('discount_percent').notNull(),
  totalPrice: integer('total_price').notNull(),
});

// Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ many }) => ({
  details: many(transactionDetails),
}));

export const transactionDetailsRelations = relations(transactionDetails, ({ one }) => ({
  transaction: one(transactions, {
    fields: [transactionDetails.transactionId],
    references: [transactions.id],
  }),
}));
