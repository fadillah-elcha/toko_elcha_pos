/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Product, Category, CartItem, User } from '../types';
import { Search, ShoppingCart, Percent, AlertTriangle, Plus, Minus, Trash2, CheckCircle2, RotateCcw, Landmark, QrCode, Coins, ArrowRight, Printer, X } from 'lucide-react';

interface CashierTabProps {
  products: Product[];
  categories: Category[];
  activeUser: User;
  onCompleteTransaction: (cart: CartItem[], discountAmount: number, paymentMethod: 'CASH' | 'DEBIT' | 'QRIS', amountPaid: number) => { invoiceNo: string; change: number; total: number; subtotal: number } | null;
}

export default function CashierTab({
  products,
  categories,
  activeUser,
  onCompleteTransaction
}: CashierTabProps) {
  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountPercent, setDiscountPercent] = useState<number>(0); // Global discount in percent

  // Checkout Payment Modal State
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'DEBIT' | 'QRIS'>('CASH');
  const [amountPaid, setAmountPaid] = useState<number>(0);

  // Success Receipt State
  const [completedReceipt, setCompletedReceipt] = useState<{
    invoiceNo: string;
    subtotal: number;
    discountAmount: number;
    total: number;
    amountPaid: number;
    change: number;
    paymentMethod: 'CASH' | 'DEBIT' | 'QRIS';
    items: CartItem[];
    date: string;
  } | null>(null);

  // Reset checkout inputs
  const resetCheckout = () => {
    setIsCheckoutOpen(false);
    setPaymentMethod('CASH');
    setAmountPaid(0);
  };

  // Format money helper
  const formatRupiah = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || p.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate Subtotal of Cart
  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  }, [cart]);

  // Calculate Global Discount Amount
  const discountAmount = useMemo(() => {
    return (cartSubtotal * discountPercent) / 100;
  }, [cartSubtotal, discountPercent]);

  // Calculate Grand Total
  const cartGrandTotal = useMemo(() => {
    return Math.max(cartSubtotal - discountAmount, 0);
  }, [cartSubtotal, discountAmount]);

  // Handle Add to Cart
  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert('Stok habis!');
      return;
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.product.id === product.id);

      if (existingIndex > -1) {
        const item = prevCart[existingIndex];
        if (item.quantity >= product.stock) {
          alert(`Stok tidak mencukupi! Hanya tersisa ${product.stock} unit.`);
          return prevCart;
        }
        const updatedCart = [...prevCart];
        updatedCart[existingIndex] = {
          ...item,
          quantity: item.quantity + 1
        };
        return updatedCart;
      } else {
        return [...prevCart, { product, quantity: 1, discountPercent: 0 }];
      }
    });
  };

  // Adjust Cart Quantity
  const handleAdjustQuantity = (productId: string, amount: number) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.product.id === productId);
      if (existingIndex === -1) return prevCart;

      const item = prevCart[existingIndex];
      const newQty = item.quantity + amount;

      if (newQty <= 0) {
        // Remove item
        return prevCart.filter((i) => i.product.id !== productId);
      }

      if (newQty > item.product.stock) {
        alert(`Stok tidak mencukupi! Hanya tersisa ${item.product.stock} unit.`);
        return prevCart;
      }

      const updatedCart = [...prevCart];
      updatedCart[existingIndex] = {
        ...item,
        quantity: newQty
      };
      return updatedCart;
    });
  };

  // Remove from Cart
  const handleRemoveFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  // Clear Cart
  const handleClearCart = () => {
    if (cart.length === 0) return;
    if (confirm('Yakin ingin mengosongkan keranjang belanja?')) {
      setCart([]);
      setDiscountPercent(0);
    }
  };

  // Cash Suggestions when method is CASH
  const cashSuggestions = useMemo(() => {
    if (cartGrandTotal === 0) return [];
    const total = cartGrandTotal;
    const roundedUp10 = Math.ceil(total / 10000) * 10000;
    const roundedUp20 = Math.ceil(total / 20000) * 20000;
    const roundedUp50 = Math.ceil(total / 50000) * 50000;
    const roundedUp100 = Math.ceil(total / 100000) * 100000;

    const suggestions = [total]; // Pas
    if (roundedUp10 > total) suggestions.push(roundedUp10);
    if (roundedUp20 > total && roundedUp20 !== roundedUp10) suggestions.push(roundedUp20);
    if (roundedUp50 > total && roundedUp50 !== roundedUp20) suggestions.push(roundedUp50);
    if (roundedUp100 > total && roundedUp100 !== roundedUp50) suggestions.push(roundedUp100);

    return Array.from(new Set(suggestions)).slice(0, 4); // return max 4 unique
  }, [cartGrandTotal]);

  // Open Checkout Modal
  const handleOpenCheckout = () => {
    if (cart.length === 0) {
      alert('Keranjang belanja masih kosong!');
      return;
    }
    setAmountPaid(cartGrandTotal); // Default to exact amount
    setPaymentMethod('CASH');
    setIsCheckoutOpen(true);
  };

  // Handle Payment Submit
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentMethod === 'CASH' && amountPaid < cartGrandTotal) {
      alert('Uang pembayaran kurang!');
      return;
    }

    const paidVal = paymentMethod === 'CASH' ? amountPaid : cartGrandTotal;

    const result = onCompleteTransaction(cart, discountAmount, paymentMethod, paidVal);
    
    if (result) {
      // Save info for success receipt preview
      setCompletedReceipt({
        invoiceNo: result.invoiceNo,
        subtotal: result.subtotal,
        discountAmount: discountAmount,
        total: result.total,
        amountPaid: paidVal,
        change: result.change,
        paymentMethod: paymentMethod,
        items: [...cart],
        date: new Date().toISOString()
      });

      // Clear state
      setCart([]);
      setDiscountPercent(0);
      resetCheckout();
    }
  };

  // Print function (Simulates layout print in system popup / modal overlay)
  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div id="cashier-tab-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full pb-12 items-start">
      {/* Sisi Kiri (65%) - Catalog & Filter */}
      <div className="lg:col-span-8 space-y-6">
        {/* Search & Category Filter Section */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="cashier-search-input"
                type="text"
                placeholder="Cari produk dengan nama atau SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            {/* Active Cashier Badge */}
            <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 text-xs text-slate-500 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-medium">Kasir: {activeUser.name}</span>
            </div>
          </div>

          {/* Quick Categories Filter Row */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1.5 scrollbar-thin">
            <button
              id="cat-all-btn"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === 'ALL'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
              }`}
            >
              Semua Kategori
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                id={`cat-btn-${c.id}`}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === c.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((p) => {
              const isOutOfStock = p.stock <= 0;
              const isLowStock = p.stock <= p.minStock && p.stock > 0;
              const cartItem = cart.find((item) => item.product.id === p.id);
              const qtyInCart = cartItem ? cartItem.quantity : 0;

              return (
                <div
                  key={p.id}
                  id={`prod-card-${p.id}`}
                  onClick={() => !isOutOfStock && handleAddToCart(p)}
                  className={`bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between group transition-all duration-300 relative ${
                    isOutOfStock
                      ? 'opacity-60 cursor-not-allowed'
                      : 'hover:shadow-md hover:border-emerald-200 cursor-pointer active:scale-[0.98]'
                  }`}
                >
                  {/* Cart count indicator */}
                  {qtyInCart > 0 && (
                    <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow z-10">
                      {qtyInCart}
                    </div>
                  )}

                  {/* Product Image */}
                  <div className="h-32 w-full bg-slate-50 relative overflow-hidden border-b border-slate-50">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">
                        No image
                      </div>
                    )}

                    {/* Stock Alert overlay labels */}
                    {isOutOfStock ? (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="bg-rose-600 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                          Stok Habis
                        </span>
                      </div>
                    ) : isLowStock ? (
                      <div className="absolute bottom-2 left-2">
                        <span className="bg-amber-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center space-x-0.5">
                          <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                          <span>Stok Kritis: {p.stock}</span>
                        </span>
                      </div>
                    ) : (
                      <div className="absolute bottom-2 left-2">
                        <span className="bg-slate-900/60 text-white text-[8px] font-medium px-1.5 py-0.5 rounded">
                          Stok: {p.stock}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Info Details */}
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-mono font-bold text-slate-400 block tracking-tight uppercase">
                        {p.sku}
                      </span>
                      <h4 className="font-bold text-slate-800 text-xs leading-tight line-clamp-2 mt-0.5">
                        {p.name}
                      </h4>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                      <span className="font-black text-slate-900 text-xs">
                        {formatRupiah(p.price)}
                      </span>
                      {!isOutOfStock && (
                        <div className="p-1 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-all">
                          <Plus className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-16 text-center text-slate-400 text-xs">
              Tidak ada produk yang sesuai dengan pencarian / kategori.
            </div>
          )}
        </div>
      </div>

      {/* Sisi Kanan (35%) - Cart Shopping List */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col h-[calc(100vh-12rem)] min-h-[500px]">
        {/* Cart Header */}
        <div className="p-4 border-b border-slate-50 flex items-center justify-between shrink-0 bg-slate-50/50 rounded-t-2xl">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="w-4 h-4 text-emerald-600" />
            <span className="font-bold text-slate-800 text-xs">Keranjang Belanja</span>
            <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded-full">
              {cart.reduce((acc, i) => acc + i.quantity, 0)} Item
            </span>
          </div>
          <button
            id="clear-cart-btn"
            onClick={handleClearCart}
            title="Kosongkan Keranjang"
            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
          {cart.length > 0 ? (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100"
              >
                {/* Product Name / Price */}
                <div className="flex-1 min-w-0 pr-2">
                  <h5 className="font-bold text-slate-800 text-xs truncate leading-tight">
                    {item.product.name}
                  </h5>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {formatRupiah(item.product.price)} / pcs
                  </span>
                </div>

                {/* Counter control & Delete */}
                <div className="flex items-center space-x-2 shrink-0">
                  <div className="flex items-center bg-white border border-slate-100 rounded-lg p-0.5">
                    <button
                      id={`dec-qty-btn-${item.product.id}`}
                      onClick={() => handleAdjustQuantity(item.product.id, -1)}
                      className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer"
                    >
                      <Minus className="w-2.5 h-2.5" />
                    </button>
                    <span className="px-2 text-xs font-mono font-bold text-slate-800 min-w-[20px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      id={`inc-qty-btn-${item.product.id}`}
                      onClick={() => handleAdjustQuantity(item.product.id, 1)}
                      className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                  </div>

                  <button
                    id={`remove-item-btn-${item.product.id}`}
                    onClick={() => handleRemoveFromCart(item.product.id)}
                    className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-20 text-slate-400 space-y-2">
              <div className="p-3 bg-slate-50 text-slate-300 rounded-full">
                <ShoppingCart className="w-8 h-8" />
              </div>
              <p className="font-semibold text-xs text-slate-500">Keranjang Masih Kosong</p>
              <p className="text-[10px] text-slate-400 max-w-[180px]">Silakan klik produk di sebelah kiri untuk ditambahkan.</p>
            </div>
          )}
        </div>

        {/* Cart Calculation Footers */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-3 shrink-0 rounded-b-2xl">
          {/* Subtotal */}
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Subtotal</span>
            <span className="text-slate-800 font-bold">{formatRupiah(cartSubtotal)}</span>
          </div>

          {/* Discount Trigger Input */}
          <div className="flex items-center justify-between border-t border-b border-slate-50 py-2">
            <span className="text-xs text-slate-500 font-medium flex items-center space-x-1">
              <Percent className="w-3.5 h-3.5 text-pink-500" />
              <span>Diskon Belanja</span>
            </span>
            <div className="flex items-center space-x-1 bg-white border border-slate-100 rounded-lg px-2 py-0.5">
              <input
                id="discount-input"
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={discountPercent || ''}
                onChange={(e) => {
                  const val = Math.min(Math.max(Number(e.target.value), 0), 100);
                  setDiscountPercent(val);
                }}
                className="w-10 text-right outline-none text-xs font-mono font-bold text-slate-800 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-xs font-bold text-slate-400">%</span>
            </div>
          </div>

          {/* Grand Total */}
          <div className="flex justify-between items-center pt-1">
            <span className="text-slate-800 font-bold text-xs">Grand Total</span>
            <span className="text-emerald-700 font-black text-lg font-mono">
              {formatRupiah(cartGrandTotal)}
            </span>
          </div>

          {/* Action Trigger Checkout Button */}
          <button
            id="open-checkout-modal-btn"
            onClick={handleOpenCheckout}
            disabled={cart.length === 0}
            className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-sm flex items-center justify-center space-x-2 cursor-pointer transition-all ${
              cart.length === 0
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.98]'
            }`}
          >
            <span>Lanjutkan Pembayaran</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Checkout Dialog Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Title */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">Menyelesaikan Pembayaran</h3>
              <button
                id="close-checkout-modal-btn"
                onClick={resetCheckout}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handlePaymentSubmit} className="p-6 space-y-4 text-xs">
              {/* Grand Total Show */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
                <span className="font-medium text-slate-500">Wajib Bayar:</span>
                <span className="font-black text-xl font-mono text-slate-800">{formatRupiah(cartGrandTotal)}</span>
              </div>

              {/* Payment Method Switcher */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">Metode Pembayaran</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    id="pay-cash-btn"
                    type="button"
                    onClick={() => {
                      setPaymentMethod('CASH');
                      setAmountPaid(cartGrandTotal);
                    }}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all ${
                      paymentMethod === 'CASH'
                        ? 'border-emerald-500 bg-emerald-50/50 text-emerald-700'
                        : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <Coins className="w-5 h-5" />
                    <span className="font-bold text-[10px]">CASH</span>
                  </button>
                  <button
                    id="pay-debit-btn"
                    type="button"
                    onClick={() => {
                      setPaymentMethod('DEBIT');
                      setAmountPaid(cartGrandTotal);
                    }}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all ${
                      paymentMethod === 'DEBIT'
                        ? 'border-blue-500 bg-blue-50/50 text-blue-700'
                        : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <Landmark className="w-5 h-5" />
                    <span className="font-bold text-[10px]">DEBIT</span>
                  </button>
                  <button
                    id="pay-qris-btn"
                    type="button"
                    onClick={() => {
                      setPaymentMethod('QRIS');
                      setAmountPaid(cartGrandTotal);
                    }}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all ${
                      paymentMethod === 'QRIS'
                        ? 'border-indigo-500 bg-indigo-50/50 text-indigo-700'
                        : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <QrCode className="w-5 h-5" />
                    <span className="font-bold text-[10px]">QRIS QR</span>
                  </button>
                </div>
              </div>

              {/* Cash Input fields (Shown only if CASH is selected) */}
              {paymentMethod === 'CASH' ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Uang Diterima (Cash)</label>
                    <input
                      id="cash-amount-input"
                      type="number"
                      required
                      min={cartGrandTotal}
                      placeholder="0"
                      value={amountPaid || ''}
                      onChange={(e) => setAmountPaid(Number(e.target.value))}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 font-mono font-bold text-lg text-slate-800"
                    />
                  </div>

                  {/* Cash Suggestion chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cashSuggestions.map((val) => (
                      <button
                        key={val}
                        id={`cash-suggest-${val}`}
                        type="button"
                        onClick={() => setAmountPaid(val)}
                        className={`px-3 py-1 bg-slate-50 border border-slate-100 hover:bg-slate-100 text-[10px] font-bold text-slate-600 rounded-full cursor-pointer transition-all ${
                          amountPaid === val ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : ''
                        }`}
                      >
                        {val === cartGrandTotal ? 'Uang Pas' : formatRupiah(val)}
                      </button>
                    ))}
                  </div>

                  {/* Change/Kembalian Calculation */}
                  <div className="bg-amber-50/50 p-3.5 rounded-xl border border-amber-100 flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-600">Uang Kembalian:</span>
                    <span className="font-black text-lg text-amber-800 font-mono">
                      {formatRupiah(Math.max(amountPaid - cartGrandTotal, 0))}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-indigo-50/50 text-indigo-800 border border-indigo-100 rounded-xl flex items-center space-x-2">
                  <QrCode className="w-5 h-5 shrink-0" />
                  <p className="text-[10px] leading-relaxed">
                    Sistem akan mencatat pelunasan otomatis via integrasi {paymentMethod} EDC terminal / QRIS kode statis.
                  </p>
                </div>
              )}

              {/* Submit Payment Button */}
              <div className="pt-4 border-t border-slate-50 flex space-x-2">
                <button
                  id="checkout-cancel-btn"
                  type="button"
                  onClick={resetCheckout}
                  className="w-1/3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg font-bold transition-all cursor-pointer text-center"
                >
                  Batal
                </button>
                <button
                  id="checkout-submit-btn"
                  type="submit"
                  className="w-2/3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold transition-all shadow-sm cursor-pointer text-center flex items-center justify-center space-x-1"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Proses Checkout</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Success Receipt Print Preview Modal Overlay */}
      {completedReceipt && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-sm w-full overflow-hidden animate-in fade-in duration-200">
            {/* Header Success info banner */}
            <div className="bg-emerald-600 text-white p-5 text-center space-y-1">
              <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-100" />
              <h3 className="font-bold text-sm">Transaksi Berhasil!</h3>
              <p className="text-[10px] text-emerald-100">Simpan atau cetak struk belanja pelanggan</p>
            </div>

            {/* Receipt Content Layout Area */}
            <div id="print-area" className="p-6 space-y-4 text-[10px] font-mono text-slate-800 border-b border-dashed border-slate-200 max-h-[350px] overflow-y-auto">
              {/* Receipt Header logo */}
              <div className="text-center space-y-1 pb-3 border-b border-dashed border-slate-100">
                <h4 className="font-black text-xs uppercase tracking-wider text-slate-900">CAFE MINIMALIS POS</h4>
                <p className="text-[9px] text-slate-400">Jl. Jenderal Sudirman No. 45, Jakarta</p>
                <p className="text-[9px] text-slate-400">Telp: (021) 555-0123</p>
              </div>

              {/* Receipt Metadata */}
              <div className="space-y-1 text-slate-500 pb-3 border-b border-dashed border-slate-100">
                <div className="flex justify-between">
                  <span>No. Struk</span>
                  <span className="font-bold text-slate-700">{completedReceipt.invoiceNo}</span>
                </div>
                <div className="flex justify-between">
                  <span>Waktu</span>
                  <span>{new Date(completedReceipt.date).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kasir</span>
                  <span>{activeUser.name}</span>
                </div>
              </div>

              {/* Itemized row lists */}
              <div className="space-y-2 pb-3 border-b border-dashed border-slate-100">
                {completedReceipt.items.map((item, index) => (
                  <div key={index} className="space-y-0.5">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{item.product.name}</span>
                      <span>{formatRupiah(item.product.price * item.quantity)}</span>
                    </div>
                    <div className="text-slate-400 text-[9px] flex justify-between">
                      <span>{item.quantity} x {formatRupiah(item.product.price)}</span>
                      {item.discountPercent > 0 && (
                        <span>Disc. -{item.discountPercent}%</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Receipt Calculations summary */}
              <div className="space-y-1.5 pt-1 text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatRupiah(completedReceipt.subtotal)}</span>
                </div>
                <div className="flex justify-between text-pink-600">
                  <span>Pot. Diskon Belanja</span>
                  <span>-{formatRupiah(completedReceipt.discountAmount)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 border-t border-dashed border-slate-100 pt-1.5 text-xs">
                  <span>TOTAL BELANJA</span>
                  <span>{formatRupiah(completedReceipt.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Metode Bayar</span>
                  <span className="font-bold">{completedReceipt.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bayar</span>
                  <span>{formatRupiah(completedReceipt.amountPaid)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kembalian</span>
                  <span>{formatRupiah(completedReceipt.change)}</span>
                </div>
              </div>

              <div className="text-center text-slate-400 text-[9px] pt-4 leading-relaxed">
                <p>Terima kasih atas kunjungan Anda!</p>
                <p>Barang yang sudah dibeli tidak dapat ditukar.</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="p-4 bg-slate-50 flex items-center justify-between gap-3">
              <button
                id="receipt-print-btn"
                onClick={handlePrintReceipt}
                className="w-1/2 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Struk</span>
              </button>
              <button
                id="receipt-close-btn"
                onClick={() => setCompletedReceipt(null)}
                className="w-1/2 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all text-center cursor-pointer"
              >
                Transaksi Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
