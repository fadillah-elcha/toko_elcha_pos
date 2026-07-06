/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Category, Product, Transaction, TransactionDetail } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-1',
    name: 'Ahmad Fauzi',
    username: 'ahmad_admin',
    email: 'ahmad@pos.com',
    password: 'admin123', // Simulated hash (Plain for local check)
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    active: true
  },
  {
    id: 'usr-2',
    name: 'Budi Santoso',
    username: 'budi_kasir',
    email: 'budi@pos.com',
    password: 'kasir123',
    role: 'KASIR',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    active: true
  },
  {
    id: 'usr-3',
    name: 'Siti Aminah',
    username: 'siti_kasir',
    email: 'siti@pos.com',
    password: 'kasir123',
    role: 'KASIR',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    active: true
  }
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Sembako & Bahan Pokok', slug: 'sembako-bahan-pokok' },
  { id: 'cat-2', name: 'Makanan Instan', slug: 'makanan-instan' },
  { id: 'cat-3', name: 'Minuman Kemasan', slug: 'minuman-kemasan' },
  { id: 'cat-4', name: 'Cemilan & Snack', slug: 'cemilan-snack' },
  { id: 'cat-5', name: 'Kebutuhan Rumah Tangga', slug: 'kebutuhan-rumah-tangga' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Beras Pandan Wangi premium 5kg',
    sku: 'SB-BRS-PW5',
    price: 72000,
    costPrice: 62000,
    stock: 25,
    minStock: 5,
    categoryId: 'cat-1',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'prod-2',
    name: 'Minyak Goreng Bimoli 2 Liter',
    sku: 'SB-MYK-BM2',
    price: 36000,
    costPrice: 30000,
    stock: 45,
    minStock: 10,
    categoryId: 'cat-1',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'prod-3',
    name: 'Gula Pasir Gulaku Premium 1kg',
    sku: 'SB-GUL-GK1',
    price: 16500,
    costPrice: 14000,
    stock: 4, // Stok menipis! (minStock = 10)
    minStock: 10,
    categoryId: 'cat-1',
    image: 'https://images.unsplash.com/photo-1581781880447-05374825f668?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'prod-4',
    name: 'Indomie Goreng Spesial',
    sku: 'MI-IND-SPG',
    price: 3100,
    costPrice: 2400,
    stock: 120,
    minStock: 30,
    categoryId: 'cat-2',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'prod-5',
    name: 'Mie Sedaap Soto Madura',
    sku: 'MI-SED-ST',
    price: 3000,
    costPrice: 2300,
    stock: 3, // Sangat sedikit! (minStock = 20)
    minStock: 20,
    categoryId: 'cat-2',
    image: 'https://images.unsplash.com/photo-1612966608997-300161bcca71?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'prod-6',
    name: 'Teh Botol Sosro Kotak 330ml',
    sku: 'MN-SOS-330',
    price: 4500,
    costPrice: 3200,
    stock: 40,
    minStock: 15,
    categoryId: 'cat-3',
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'prod-7',
    name: 'Coca-Cola Can Original 330ml',
    sku: 'MN-COK-330',
    price: 6500,
    costPrice: 4800,
    stock: 35,
    minStock: 10,
    categoryId: 'cat-3',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'prod-8',
    name: 'Chitato Sapi Panggang 68g',
    sku: 'SN-CHI-SPG',
    price: 11500,
    costPrice: 9000,
    stock: 18,
    minStock: 5,
    categoryId: 'cat-4',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'prod-9',
    name: 'Pocky Chocolate 47g',
    sku: 'SN-POC-CH',
    price: 8500,
    costPrice: 6500,
    stock: 5, // Stok menipis!
    minStock: 8,
    categoryId: 'cat-4',
    image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'prod-10',
    name: 'Rinso Liquid Deterjen 750ml',
    sku: 'RT-RIN-L75',
    price: 24000,
    costPrice: 19500,
    stock: 15,
    minStock: 4,
    categoryId: 'cat-5',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=300&q=80'
  }
];

// Seed historical transactions
const today = new Date();
const yesterday = new Date();
yesterday.setDate(today.getDate() - 1);

const formatDateString = (date: Date, hours: number, mins: number) => {
  const d = new Date(date);
  d.setHours(hours, mins, 0, 0);
  return d.toISOString();
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tr-1',
    invoiceNo: 'INV-20260627-001',
    date: formatDateString(yesterday, 10, 15),
    cashierId: 'usr-2',
    cashierName: 'Budi Santoso',
    subtotal: 69000,
    discountAmount: 4000,
    total: 65000,
    paymentMethod: 'CASH',
    amountPaid: 100000,
    change: 35000
  },
  {
    id: 'tr-2',
    invoiceNo: 'INV-20260627-002',
    date: formatDateString(yesterday, 14, 30),
    cashierId: 'usr-3',
    cashierName: 'Siti Aminah',
    subtotal: 105000,
    discountAmount: 5000,
    total: 100000,
    paymentMethod: 'QRIS',
    amountPaid: 100000,
    change: 0
  },
  {
    id: 'tr-3',
    invoiceNo: 'INV-20260627-003',
    date: formatDateString(yesterday, 19, 45),
    cashierId: 'usr-2',
    cashierName: 'Budi Santoso',
    subtotal: 23000,
    discountAmount: 0,
    total: 23000,
    paymentMethod: 'DEBIT',
    amountPaid: 23000,
    change: 0
  },
  {
    id: 'tr-4',
    invoiceNo: 'INV-20260628-001',
    date: formatDateString(today, 9, 20),
    cashierId: 'usr-2',
    cashierName: 'Budi Santoso',
    subtotal: 96000,
    discountAmount: 6000,
    total: 90000,
    paymentMethod: 'QRIS',
    amountPaid: 90000,
    change: 0
  },
  {
    id: 'tr-5',
    invoiceNo: 'INV-20260628-002',
    date: formatDateString(today, 12, 40),
    cashierId: 'usr-3',
    cashierName: 'Siti Aminah',
    subtotal: 130500,
    discountAmount: 10500,
    total: 120000,
    paymentMethod: 'CASH',
    amountPaid: 150000,
    change: 30000
  }
];

export const INITIAL_TRANSACTION_DETAILS: TransactionDetail[] = [
  // tr-1
  {
    id: 'trd-1',
    transactionId: 'tr-1',
    productId: 'prod-2',
    productName: 'Minyak Goreng Bimoli 2 Liter',
    price: 36000,
    costPrice: 30000,
    quantity: 1,
    discountPercent: 0,
    totalPrice: 36000
  },
  {
    id: 'trd-2',
    transactionId: 'tr-1',
    productId: 'prod-3',
    productName: 'Gula Pasir Gulaku Premium 1kg',
    price: 16500,
    costPrice: 14000,
    quantity: 2,
    discountPercent: 0,
    totalPrice: 33000
  },
  // tr-2
  {
    id: 'trd-3',
    transactionId: 'tr-2',
    productId: 'prod-1',
    productName: 'Beras Pandan Wangi premium 5kg',
    price: 72000,
    costPrice: 62000,
    quantity: 1,
    discountPercent: 0,
    totalPrice: 72000
  },
  {
    id: 'trd-4',
    transactionId: 'tr-2',
    productId: 'prod-3',
    productName: 'Gula Pasir Gulaku Premium 1kg',
    price: 16500,
    costPrice: 14000,
    quantity: 2,
    discountPercent: 0,
    totalPrice: 33000
  },
  // tr-3
  {
    id: 'trd-5',
    transactionId: 'tr-3',
    productId: 'prod-8',
    productName: 'Chitato Sapi Panggang 68g',
    price: 11500,
    costPrice: 9000,
    quantity: 2,
    discountPercent: 0,
    totalPrice: 23000
  },
  // tr-4
  {
    id: 'trd-6',
    transactionId: 'tr-4',
    productId: 'prod-2',
    productName: 'Minyak Goreng Bimoli 2 Liter',
    price: 36000,
    costPrice: 30000,
    quantity: 2,
    discountPercent: 0,
    totalPrice: 72000
  },
  {
    id: 'trd-7',
    transactionId: 'tr-4',
    productId: 'prod-10',
    productName: 'Rinso Liquid Deterjen 750ml',
    price: 24000,
    costPrice: 19500,
    quantity: 1,
    discountPercent: 0,
    totalPrice: 24000
  },
  // tr-5
  {
    id: 'trd-8',
    transactionId: 'tr-5',
    productId: 'prod-1',
    productName: 'Beras Pandan Wangi premium 5kg',
    price: 72000,
    costPrice: 62000,
    quantity: 1,
    discountPercent: 0,
    totalPrice: 72000
  },
  {
    id: 'trd-9',
    transactionId: 'tr-5',
    productId: 'prod-2',
    productName: 'Minyak Goreng Bimoli 2 Liter',
    price: 36000,
    costPrice: 30000,
    quantity: 1,
    discountPercent: 0,
    totalPrice: 36000
  },
  {
    id: 'trd-10',
    transactionId: 'tr-5',
    productId: 'prod-4',
    productName: 'Indomie Goreng Spesial',
    price: 3100,
    costPrice: 2400,
    quantity: 5,
    discountPercent: 0,
    totalPrice: 15500
  }
];
