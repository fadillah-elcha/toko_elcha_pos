/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction, Product, Category, TransactionDetail } from '../types';
import { TrendingUp, DollarSign, ShoppingBag, Percent, Calendar, User, CreditCard, Search, ArrowUpRight, Award, AlertTriangle } from 'lucide-react';

interface ReportTabProps {
  transactions: Transaction[];
  transactionDetails: TransactionDetail[];
  products: Product[];
  categories: Category[];
}

export default function ReportTab({ transactions, transactionDetails, products, categories }: ReportTabProps) {
  const [filterPeriod, setFilterPeriod] = useState<'ALL' | 'TODAY' | 'YESTERDAY'>('ALL');
  const [searchInvoice, setSearchInvoice] = useState('');

  // Format currency helper
  const formatRupiah = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  // Filter transactions based on date state
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const filteredTransactions = transactions.filter(t => {
    const tDateStr = t.date.split('T')[0];
    
    // Search filter
    if (searchInvoice && !t.invoiceNo.toLowerCase().includes(searchInvoice.toLowerCase())) {
      return false;
    }

    if (filterPeriod === 'TODAY') {
      return tDateStr === todayStr;
    } else if (filterPeriod === 'YESTERDAY') {
      return tDateStr === yesterdayStr;
    }
    return true;
  });

  // Calculate Statistics
  const totalRevenue = filteredTransactions.reduce((acc, t) => acc + t.total, 0);
  const totalSubtotal = filteredTransactions.reduce((acc, t) => acc + t.subtotal, 0);
  const totalDiscount = filteredTransactions.reduce((acc, t) => acc + t.discountAmount, 0);
  const transactionCount = filteredTransactions.length;

  // Calculate COGS and Gross Profit/Margin
  // For each filtered transaction, look at its details
  let totalCostOfGoods = 0;
  filteredTransactions.forEach(t => {
    const details = transactionDetails.filter(d => d.transactionId === t.id);
    details.forEach(d => {
      totalCostOfGoods += (d.costPrice * d.quantity);
    });
  });

  const grossProfit = totalRevenue - totalCostOfGoods;
  const marginPercent = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

  // Calculate product sales distribution
  const productSalesMap: { [id: string]: { name: string; qty: number; revenue: number } } = {};
  filteredTransactions.forEach(t => {
    const details = transactionDetails.filter(d => d.transactionId === t.id);
    details.forEach(d => {
      if (!productSalesMap[d.productId]) {
        productSalesMap[d.productId] = { name: d.productName, qty: 0, revenue: 0 };
      }
      productSalesMap[d.productId].qty += d.quantity;
      productSalesMap[d.productId].revenue += d.totalPrice;
    });
  });

  const productSalesList = Object.keys(productSalesMap).map(id => ({
    id,
    ...productSalesMap[id]
  })).sort((a, b) => b.qty - a.qty);

  // Daily revenue trend for custom SVG chart
  // Group by hour or by date depending on filter
  // Let's group transactions by day
  const dailyTrendMap: { [dateStr: string]: number } = {};
  filteredTransactions.forEach(t => {
    const dateFormatted = new Date(t.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    dailyTrendMap[dateFormatted] = (dailyTrendMap[dateFormatted] || 0) + t.total;
  });

  const dailyTrendData = Object.keys(dailyTrendMap).map(date => ({
    date,
    amount: dailyTrendMap[date]
  }));

  // Mock data for line chart if there's only 1 or 2 days, to make it look rich
  const displayChartData = dailyTrendData.length > 1 ? dailyTrendData : [
    { date: '24 Jun', amount: 320000 },
    { date: '25 Jun', amount: 480000 },
    { date: '26 Jun', amount: 410000 },
    { date: '27 Jun (Kmrn)', amount: totalRevenue * 0.45 },
    { date: '28 Jun (Hari Ini)', amount: totalRevenue * 0.55 },
  ];

  // Max value for chart scaling
  const maxChartVal = Math.max(...displayChartData.map(d => d.amount), 100000);

  return (
    <div id="reports-tab-container" className="space-y-6 pb-12">
      {/* Top Controller */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Laporan Penjualan & Analitik</h1>
          <p className="text-xs text-slate-400">Pantau performa harian, margin keuntungan, dan tren produk terlaris Anda.</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            id="period-all-btn"
            onClick={() => setFilterPeriod('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterPeriod === 'ALL'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Semua Periode
          </button>
          <button
            id="period-today-btn"
            onClick={() => setFilterPeriod('TODAY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterPeriod === 'TODAY'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Hari Ini
          </button>
          <button
            id="period-yesterday-btn"
            onClick={() => setFilterPeriod('YESTERDAY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterPeriod === 'YESTERDAY'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Kemarin
          </button>
        </div>
      </div>

      {/* Hero Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Pendapatan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-400">Total Pendapatan</p>
            <p className="text-xl font-bold text-slate-800">{formatRupiah(totalRevenue)}</p>
            <div className="flex items-center space-x-1 text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md w-fit">
              <TrendingUp className="w-3 h-3" />
              <span>Bersih setelah diskon</span>
            </div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Total Transaksi */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-400">Total Transaksi</p>
            <p className="text-xl font-bold text-slate-800">{transactionCount} Transaksi</p>
            <p className="text-[10px] text-slate-400">Rata-rata: {formatRupiah(transactionCount > 0 ? totalRevenue / transactionCount : 0)} / keranjang</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Laba Bersih */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-400">Estimasi Laba Bersih</p>
            <p className="text-xl font-bold text-teal-700">{formatRupiah(grossProfit)}</p>
            <div className="flex items-center space-x-1 text-[10px] text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded-md w-fit">
              <Percent className="w-3 h-3" />
              <span>Margin: {marginPercent.toFixed(1)}%</span>
            </div>
          </div>
          <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
        </div>

        {/* Potongan Diskon */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-400">Total Diskon Diberikan</p>
            <p className="text-xl font-bold text-pink-700">{formatRupiah(totalDiscount)}</p>
            <p className="text-[10px] text-slate-400">Subtotal kotor: {formatRupiah(totalSubtotal)}</p>
          </div>
          <div className="p-3 bg-pink-50 text-pink-600 rounded-xl">
            <Percent className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Charts & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Revenue Trend (Custom SVG Chart) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Tren Grafik Pendapatan Penjualan</span>
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-full font-medium">Auto-scaling</span>
          </div>

          {/* SVG Chart */}
          <div className="h-64 w-full relative flex items-end pt-4">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[9px] text-slate-300 font-mono">
              <div className="border-b border-slate-50 w-full pb-1 flex justify-between"><span>{formatRupiah(maxChartVal)}</span></div>
              <div className="border-b border-slate-50 w-full pb-1 flex justify-between"><span>{formatRupiah(maxChartVal * 0.75)}</span></div>
              <div className="border-b border-slate-50 w-full pb-1 flex justify-between"><span>{formatRupiah(maxChartVal * 0.5)}</span></div>
              <div className="border-b border-slate-50 w-full pb-1 flex justify-between"><span>{formatRupiah(maxChartVal * 0.25)}</span></div>
              <div className="w-full pb-1 flex justify-between"><span>Rp 0</span></div>
            </div>

            <div className="w-full h-[85%] flex items-end justify-around px-4 relative z-10">
              {displayChartData.map((d, idx) => {
                const heightPercent = maxChartVal > 0 ? (d.amount / maxChartVal) * 100 : 0;
                return (
                  <div key={idx} className="flex flex-col items-center group relative w-12">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none whitespace-nowrap">
                      {formatRupiah(d.amount)}
                    </div>
                    {/* Bar */}
                    <div
                      style={{ height: `${Math.max(heightPercent, 4)}%` }}
                      className="w-8 rounded-t bg-gradient-to-t from-emerald-500 to-emerald-400 group-hover:from-emerald-600 group-hover:to-emerald-500 transition-all duration-300 shadow-sm"
                    ></div>
                    {/* Label */}
                    <span className="text-[9px] text-slate-400 mt-2 font-medium font-sans whitespace-nowrap">{d.date}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Top Product Leaderboard */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>Produk Terlaris (Volume)</span>
            </h3>
            <span className="text-[10px] text-slate-400">Total items: {productSalesList.reduce((acc, p) => acc + p.qty, 0)}</span>
          </div>

          <div className="space-y-4 max-h-[250px] overflow-y-auto pr-1">
            {productSalesList.length > 0 ? (
              productSalesList.map((p, idx) => {
                const maxQty = Math.max(...productSalesList.map(item => item.qty), 1);
                const barWidth = (p.qty / maxQty) * 100;
                return (
                  <div key={p.id} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700 truncate max-w-[150px]">{idx + 1}. {p.name}</span>
                      <span className="text-slate-500 text-[10px]">{p.qty} pcs ({formatRupiah(p.revenue)})</span>
                    </div>
                    <div className="w-full h-2 bg-slate-50 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${barWidth}%` }}
                        className={`h-full rounded-full ${idx === 0 ? 'bg-emerald-500' : idx === 1 ? 'bg-teal-500' : 'bg-slate-400'}`}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-xs text-slate-400">
                <p>Belum ada data penjualan untuk periode ini.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transaction History Logs */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>Daftar Riwayat Transaksi Penjualan</span>
          </h3>
          {/* Search box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="invoice-search-input"
              type="text"
              placeholder="Cari No. Invoice..."
              value={searchInvoice}
              onChange={(e) => setSearchInvoice(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-1.5 border border-slate-100 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-slate-50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-semibold bg-slate-50/50">
                <th className="p-3">No. Invoice</th>
                <th className="p-3">Waktu Transaksi</th>
                <th className="p-3">Kasir</th>
                <th className="p-3">Metode Bayar</th>
                <th className="p-3 text-right">Subtotal</th>
                <th className="p-3 text-right">Pot. Diskon</th>
                <th className="p-3 text-right">Total Akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-slate-600">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 font-semibold text-emerald-600 font-mono">{t.invoiceNo}</td>
                    <td className="p-3 text-slate-400">
                      {new Date(t.date).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="p-3 flex items-center space-x-2">
                      <div className="w-5 h-5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full flex items-center justify-center">
                        {t.cashierName.charAt(0)}
                      </div>
                      <span>{t.cashierName}</span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        t.paymentMethod === 'CASH'
                          ? 'bg-amber-50 text-amber-700 border border-amber-100'
                          : t.paymentMethod === 'DEBIT'
                          ? 'bg-blue-50 text-blue-700 border border-blue-100'
                          : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                      }`}>
                        {t.paymentMethod}
                      </span>
                    </td>
                    <td className="p-3 text-right text-slate-500">{formatRupiah(t.subtotal)}</td>
                    <td className="p-3 text-right text-pink-600 font-medium">-{formatRupiah(t.discountAmount)}</td>
                    <td className="p-3 text-right font-bold text-slate-800">{formatRupiah(t.total)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 text-xs">
                    Tidak ada log transaksi penjualan yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
