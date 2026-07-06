/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'ADMIN' | 'KASIR';

export interface User {
  id: string;
  name: string;
  username: string;
  email?: string;
  password?: string; // Simulated hashed password
  role: UserRole;
  avatar?: string;
  active: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  costPrice: number; // Untuk hitung profit/margin
  stock: number;
  minStock: number; // Untuk alert stok menipis
  categoryId: string;
  image?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  discountPercent: number; // Diskon per item (opsional)
}

export interface Transaction {
  id: string;
  invoiceNo: string;
  date: string; // ISO string
  cashierId: string;
  cashierName: string;
  subtotal: number;
  discountAmount: number;
  total: number;
  paymentMethod: 'CASH' | 'DEBIT' | 'QRIS';
  amountPaid: number;
  change: number;
}

export interface TransactionDetail {
  id: string;
  transactionId: string;
  productId: string;
  productName: string;
  price: number;
  costPrice: number;
  quantity: number;
  discountPercent: number;
  totalPrice: number;
}
