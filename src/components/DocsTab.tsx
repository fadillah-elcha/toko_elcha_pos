/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Layers, Database, LayoutGrid, Cpu, ShieldCheck } from 'lucide-react';

export default function DocsTab() {
  return (
    <div id="docs-tab-container" className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-8 text-white shadow-md">
        <div className="flex items-center space-x-3 mb-2">
          <BookOpen className="w-8 h-8" />
          <span className="bg-teal-500/30 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
            System Analyst & Arch Blueprint
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Blueprint Sistem Informasi Kasir (POS)</h1>
        <p className="text-teal-50 max-w-3xl text-sm leading-relaxed">
          Dokumen perancangan teknis dan analisis sistem untuk membangun aplikasi Point of Sale (POS) modern, 
          cepat, aman, dan scalable. Gunakan panduan blueprint ini sebagai dasar implementasi production-ready.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Navigation Shortcut Cards */}
        <a href="#tech-stack" className="p-5 bg-white rounded-xl border border-slate-100 hover:border-emerald-200 transition-all shadow-sm hover:shadow-md flex flex-col items-start">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg mb-4">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-slate-800 mb-1">1. Rekomendasi Tech Stack</h3>
          <p className="text-xs text-slate-500 leading-relaxed">Framework modern, library, dan infrastruktur hosting yang paling efisien.</p>
        </a>

        <a href="#database-design" className="p-5 bg-white rounded-xl border border-slate-100 hover:border-emerald-200 transition-all shadow-sm hover:shadow-md flex flex-col items-start">
          <div className="p-3 bg-cyan-50 text-cyan-600 rounded-lg mb-4">
            <Database className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-slate-800 mb-1">2. Perancangan Database</h3>
          <p className="text-xs text-slate-500 leading-relaxed">Skema tabel relational, tipe data, indeks, dan relasi antar tabel (ERD).</p>
        </a>

        <a href="#uiux-design" className="p-5 bg-white rounded-xl border border-slate-100 hover:border-emerald-200 transition-all shadow-sm hover:shadow-md flex flex-col items-start">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg mb-4">
            <LayoutGrid className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-slate-800 mb-1">3. Desain Antarmuka UI/UX</h3>
          <p className="text-xs text-slate-500 leading-relaxed">Prinsip visual, panduan layouting kasir & dashboard, serta interaksi mikro.</p>
        </a>
      </div>

      {/* TECH STACK RECOMMENDATION */}
      <section id="tech-stack" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-6 scroll-mt-6">
        <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">1. Rekomendasi Tech Stack (Production-Ready)</h2>
            <p className="text-xs text-slate-400">Teknologi berkinerja tinggi, berskala besar, dengan DX (Developer Experience) terbaik saat ini.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Frontend */}
          <div className="p-5 bg-slate-50 rounded-xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded">
              Frontend Layer
            </span>
            <h3 className="font-bold text-slate-800 text-lg">Next.js 14+ / React 19</h3>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc list-inside">
              <li><strong>UI Framework:</strong> React 19 dengan Next.js App Router atau Vite + React (untuk Single Page Application murni).</li>
              <li><strong>Styling:</strong> Tailwind CSS v4 untuk styling yang cepat, modern, dan tanpa beban CSS file yang besar.</li>
              <li><strong>State Management:</strong> Zustand (sangat ringan, cepat untuk keranjang POS) atau React Context untuk POS sederhana.</li>
              <li><strong>Animasi & Feedback:</strong> Motion (Framer Motion) untuk transisi halaman & umpan balik keranjang yang mulus.</li>
              <li><strong>Icons:</strong> Lucide React untuk pustaka icon SVG yang bersih dan konsisten.</li>
            </ul>
          </div>

          {/* Backend */}
          <div className="p-5 bg-slate-50 rounded-xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded">
              Backend Layer
            </span>
            <h3 className="font-bold text-slate-800 text-lg">Node.js (Express) / NestJS</h3>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc list-inside">
              <li><strong>Runtime:</strong> Node.js v20+ menggunakan TypeScript murni agar terhindar dari bug runtime.</li>
              <li><strong>Framework:</strong> NestJS (untuk arsitektur enterprise terstruktur) atau Express (untuk development cepat dan simpel).</li>
              <li><strong>ORM:</strong> Drizzle ORM atau Prisma. Drizzle sangat direkomendasikan karena SQL-like, sangat cepat, dan tanpa overhead memori tinggi.</li>
              <li><strong>Real-time Engine:</strong> Socket.io (WebSockets) jika membutuhkan sinkronisasi stok real-time antar kasir.</li>
              <li><strong>API Style:</strong> RESTful API atau GraphQL. RESTful adalah pilihan standar teraman.</li>
            </ul>
          </div>

          {/* Database & Cloud */}
          <div className="p-5 bg-slate-50 rounded-xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-2.5 py-1 rounded">
              Database & Ops
            </span>
            <h3 className="font-bold text-slate-800 text-lg">PostgreSQL & Redis</h3>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc list-inside">
              <li><strong>Database Utama:</strong> PostgreSQL (ACID-compliant, sangat aman untuk transaksi finansial, mendukung query relasional kompleks).</li>
              <li><strong>Caching & Session:</strong> Redis untuk cache daftar produk terlaris dan session handling guna menekan latency.</li>
              <li><strong>Deployment:</strong> Cloud Run (Serverless, hemat biaya, auto-scaling) atau VPS (seperti DigitalOcean) dengan Docker.</li>
              <li><strong>Keamanan:</strong> SSL enkripsi penuh, JWT dengan rotasi Token, dan implementasi CORS policy yang ketat.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* DATABASE DESIGN */}
      <section id="database-design" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-6 scroll-mt-6">
        <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
          <div className="p-2 bg-cyan-50 text-cyan-600 rounded-lg">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">2. Perancangan Database Relasional (Schema)</h2>
            <p className="text-xs text-slate-400">Arsitektur tabel database relasional yang dinormalisasi untuk menjaga integritas transaksi finansial POS.</p>
          </div>
        </div>

        <div className="space-y-6">
          <p className="text-sm text-slate-600 leading-relaxed">
            Dalam sistem POS, akurasi data adalah harga mati. Skema ini dirancang menggunakan relasi 1-to-many 
            antara kategori ke produk, transaksi ke detail transaksi, dan kasir ke transaksi. Kami juga menerapkan 
            mekanisme penyimpanan harga beli (<code className="bg-slate-100 text-pink-600 px-1 py-0.5 rounded text-xs">costPrice</code>) 
            dan harga jual (<code className="bg-slate-100 text-pink-600 px-1 py-0.5 rounded text-xs">price</code>) pada saat transaksi 
            berlangsung untuk menghitung laba bersih historis secara akurat meskipun harga produk berubah di masa depan.
          </p>

          <div className="space-y-4">
            {/* Tabel Users */}
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                <span className="font-mono text-sm font-bold text-slate-700">1. Tabel: users</span>
                <span className="text-xs text-slate-400">Menyimpan kredensial admin dan staf kasir</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="p-3">Nama Kolom</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Atribut</th>
                      <th className="p-3">Deskripsi / Relasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-slate-600 font-mono">
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">id</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">PRIMARY KEY</td>
                      <td className="p-3 text-slate-500 font-sans">ID unik UUID</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">name</td>
                      <td className="p-3 text-slate-800">VARCHAR(100)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Nama lengkap pengguna</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">username</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">UNIQUE, NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Username untuk masuk aplikasi</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">password_hash</td>
                      <td className="p-3 text-slate-800">VARCHAR(255)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Password terenkripsi (BCrypt / Argon2)</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">role</td>
                      <td className="p-3 text-slate-800">VARCHAR(20)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Role user: 'ADMIN' atau 'KASIR'</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">active</td>
                      <td className="p-3 text-slate-800">BOOLEAN</td>
                      <td className="p-3 text-slate-500">DEFAULT true</td>
                      <td className="p-3 text-slate-500 font-sans">Status keaktifan akun</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel Categories */}
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                <span className="font-mono text-sm font-bold text-slate-700">2. Tabel: categories</span>
                <span className="text-xs text-slate-400">Pengelompokan produk</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="p-3">Nama Kolom</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Atribut</th>
                      <th className="p-3">Deskripsi / Relasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-slate-600 font-mono">
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">id</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">PRIMARY KEY</td>
                      <td className="p-3 text-slate-500 font-sans">ID unik UUID</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">name</td>
                      <td className="p-3 text-slate-800">VARCHAR(100)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Nama kategori (contoh: 'Makanan')</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">slug</td>
                      <td className="p-3 text-slate-800">VARCHAR(100)</td>
                      <td className="p-3 text-slate-500">UNIQUE</td>
                      <td className="p-3 text-slate-500 font-sans">Slug URL (contoh: 'makanan-utama')</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel Products */}
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                <span className="font-mono text-sm font-bold text-slate-700">3. Tabel: products</span>
                <span className="text-xs text-slate-400">Master data produk dan inventaris</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="p-3">Nama Kolom</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Atribut</th>
                      <th className="p-3">Deskripsi / Relasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-slate-600 font-mono">
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">id</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">PRIMARY KEY</td>
                      <td className="p-3 text-slate-500 font-sans">ID unik UUID</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">name</td>
                      <td className="p-3 text-slate-800">VARCHAR(150)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Nama item produk</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">sku</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">UNIQUE, NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Stock Keeping Unit / Barcode unik</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">category_id</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">FOREIGN KEY</td>
                      <td className="p-3 text-slate-500 font-sans">Relasi ke tabel <code className="bg-slate-100 px-1 py-0.5 rounded text-pink-600">categories.id</code></td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">price</td>
                      <td className="p-3 text-slate-800 font-bold">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Harga jual ke konsumen</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">cost_price</td>
                      <td className="p-3 text-slate-800">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Harga modal (untuk kalkulasi profit/margin)</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">stock</td>
                      <td className="p-3 text-slate-800">INT</td>
                      <td className="p-3 text-slate-500">NOT NULL DEFAULT 0</td>
                      <td className="p-3 text-slate-500 font-sans">Jumlah stok fisik saat ini</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">min_stock</td>
                      <td className="p-3 text-slate-800">INT</td>
                      <td className="p-3 text-slate-500">NOT NULL DEFAULT 5</td>
                      <td className="p-3 text-slate-500 font-sans">Batas minimum stok untuk memicu alert</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">image_url</td>
                      <td className="p-3 text-slate-800">VARCHAR(255)</td>
                      <td className="p-3 text-slate-500">NULLABLE</td>
                      <td className="p-3 text-slate-500 font-sans">Link gambar produk</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel Transactions */}
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                <span className="font-mono text-sm font-bold text-slate-700">4. Tabel: transactions</span>
                <span className="text-xs text-slate-400">Header transaksi penjualan</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="p-3">Nama Kolom</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Atribut</th>
                      <th className="p-3">Deskripsi / Relasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-slate-600 font-mono">
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">id</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">PRIMARY KEY</td>
                      <td className="p-3 text-slate-500 font-sans">ID unik UUID</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">invoice_no</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">UNIQUE, NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Nomor struk unik (contoh: INV-20260628-001)</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">date</td>
                      <td className="p-3 text-slate-800">TIMESTAMP</td>
                      <td className="p-3 text-slate-500">DEFAULT CURRENT_TIMESTAMP</td>
                      <td className="p-3 text-slate-500 font-sans">Waktu transaksi terjadi</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">cashier_id</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">FOREIGN KEY</td>
                      <td className="p-3 text-slate-500 font-sans">Relasi ke staf yang melayani: <code className="bg-slate-100 px-1 py-0.5 rounded text-pink-600">users.id</code></td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">subtotal</td>
                      <td className="p-3 text-slate-800 font-bold">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Total harga belanja sebelum diskon</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">discount_amount</td>
                      <td className="p-3 text-slate-800 font-bold">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">DEFAULT 0.00</td>
                      <td className="p-3 text-slate-500 font-sans">Potongan harga total</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">total</td>
                      <td className="p-3 text-slate-800 font-bold">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Total bersih akhir wajib bayar (subtotal - discount)</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">payment_method</td>
                      <td className="p-3 text-slate-800">VARCHAR(20)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Metode pembayaran ('CASH', 'DEBIT', 'QRIS')</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">amount_paid</td>
                      <td className="p-3 text-slate-800">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Jumlah uang tunai yang diserahkan pembeli</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">change</td>
                      <td className="p-3 text-slate-800">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">DEFAULT 0.00</td>
                      <td className="p-3 text-slate-500 font-sans">Sisa uang kembalian</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel Transaction Details */}
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                <span className="font-mono text-sm font-bold text-slate-700">5. Tabel: transaction_details</span>
                <span className="text-xs text-slate-400">Itemized detail baris produk dalam transaksi</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="p-3">Nama Kolom</th>
                      <th className="p-3">Tipe Data</th>
                      <th className="p-3">Atribut</th>
                      <th className="p-3">Deskripsi / Relasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-slate-600 font-mono">
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">id</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">PRIMARY KEY</td>
                      <td className="p-3 text-slate-500 font-sans">ID unik UUID</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">transaction_id</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">FOREIGN KEY</td>
                      <td className="p-3 text-slate-500 font-sans">Relasi induk: <code className="bg-slate-100 px-1 py-0.5 rounded text-pink-600">transactions.id</code> (ON DELETE CASCADE)</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">product_id</td>
                      <td className="p-3 text-slate-800">VARCHAR(50)</td>
                      <td className="p-3 text-slate-500">FOREIGN KEY</td>
                      <td className="p-3 text-slate-500 font-sans">Relasi produk: <code className="bg-slate-100 px-1 py-0.5 rounded text-pink-600">products.id</code> (SET NULL / RESTRICT)</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600 font-bold">product_name</td>
                      <td className="p-3 text-slate-800">VARCHAR(150)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Snapshot nama produk saat kejadian (antisipasi jika master diganti)</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">price</td>
                      <td className="p-3 text-slate-800">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Harga jual per unit saat kejadian</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">cost_price</td>
                      <td className="p-3 text-slate-800">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Harga beli modal per unit saat kejadian (untuk margin)</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">quantity</td>
                      <td className="p-3 text-slate-800">INT</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Jumlah produk yang dibeli</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">discount_percent</td>
                      <td className="p-3 text-slate-800">DECIMAL(5,2)</td>
                      <td className="p-3 text-slate-500">DEFAULT 0.00</td>
                      <td className="p-3 text-slate-500 font-sans">Diskon per item dalam persen (contoh: 10.00 untuk 10%)</td>
                    </tr>
                    <tr>
                      <td className="p-3 text-emerald-600">total_price</td>
                      <td className="p-3 text-slate-800">DECIMAL(12,2)</td>
                      <td className="p-3 text-slate-500">NOT NULL</td>
                      <td className="p-3 text-slate-500 font-sans">Total harga setelah diskon item: <code className="bg-slate-100 px-1 py-0.5 rounded text-pink-600">(price * qty) * (1 - disc%)</code></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* UI/UX DESIGN GUIDELINES */}
      <section id="uiux-design" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-6 scroll-mt-6">
        <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
            <LayoutGrid className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">3. Panduan Visual UI/UX & Layouting</h2>
            <p className="text-xs text-slate-400">Strategi penataan ruang (layout), ergonomi warna, dan interaksi untuk mengoptimalkan kecepatan kerja kasir.</p>
          </div>
        </div>

        <div className="space-y-6 text-sm text-slate-600 leading-relaxed">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Layout Halaman Transaksi Kasir (Kiri vs Kanan)</span>
              </h3>
              <p className="text-xs">
                Kasir membutuhkan fokus visual yang tajam. Kami merekomendasikan pembagian rasio layar <strong>65:35</strong> pada mode desktop:
              </p>
              <ul className="space-y-2 text-xs list-disc list-inside">
                <li><strong>Sisi Kiri (65%) - Menu & Filter:</strong> Grid produk dengan foto berkualitas tinggi, nama produk tebal, sisa stok, dan harga yang besar. Dilengkapi filter kategori satu klik dan pencarian cepat berbasis teks/SKU.</li>
                <li><strong>Sisi Kanan (35%) - Keranjang Belanja & Pembayaran:</strong> Berwarna abu-abu lembut / putih bersih sebagai pemisah area kerja. Daftar item terpilih dengan counter tambah-kurang yang empuk, kolom diskon global, subtotal, tombol metode bayar yang besar, dan tombol checkout kontras tinggi (Warna Emerald).</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Layout Dashboard Utama (Bento Grid)</span>
              </h3>
              <p className="text-xs">
                Halaman statistik harus dapat dibaca dalam waktu kurang dari 3 detik. Gunakan struktur <strong>Bento Grid</strong> dengan kontras elegan:
              </p>
              <ul className="space-y-2 text-xs list-disc list-inside">
                <li><strong>Atas (Hero Stat Cards):</strong> 4 kartu informatif sejajar berisi Total Pendapatan, Jumlah Transaksi, Profit Bersih, dan Alert Produk Stok Menipis. Gunakan background putih bersih, shadow melayang tipis, dan icon berwarna cerah.</li>
                <li><strong>Tengah (Charts):</strong> Grafik garis tren harian di kiri (lebar 70%) dan diagram donat produk terlaris di kanan (lebar 30%).</li>
                <li><strong>Bawah (Tables):</strong> Daftar riwayat transaksi terakhir di kiri untuk audit cepat dan daftar item kritis stok habis di kanan.</li>
              </ul>
            </div>
          </div>

          <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-start space-x-3 text-xs text-emerald-800 leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong>Kiat Aksesibilitas POS:</strong> Selalu gunakan ukuran teks minimal <strong>12px (text-xs)</strong> untuk data pelengkap dan <strong>16px (text-base)</strong> hingga <strong>24px (text-2xl)</strong> untuk angka total belanja agar tidak melelahkan mata kasir yang bekerja hingga 8 jam penuh. Sediakan feedback animasi mikro (scale down 0.95) saat tombol diklik untuk memberi sensasi kenyamanan fisik yang nyata.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
