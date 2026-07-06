/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Product, Category } from '../types';
import { Plus, Edit, Trash2, Search, AlertTriangle, Filter, RotateCcw, Image, Tag, Barcode, Check, X, AlertOctagon, Upload } from 'lucide-react';

interface InventoryTabProps {
  products: Product[];
  categories: Category[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export default function InventoryTab({
  products,
  categories,
  onAddProduct,
  onEditProduct,
  onDeleteProduct
}: InventoryTabProps) {
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [filterStockStatus, setFilterStockStatus] = useState<'ALL' | 'CRITICAL' | 'NORMAL'>('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [modalError, setModalError] = useState('');

  // Form State
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formPrice, setFormPrice] = useState(0);
  const [formCostPrice, setFormCostPrice] = useState(0);
  const [formStock, setFormStock] = useState(0);
  const [formMinStock, setFormMinStock] = useState(5);
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formImage, setFormImage] = useState('');

  // Drag-and-drop image upload state and ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  // Handle drag events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Triggers the input file element when clicked
  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Handle dropped file
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  // Handle selected file via input click
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processFile(file);
    }
  };

  // Convert image file to Base64 string
  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Tolong unggah berkas bertipe gambar saja!');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran gambar terlalu besar! Maksimal adalah 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setFormImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Search and filter logic
  const filteredProducts = products.filter((p) => {
    // Search filter
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());

    // Category filter
    const matchesCategory = selectedCategory === 'ALL' || p.categoryId === selectedCategory;

    // Stock level filter
    const isCritical = p.stock <= p.minStock;
    const matchesStock =
      filterStockStatus === 'ALL' ||
      (filterStockStatus === 'CRITICAL' && isCritical) ||
      (filterStockStatus === 'NORMAL' && !isCritical);

    return matchesSearch && matchesCategory && matchesStock;
  });

  // Open modal for Adding new product
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    // Auto-generate some randomized elegant SKU
    setFormSku('KP-' + Math.floor(100 + Math.random() * 900));
    setFormPrice(15000);
    setFormCostPrice(5000);
    setFormStock(20);
    setFormMinStock(5);
    setFormCategoryId(categories[0]?.id || '');
    setFormImage('https://images.unsplash.com/photo-1517256064527-09c53b2d0ec6?auto=format&fit=crop&w=300&q=80');
    setModalError('');
    setIsModalOpen(true);
  };

  // Open modal for Editing existing product
  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormSku(p.sku);
    setFormPrice(p.price);
    setFormCostPrice(p.costPrice);
    setFormStock(p.stock);
    setFormMinStock(p.minStock);
    setFormCategoryId(p.categoryId);
    setFormImage(p.image || '');
    setModalError('');
    setIsModalOpen(true);
  };

  // Handle Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');

    // --- FORM FIELD VALIDATIONS ---
    if (!formName.trim() || !formSku.trim() || !formCategoryId) {
      setModalError('Tolong isi semua bidang yang wajib!');
      return;
    }

    // Validation: Stok barang tidak boleh bernilai minus
    if (formStock < 0) {
      setModalError('Stok barang tidak boleh bernilai minus (kurang dari nol).');
      return;
    }

    // Validation: Harga Jual wajib berupa angka positif
    if (formPrice <= 0) {
      setModalError('Harga Jual wajib berupa angka positif (lebih dari nol).');
      return;
    }

    // Validation: Harga beli / modal wajib positif
    if (formCostPrice < 0) {
      setModalError('Harga Modal (HPP) tidak boleh bernilai negatif.');
      return;
    }

    if (formCostPrice >= formPrice) {
      setModalError('Harga Jual harus lebih tinggi daripada Harga Modal (HPP) agar mendapatkan laba keuntungan.');
      return;
    }

    if (editingProduct) {
      onEditProduct({
        ...editingProduct,
        name: formName.trim(),
        sku: formSku.trim(),
        price: Number(formPrice),
        costPrice: Number(formCostPrice),
        stock: Number(formStock),
        minStock: Number(formMinStock),
        categoryId: formCategoryId,
        image: formImage || undefined
      });
    } else {
      onAddProduct({
        name: formName.trim(),
        sku: formSku.trim(),
        price: Number(formPrice),
        costPrice: Number(formCostPrice),
        stock: Number(formStock),
        minStock: Number(formMinStock),
        categoryId: formCategoryId,
        image: formImage || undefined
      });
    }

    setIsModalOpen(false);
  };

  const formatRupiah = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  // Low stock warning total
  const criticalStockCount = products.filter(p => p.stock <= p.minStock).length;

  return (
    <div id="inventory-tab-container" className="space-y-6 pb-12">
      {/* Overview stats header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-800">Manajemen Inventaris & Produk</h1>
          <p className="text-xs text-slate-400">Atur ketersediaan barang dagang, harga beli (HPP), harga jual, dan kelola stok kritis.</p>
        </div>
        <div className="flex items-center space-x-3 w-full md:w-auto">
          {criticalStockCount > 0 && (
            <button
              id="critical-stock-alert-btn"
              onClick={() => {
                setFilterStockStatus('CRITICAL');
                setSelectedCategory('ALL');
                setSearchTerm('');
              }}
              title="Klik untuk melihat semua item dengan stok kritis/menipis"
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-100 animate-pulse cursor-pointer shadow-sm hover:shadow transition-all"
            >
              <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{criticalStockCount} Item Stok Menipis</span>
            </button>
          )}
          <button
            id="add-product-btn"
            onClick={handleOpenAddModal}
            className="flex items-center justify-center space-x-1 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-sm hover:bg-emerald-700 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk</span>
          </button>
        </div>
      </div>

      {/* Search, filters & controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search Input */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="inventory-search-input"
              type="text"
              placeholder="Cari nama produk, SKU / Barcode..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-10 pr-4 py-2 border border-slate-100 rounded-xl outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-slate-50"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              id="category-filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 border border-slate-100 rounded-xl outline-none focus:border-emerald-500 bg-slate-50 appearance-none font-medium text-slate-600"
            >
              <option value="ALL">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Level Filter */}
          <div className="relative">
            <AlertTriangle className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              id="stock-status-filter-select"
              value={filterStockStatus}
              onChange={(e) => setFilterStockStatus(e.target.value as any)}
              className="w-full text-xs pl-9 pr-3 py-2 border border-slate-100 rounded-xl outline-none focus:border-emerald-500 bg-slate-50 appearance-none font-medium text-slate-600"
            >
              <option value="ALL">Semua Status Stok</option>
              <option value="CRITICAL">Stok Kritis / Menipis</option>
              <option value="NORMAL">Stok Aman</option>
            </select>
          </div>
        </div>

        {/* Active Filters Visual Badges */}
        {(searchTerm || selectedCategory !== 'ALL' || filterStockStatus !== 'ALL') && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Filter Aktif:</span>
            {searchTerm && (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-[10px] font-bold">
                <span>Pencarian: "{searchTerm}"</span>
                <button type="button" onClick={() => setSearchTerm('')} className="hover:text-rose-600 font-bold ml-1.5 cursor-pointer">×</button>
              </span>
            )}
            {selectedCategory !== 'ALL' && (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg text-[10px] font-bold">
                <span>Kategori: {categories.find(c => c.id === selectedCategory)?.name || selectedCategory}</span>
                <button type="button" onClick={() => setSelectedCategory('ALL')} className="hover:text-rose-600 font-bold ml-1.5 cursor-pointer">×</button>
              </span>
            )}
            {filterStockStatus !== 'ALL' && (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-100 rounded-lg text-[10px] font-bold">
                <span>Stok: {filterStockStatus === 'CRITICAL' ? 'Kritis / Menipis' : 'Aman'}</span>
                <button type="button" onClick={() => setFilterStockStatus('ALL')} className="hover:text-rose-600 font-bold ml-1.5 cursor-pointer">×</button>
              </span>
            )}
            <button
              id="reset-all-filters-btn"
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('ALL');
                setFilterStockStatus('ALL');
              }}
              className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 ml-auto inline-flex items-center space-x-1 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Bersihkan Semua Filter</span>
            </button>
          </div>
        )}
      </div>

      {/* Main product table inventory list */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-semibold bg-slate-50/50">
                <th className="p-3 w-16 text-center">Gambar</th>
                <th className="p-3">Nama Produk / SKU</th>
                <th className="p-3">Kategori</th>
                <th className="p-3 text-right">Harga Modal (HPP)</th>
                <th className="p-3 text-right">Harga Jual</th>
                <th className="p-3 text-center">Sisa Stok</th>
                <th className="p-3 text-center">Batas Min.</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center w-24">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-slate-600">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p) => {
                  const isLowStock = p.stock <= p.minStock;
                  const cat = categories.find((c) => c.id === p.categoryId);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Image Thumbnail */}
                      <td className="p-3 text-center">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-100 mx-auto">
                          {p.image ? (
                            <img
                              src={p.image}
                              alt={p.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                              <Image className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Name and SKU */}
                      <td className="p-3">
                        <div className="font-semibold text-slate-800 text-sm">{p.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono flex items-center space-x-1 mt-0.5">
                          <Barcode className="w-3 h-3 text-slate-300" />
                          <span>{p.sku}</span>
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="p-3">
                        <span className="bg-slate-100 text-slate-600 text-[10px] font-semibold px-2.5 py-1 rounded-full border border-slate-200">
                          {cat?.name || 'Kategori Lain'}
                        </span>
                      </td>

                      {/* Cost Price */}
                      <td className="p-3 text-right font-medium text-slate-500">
                        {formatRupiah(p.costPrice)}
                      </td>

                      {/* Retail Price */}
                      <td className="p-3 text-right font-bold text-slate-800">
                        {formatRupiah(p.price)}
                      </td>

                      {/* Current Stock */}
                      <td className="p-3 text-center">
                        <span className={`font-mono font-bold text-sm ${isLowStock ? 'text-rose-600' : 'text-slate-700'}`}>
                          {p.stock}
                        </span>
                      </td>

                      {/* Min stock limit */}
                      <td className="p-3 text-center text-slate-400 font-mono">
                        {p.minStock}
                      </td>

                      {/* Status Indicator */}
                      <td className="p-3 text-center">
                        {isLowStock ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Stok Kritis</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                            <Check className="w-3 h-3" />
                            <span>Aman</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            id={`edit-prod-btn-${p.id}`}
                            onClick={() => handleOpenEditModal(p)}
                            title="Edit Produk"
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-emerald-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            id={`delete-prod-btn-${p.id}`}
                            onClick={() => {
                              if (confirm(`Yakin ingin menghapus produk "${p.name}"?`)) {
                                onDeleteProduct(p.id);
                              }
                            }}
                            title="Hapus Produk"
                            className="p-1.5 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-slate-400 text-xs">
                    <p className="font-semibold text-slate-500">Tidak ada produk yang cocok</p>
                    <p className="text-[10px] text-slate-400 mt-1">Coba sesuaikan kata kunci pencarian atau filter Anda.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dynamic Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Title */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
                <Tag className="w-4 h-4 text-emerald-600" />
                <span>{editingProduct ? 'Edit Informasi Produk' : 'Tambah Produk Baru'}</span>
              </h2>
              <button
                id="close-modal-btn"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              {/* Validation Error Alert */}
              {modalError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-[11px] font-semibold flex items-start space-x-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <span className="shrink-0 w-2 h-2 rounded-full bg-rose-500 mt-1.5"></span>
                  <span>{modalError}</span>
                </div>
              )}

              {/* Product Name */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Nama Produk *</label>
                <input
                  id="form-product-name"
                  type="text"
                  required
                  placeholder="Contoh: Kopi Susu Aren Premium"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500"
                />
              </div>

              {/* SKU & Category */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">SKU / Barcode *</label>
                  <input
                    id="form-product-sku"
                    type="text"
                    required
                    placeholder="Contoh: KP-SUSU-01"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Kategori *</label>
                  <select
                    id="form-product-category"
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cost Price & Selling Price */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Harga Modal (HPP) *</label>
                  <input
                    id="form-product-cost"
                    type="number"
                    min="0"
                    required
                    value={formCostPrice}
                    onChange={(e) => setFormCostPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Harga Jual *</label>
                  <input
                    id="form-product-price"
                    type="number"
                    min="0"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 font-bold"
                  />
                </div>
              </div>

              {/* Stock & Min Stock Alert */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Stok Awal *</label>
                  <input
                    id="form-product-stock"
                    type="number"
                    min="0"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Batas Minimum Stok *</label>
                  <input
                    id="form-product-minstock"
                    type="number"
                    min="1"
                    required
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Product Image Upload from Computer */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Gambar Produk (Unggah dari Komputer) *</label>
                
                <div
                  id="image-dropzone"
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={onButtonClick}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2 ${
                    dragActive
                      ? 'border-emerald-500 bg-emerald-50/50 scale-[1.01]'
                      : formImage
                        ? 'border-emerald-300 bg-emerald-50/10 hover:bg-emerald-50/20'
                        : 'border-slate-300 hover:border-emerald-500 bg-slate-50/50 hover:bg-slate-50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="form-product-image-file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  
                  {formImage ? (
                    <div className="relative group/img w-full flex flex-col items-center">
                      <div className="relative">
                        <img
                          src={formImage}
                          alt="Preview"
                          className="h-24 w-24 object-cover rounded-xl shadow-sm border border-slate-100"
                        />
                        <button
                          id="clear-image-btn"
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFormImage('');
                          }}
                          className="absolute -top-2 -right-2 p-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-full shadow-md transition-all hover:scale-110 cursor-pointer"
                          title="Hapus gambar"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-[10px] text-emerald-600 font-bold mt-2 flex items-center space-x-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Gambar Berhasil Dimuat</span>
                      </p>
                      <p className="text-[9px] text-slate-400 mt-0.5">
                        Klik atau seret gambar baru untuk mengganti
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-2">
                      <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl mb-2">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-[11px] font-bold text-slate-700">
                        Pilih file gambar atau seret ke sini
                      </p>
                      <p className="text-[9px] text-slate-400 mt-1 uppercase font-semibold tracking-wider">
                        Format PNG, JPG, JPEG (Maks. 5MB)
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-50 flex items-center justify-end space-x-2">
                <button
                  id="form-cancel-btn"
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-50 text-slate-600 rounded-lg font-bold hover:bg-slate-100 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  id="form-submit-btn"
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 transition-all shadow-sm cursor-pointer"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
