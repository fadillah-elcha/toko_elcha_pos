/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Product, Category, Transaction, TransactionDetail, CartItem } from './types';
import {
  INITIAL_USERS,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_TRANSACTIONS,
  INITIAL_TRANSACTION_DETAILS
} from './data/mockData';

import CashierTab from './components/CashierTab';
import InventoryTab from './components/InventoryTab';
import ReportTab from './components/ReportTab';
import DocsTab from './components/DocsTab';
import AuthPage from './components/AuthPage';

import {
  Layers,
  LayoutGrid,
  ShoppingCart,
  Database,
  Lock,
  RefreshCw,
  Users,
  Clock,
  ExternalLink,
  ChevronDown,
  LogOut
} from 'lucide-react';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'REPORTS' | 'CASHIER' | 'INVENTORY' | 'DOCS'>('CASHIER');

  // Core Entity States (persisted in localStorage)
  const [users, setUsers] = useState<User[]>([]);
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionDetails, setTransactionDetails] = useState<TransactionDetail[]>([]);

  // System Notification/Toast alert
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);

  // Time stamp state
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    // Clock tick
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Initialize data from backend API or localStorage
  useEffect(() => {
    const loadAllData = async () => {
      try {
        const [resCats, resProds, resUsers, resTxs, resDetails] = await Promise.all([
          fetch('/api/categories').then(r => r.ok ? r.json() : null),
          fetch('/api/products').then(r => r.ok ? r.json() : null),
          fetch('/api/users').then(r => r.ok ? r.json() : null),
          fetch('/api/transactions').then(r => r.ok ? r.json() : null),
          fetch('/api/transaction_details').then(r => r.ok ? r.json() : null),
        ]);

        if (Array.isArray(resCats)) setCategories(resCats);
        if (Array.isArray(resProds)) setProducts(resProds);
        if (Array.isArray(resUsers)) setUsers(resUsers);
        if (Array.isArray(resTxs)) setTransactions(resTxs);
        if (Array.isArray(resDetails)) setTransactionDetails(resDetails);

        // Session recovery
        const localSession = localStorage.getItem('pos_session_user');
        if (localSession) {
          try {
            const parsedSession = JSON.parse(localSession);
            const matched = (Array.isArray(resUsers) ? resUsers : INITIAL_USERS).find((u: any) => u.id === parsedSession.id) || parsedSession;
            setActiveUser(matched);
          } catch (e) {
            setActiveUser(null);
          }
        }
      } catch (e) {
        console.error('Error loading data from database API:', e);
        // Fallback to local storage or mock data
        const localCats = localStorage.getItem('pos_categories');
        const localProds = localStorage.getItem('pos_products');
        const localUsers = localStorage.getItem('pos_users');
        const localTxs = localStorage.getItem('pos_transactions');
        const localDetails = localStorage.getItem('pos_transaction_details');

        setCategories(localCats ? JSON.parse(localCats) : INITIAL_CATEGORIES);
        setProducts(localProds ? JSON.parse(localProds) : INITIAL_PRODUCTS);
        setUsers(localUsers ? JSON.parse(localUsers) : INITIAL_USERS);
        setTransactions(localTxs ? JSON.parse(localTxs) : INITIAL_TRANSACTIONS);
        setTransactionDetails(localDetails ? JSON.parse(localDetails) : INITIAL_TRANSACTION_DETAILS);

        const localSession = localStorage.getItem('pos_session_user');
        if (localSession) {
          setActiveUser(JSON.parse(localSession));
        }
      }
    };
    loadAllData();
  }, []);

  // Helper trigger Toast
  const triggerToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Auth Action callbacks
  const handleLoginSuccess = (user: User) => {
    setActiveUser(user);
    if (user.role !== 'ADMIN') {
      setActiveTab('CASHIER');
    }
    localStorage.setItem('pos_session_user', JSON.stringify(user));
    triggerToast(`Berhasil masuk! Selamat datang, ${user.name}`, 'success');
  };

  const handleRegisterSuccess = async (newUser: User) => {
    try {
      await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
    } catch (e) {
      console.error('Failed to sync new user to backend database:', e);
    }

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('pos_users', JSON.stringify(updatedUsers));
    
    setActiveUser(newUser);
    if (newUser.role !== 'ADMIN') {
      setActiveTab('CASHIER');
    }
    localStorage.setItem('pos_session_user', JSON.stringify(newUser));
    triggerToast(`Registrasi sukses! Selamat datang, ${newUser.name}`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('pos_session_user');
    setActiveUser(null);
    triggerToast('Sesi kasir telah diakhiri dengan aman.', 'info');
  };

  // Switch Active User / Role action
  const handleUserSwitch = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (target) {
      setActiveUser(target);
      if (target.role !== 'ADMIN') {
        setActiveTab('CASHIER');
      }
      localStorage.setItem('pos_session_user', JSON.stringify(target));
      triggerToast(`Masuk sebagai ${target.name} (${target.role})`, 'info');
    }
  };

  // Reset all database state to standard seed values
  const handleResetDatabase = async () => {
    if (confirm('Yakin ingin mereset semua data simulasi POS ke setelan pabrik? Semua penjualan baru akan terhapus.')) {
      // Clear local cache
      localStorage.removeItem('pos_users');
      localStorage.removeItem('pos_categories');
      localStorage.removeItem('pos_products');
      localStorage.removeItem('pos_transactions');
      localStorage.removeItem('pos_transaction_details');
      
      // Wipe and re-seed database using APIs or set local state
      setUsers(INITIAL_USERS);
      setActiveUser(INITIAL_USERS[0]);
      setCategories(INITIAL_CATEGORIES);
      setProducts(INITIAL_PRODUCTS);
      setTransactions(INITIAL_TRANSACTIONS);
      setTransactionDetails(INITIAL_TRANSACTION_DETAILS);
      
      triggerToast('Database lokal direset ke data demo awal!', 'success');
    }
  };

  // Inventory logic: Add new product
  const handleAddProduct = async (newProduct: Omit<Product, 'id'>) => {
    const id = 'prod-' + (products.length + 1) + '-' + Math.floor(Math.random() * 100);
    const productWithId: Product = { id, ...newProduct };
    
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productWithId)
      });
      if (!res.ok) throw new Error('API error');
      const updatedProds = await fetch('/api/products').then(r => r.json());
      setProducts(updatedProds);
      triggerToast(`Produk "${newProduct.name}" berhasil ditambahkan ke database Cloud SQL!`, 'success');
    } catch (e) {
      console.error('Failed to save product:', e);
      const updated = [...products, productWithId];
      setProducts(updated);
      localStorage.setItem('pos_products', JSON.stringify(updated));
      triggerToast(`Produk "${newProduct.name}" disimpan lokal (Offline Fallback)!`, 'warning');
    }
  };

  // Inventory logic: Edit existing product
  const handleEditProduct = async (updatedProduct: Product) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      });
      if (!res.ok) throw new Error('API error');
      const updatedProds = await fetch('/api/products').then(r => r.json());
      setProducts(updatedProds);
      triggerToast(`Informasi produk "${updatedProduct.name}" diperbarui di Cloud SQL!`, 'success');
    } catch (e) {
      console.error('Failed to update product:', e);
      const updated = products.map(p => p.id === updatedProduct.id ? updatedProduct : p);
      setProducts(updated);
      localStorage.setItem('pos_products', JSON.stringify(updated));
      triggerToast(`Informasi produk diperbarui lokal (Offline Fallback)!`, 'warning');
    }
  };

  // Inventory logic: Delete product
  const handleDeleteProduct = async (productId: string) => {
    const target = products.find(p => p.id === productId);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('API error');
      const updatedProds = await fetch('/api/products').then(r => r.json());
      setProducts(updatedProds);
      triggerToast(`Produk "${target?.name || ''}" berhasil dihapus dari Cloud SQL!`, 'warning');
    } catch (e) {
      console.error('Failed to delete product:', e);
      const updated = products.filter(p => p.id !== productId);
      setProducts(updated);
      localStorage.setItem('pos_products', JSON.stringify(updated));
      triggerToast(`Produk dihapus secara lokal (Offline Fallback)!`, 'warning');
    }
  };

  // Cashier logic: Complete transaction & subtract stock
  const handleCompleteTransaction = (
    cart: CartItem[],
    discountAmount: number,
    paymentMethod: 'CASH' | 'DEBIT' | 'QRIS',
    amountPaid: number
  ) => {
    if (!activeUser) return null;

    // 1. Calculate Subtotal and Grand Total
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const total = Math.max(subtotal - discountAmount, 0);
    const change = Math.max(amountPaid - total, 0);

    // 2. Generate Invoice Number
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
    const randSuffix = Math.floor(100 + Math.random() * 900);
    const invoiceNo = `INV-${dateStr}-${randSuffix}`;

    // 3. Create Transaction Object
    const transactionId = 'tr-' + (transactions.length + 1) + '-' + Math.floor(Math.random() * 100);
    const newTransaction: Transaction = {
      id: transactionId,
      invoiceNo,
      date: today.toISOString(),
      cashierId: activeUser.id,
      cashierName: activeUser.name,
      subtotal,
      discountAmount,
      total,
      paymentMethod,
      amountPaid,
      change
    };

    // 4. Create Transaction Details
    const newDetails: TransactionDetail[] = cart.map((item, index) => {
      const detailId = `trd-${transactionId}-${index}`;
      return {
        id: detailId,
        transactionId,
        productId: item.product.id,
        productName: item.product.name,
        price: item.product.price,
        costPrice: item.product.costPrice,
        quantity: item.quantity,
        discountPercent: item.discountPercent,
        totalPrice: (item.product.price * item.quantity) * (1 - item.discountPercent / 100)
      };
    });

    // Fire checkout on backend asynchronously in the background
    fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transaction: newTransaction, details: newDetails })
    })
    .then(async (res) => {
      if (!res.ok) throw new Error('API checkout error');

      // Sync active state from Cloud SQL database
      const [updatedProds, updatedTxs, updatedDetails] = await Promise.all([
        fetch('/api/products').then(r => r.json()),
        fetch('/api/transactions').then(r => r.json()),
        fetch('/api/transaction_details').then(r => r.json()),
      ]);

      setProducts(updatedProds);
      setTransactions(updatedTxs);
      setTransactionDetails(updatedDetails);

      triggerToast(`Transaksi ${invoiceNo} berhasil diproses di Cloud SQL!`, 'success');
    })
    .catch((e) => {
      console.error('Failed backend checkout transaction:', e);
      // Fallback offline stock update
      const updatedProducts = products.map(p => {
        const cartItem = cart.find(item => item.product.id === p.id);
        if (cartItem) {
          return {
            ...p,
            stock: Math.max(p.stock - cartItem.quantity, 0)
          };
        }
        return p;
      });

      const updatedTransactions = [newTransaction, ...transactions];
      const updatedDetails = [...newDetails, ...transactionDetails];

      setTransactions(updatedTransactions);
      setTransactionDetails(updatedDetails);
      setProducts(updatedProducts);

      localStorage.setItem('pos_transactions', JSON.stringify(updatedTransactions));
      localStorage.setItem('pos_transaction_details', JSON.stringify(updatedDetails));
      localStorage.setItem('pos_products', JSON.stringify(updatedProducts));

      triggerToast(`Transaksi ${invoiceNo} diproses lokal (Offline Fallback)`, 'warning');
    });

    return { invoiceNo, change, total, subtotal };
  };

  if (!activeUser) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col justify-between">
        {/* Dynamic Toast Alert Notification */}
        {toast && (
          <div className="fixed top-5 right-5 z-50 flex items-center p-4 rounded-xl shadow-lg border border-slate-100 bg-white animate-in slide-in-from-top-4 duration-300">
            <div className={`w-2.5 h-2.5 rounded-full mr-3 ${
              toast.type === 'success' ? 'bg-emerald-500' : toast.type === 'warning' ? 'bg-rose-500' : 'bg-blue-500'
            }`}></div>
            <span className="text-xs font-bold text-slate-700">{toast.message}</span>
          </div>
        )}

        <AuthPage 
          users={users} 
          onLoginSuccess={handleLoginSuccess} 
          onRegisterSuccess={handleRegisterSuccess} 
        />

        {/* Footer Area */}
        <footer className="bg-white border-t border-slate-100 py-4 shrink-0 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-2">
            <p>© 2026 Toko Elcha POS. Hak Cipta Dilindungi.</p>
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span className="font-semibold text-slate-500">Local DB Persistent</span>
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-400">System Analyst & Architect Blueprint</span>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col justify-between">
      {/* Dynamic Toast Alert Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center p-4 rounded-xl shadow-lg border border-slate-100 bg-white animate-in slide-in-from-top-4 duration-300">
          <div className={`w-2.5 h-2.5 rounded-full mr-3 ${
            toast.type === 'success' ? 'bg-emerald-500' : toast.type === 'warning' ? 'bg-rose-500' : 'bg-blue-500'
          }`}></div>
          <span className="text-xs font-bold text-slate-700">{toast.message}</span>
        </div>
      )}

      {/* Main Layout Header Navbar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Left Brand Area */}
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-sm shadow-emerald-200">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <span className="font-black text-slate-800 tracking-tight text-sm uppercase block leading-none">
                  TOKO ELCHA
                </span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 block">
                  Point of Sale System
                </span>
              </div>
            </div>

            {/* Right Controllers / Clock and User Switcher */}
            <div className="flex items-center space-x-4">
              {/* UTC Live clock */}
              <div className="hidden sm:flex items-center space-x-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-[10px] text-slate-500 font-mono font-bold">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{currentTime}</span>
              </div>

              {/* User management switcher */}
              {activeUser && (
                <div className="flex items-center space-x-2">
                  <div className="relative group">
                    <button
                      id="user-selector-trigger"
                      className="flex items-center space-x-2 bg-slate-50 hover:bg-slate-100/80 p-1.5 pr-3 rounded-xl border border-slate-100 transition-all text-xs cursor-pointer"
                    >
                      <img
                        src={activeUser.avatar}
                        alt={activeUser.name}
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded-lg object-cover"
                      />
                      <div className="text-left leading-none font-sans">
                        <span className="font-bold text-slate-700 block text-[11px]">{activeUser.name}</span>
                        <span className="text-[9px] font-semibold tracking-wider text-emerald-600 block mt-0.5">{activeUser.role}</span>
                      </div>
                      <ChevronDown className="w-3 h-3 text-slate-400" />
                    </button>

                    {/* Dropdown users & Logout */}
                    <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl border border-slate-100 shadow-xl py-1.5 hidden group-hover:block z-50">
                      <div className="px-3 py-1 text-[9px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-slate-50 mb-1">
                        Informasi Akun
                      </div>
                      <div className="px-3 py-2 flex items-center space-x-2 bg-slate-50/50 mb-2">
                        <img
                          src={activeUser.avatar}
                          alt={activeUser.name}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-lg object-cover"
                        />
                        <div className="leading-tight">
                          <p className="font-bold text-slate-700 text-[11px]">{activeUser.name}</p>
                          <p className="text-[8px] text-emerald-600 font-bold">{activeUser.role}</p>
                        </div>
                      </div>

                      <div className="px-3 py-1 text-[9px] font-extrabold uppercase tracking-widest text-slate-400 border-b border-slate-50 mb-1">
                        Cepat Ganti Profil (Demo)
                      </div>
                      {users.map(u => (
                        <button
                          key={u.id}
                          id={`switch-user-${u.id}`}
                          onClick={() => handleUserSwitch(u.id)}
                          className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-50 flex items-center space-x-2 transition-colors cursor-pointer ${
                            activeUser.id === u.id ? 'bg-emerald-50 text-emerald-700 font-semibold' : 'text-slate-600'
                          }`}
                        >
                          <img
                            src={u.avatar}
                            alt={u.name}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded object-cover shrink-0"
                          />
                          <div className="leading-tight">
                            <p className="font-bold text-[10px]">{u.name}</p>
                            <p className="text-[8px] text-slate-400">{u.role}</p>
                          </div>
                        </button>
                      ))}

                      <div className="border-t border-slate-100 mt-1.5 pt-1.5 px-1.5">
                        <button
                          id="logout-dropdown-btn"
                          onClick={handleLogout}
                          className="w-full text-left px-2 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center space-x-2 font-bold cursor-pointer transition-colors"
                        >
                          <LogOut className="w-4 h-4 shrink-0 text-rose-500" />
                          <span>Keluar Sistem (Logout)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Reset simulator Button */}
              <button
                id="reset-db-btn"
                onClick={handleResetDatabase}
                title="Reset Database"
                className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-lg text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main body content section with Tab layout */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {/* Navigation Tabs bar - Only visible to ADMIN */}
        {activeUser?.role === 'ADMIN' && (
          <div className="flex space-x-2 mb-6 border-b border-slate-200/60 pb-3">
            <button
              id="tab-cashier-btn"
              onClick={() => setActiveTab('CASHIER')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'CASHIER'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Transaksi Kasir</span>
            </button>

            <button
              id="tab-reports-btn"
              onClick={() => setActiveTab('REPORTS')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'REPORTS'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Dashboard & Analitik</span>
            </button>

            <button
              id="tab-inventory-btn"
              onClick={() => setActiveTab('INVENTORY')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'INVENTORY'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Inventaris & Produk</span>
            </button>

            <button
              id="tab-docs-btn"
              onClick={() => setActiveTab('DOCS')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'DOCS'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Blueprint & Dokumen</span>
            </button>
          </div>
        )}

        {/* Tab contents router */}
        <div className="min-h-[400px]">
          {activeTab === 'CASHIER' && activeUser && (
            <CashierTab
              products={products}
              categories={categories}
              activeUser={activeUser}
              onCompleteTransaction={handleCompleteTransaction}
            />
          )}

          {activeTab === 'REPORTS' && (
            activeUser?.role === 'ADMIN' ? (
              <ReportTab
                transactions={transactions}
                transactionDetails={transactionDetails}
                products={products}
                categories={categories}
              />
            ) : (
              /* Lock screen for Kasir role */
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 max-w-lg mx-auto text-center space-y-4 my-8">
                <div className="p-4 bg-rose-50 text-rose-600 rounded-full w-fit mx-auto">
                  <Lock className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-slate-800 text-base">Hak Akses Terbatas</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Mohon maaf, halaman <strong>Dashboard Laporan & Analisis Finansial</strong> hanya dapat dibuka oleh pengguna dengan tingkatan akun <strong>ADMIN</strong>.
                </p>
                <div className="pt-2">
                  <button
                    id="escalate-admin-btn"
                    onClick={() => handleUserSwitch('usr-1')} // Switch to Ahmad (Admin)
                    className="px-5 py-2 bg-slate-950 text-white rounded-xl text-xs font-bold shadow-sm hover:bg-slate-800 transition-all cursor-pointer inline-flex items-center space-x-2"
                  >
                    <Users className="w-4 h-4" />
                    <span>Masuk sebagai Admin Ahmad Fauzi</span>
                  </button>
                </div>
              </div>
            )
          )}

          {activeTab === 'INVENTORY' && (
            activeUser?.role === 'ADMIN' ? (
              <InventoryTab
                products={products}
                categories={categories}
                onAddProduct={handleAddProduct}
                onEditProduct={handleEditProduct}
                onDeleteProduct={handleDeleteProduct}
              />
            ) : (
              /* Lock screen for Kasir role */
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 max-w-lg mx-auto text-center space-y-4 my-8">
                <div className="p-4 bg-rose-50 text-rose-600 rounded-full w-fit mx-auto">
                  <Lock className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-slate-800 text-base">Hak Akses Terbatas</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Modifikasi data master barang, penambahan stok, serta harga beli (HPP) memerlukan kewenangan operasional <strong>ADMIN</strong>.
                </p>
                <div className="pt-2">
                  <button
                    id="escalate-admin-btn-2"
                    onClick={() => handleUserSwitch('usr-1')} // Switch to Ahmad (Admin)
                    className="px-5 py-2 bg-slate-950 text-white rounded-xl text-xs font-bold shadow-sm hover:bg-slate-800 transition-all cursor-pointer inline-flex items-center space-x-2"
                  >
                    <Users className="w-4 h-4" />
                    <span>Masuk sebagai Admin Ahmad Fauzi</span>
                  </button>
                </div>
              </div>
            )
          )}

          {activeTab === 'DOCS' && <DocsTab />}
        </div>
      </main>

      {/* Footer Area */}
      <footer className="bg-white border-t border-slate-100 py-4 shrink-0 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© 2026 Toko Elcha POS. Hak Cipta Dilindungi.</p>
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="font-semibold text-slate-500">Local DB Persistent</span>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-400">System Analyst & Architect Blueprint</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
