# Panduan Migrasi Database TokoElcha POS ke MySQL (XAMPP & phpMyAdmin)
Dokumen ini disusun khusus oleh **Senior Full-Stack Developer** untuk membantu Anda memindahkan sistem penyimpanan data dari *LocalStorage* atau *PostgreSQL (Cloud)* ke **MySQL lokal (XAMPP & phpMyAdmin)** dengan aman, rapi, dan performan tinggi.

---

## Ringkasan Arsitektur Baru
1. **Frontend**: Aplikasi React (Vite + TypeScript) akan mengirimkan request HTTP (`fetch`) ke Backend Server lokal.
2. **Backend (API Server)**: Menggunakan **Node.js + Express.js** yang berjalan di komputer Anda (misalnya port `5000` atau `3000`). Backend ini menggunakan driver `mysql2` untuk berkomunikasi dengan database MySQL.
3. **Database**: Berjalan di dalam **XAMPP (MySQL / MariaDB)** dan dikelola secara visual melalui **phpMyAdmin**.

---

## Langkah 1: Struktur Tabel SQL (Untuk phpMyAdmin)

Silakan buka **phpMyAdmin** Anda (`http://localhost/phpmyadmin`):
1. Buat database baru bernama `tokoelcha_pos`.
2. Klik nama database tersebut, lalu pilih menu **"SQL"** di tab atas.
3. Tempelkan query SQL di bawah ini, lalu klik **"Go"** atau **"Kirim"**.

> **Catatan Developer**: Field SQL ini kami sesuaikan agar **persis sama** dengan tipe data dan struktur objek yang saat ini berjalan di aplikasi React Anda (`App.tsx`). Dengan menyamakan nama field ini, Anda **tidak perlu mengubah atau menulis ulang puluhan baris kode React Anda**!

```sql
-- 1. Buat Tabel Categories (Kategori Produk)
CREATE TABLE IF NOT EXISTS `categories` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Buat Tabel Users (Pengguna / Staff Kasir & Admin)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) DEFAULT NULL,
  `password` VARCHAR(255) DEFAULT NULL,
  `role` ENUM('ADMIN', 'KASIR') NOT NULL DEFAULT 'KASIR',
  `avatar` TEXT DEFAULT NULL,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Buat Tabel Products (Produk / Barang)
CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `sku` VARCHAR(50) NOT NULL UNIQUE,
  `price` INT NOT NULL,
  `costPrice` INT NOT NULL, -- Kolom untuk modal dasar (untuk menghitung laba)
  `stock` INT NOT NULL DEFAULT 0,
  `minStock` INT NOT NULL DEFAULT 5, -- Batas minimum stok sebelum alert menyala
  `categoryId` VARCHAR(50) DEFAULT NULL,
  `image` TEXT DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Buat Tabel Transactions (Transaksi Penjualan)
CREATE TABLE IF NOT EXISTS `transactions` (
  `id` VARCHAR(50) NOT NULL,
  `invoiceNo` VARCHAR(50) NOT NULL UNIQUE,
  `date` VARCHAR(50) NOT NULL, -- Menyimpan string tanggal ISO
  `cashierId` VARCHAR(50) DEFAULT NULL,
  `cashierName` VARCHAR(100) NOT NULL,
  `subtotal` INT NOT NULL,
  `discountAmount` INT NOT NULL DEFAULT 0,
  `total` INT NOT NULL,
  `paymentMethod` ENUM('CASH', 'DEBIT', 'QRIS') NOT NULL DEFAULT 'CASH',
  `amountPaid` INT NOT NULL,
  `change` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`cashierId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Buat Tabel Transaction Details (Detail Item Belanja di Transaksi)
CREATE TABLE IF NOT EXISTS `transaction_details` (
  `id` VARCHAR(50) NOT NULL,
  `transactionId` VARCHAR(50) NOT NULL,
  `productId` VARCHAR(50) DEFAULT NULL,
  `productName` VARCHAR(150) NOT NULL,
  `price` INT NOT NULL,
  `costPrice` INT NOT NULL,
  `quantity` INT NOT NULL,
  `discountPercent` INT NOT NULL DEFAULT 0,
  `totalPrice` INT NOT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`transactionId`) REFERENCES `transactions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================================================
-- SEED DATA AWAL (Optional: Agar aplikasi tidak kosong saat pertama dibuka)
-- =========================================================================

INSERT INTO `categories` (`id`, `name`, `slug`) VALUES
('cat-1', 'Sembako & Bahan Pokok', 'sembako-bahan-pokok'),
('cat-2', 'Makanan Instan', 'makanan-instan'),
('cat-3', 'Minuman Kemasan', 'minuman-kemasan'),
('cat-4', 'Cemilan & Snack', 'cemilan-snack'),
('cat-5', 'Kebutuhan Rumah Tangga', 'kebutuhan-rumah-tangga');

INSERT INTO `users` (`id`, `name`, `username`, `email`, `password`, `role`, `avatar`, `active`) VALUES
('usr-1', 'Ahmad Fauzi', 'ahmad_admin', 'ahmad@pos.com', 'admin123', 'ADMIN', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80', 1),
('usr-2', 'Budi Santoso', 'budi_kasir', 'budi@pos.com', 'kasir123', 'KASIR', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80', 1),
('usr-3', 'Siti Aminah', 'siti_kasir', 'siti@pos.com', 'kasir123', 'KASIR', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80', 1);

INSERT INTO `products` (`id`, `name`, `sku`, `price`, `costPrice`, `stock`, `minStock`, `categoryId`, `image`) VALUES
('prod-1', 'Beras Pandan Wangi premium 5kg', 'SB-BRS-PW5', 72000, 62000, 25, 5, 'cat-1', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80'),
('prod-2', 'Minyak Goreng Bimoli 2 Liter', 'SB-MYK-BM2', 36000, 30000, 45, 10, 'cat-1', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=300&q=80'),
('prod-3', 'Gula Pasir Gulaku Premium 1kg', 'SB-GUL-GK1', 16500, 14000, 4, 10, 'cat-1', 'https://images.unsplash.com/photo-1581781880447-05374825f668?auto=format&fit=crop&w=300&q=80'),
('prod-4', 'Indomie Goreng Spesial', 'MI-IND-SPG', 3100, 2400, 120, 30, 'cat-2', 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=300&q=80'),
('prod-5', 'Mie Sedaap Soto Madura', 'MI-SED-ST', 3000, 2300, 3, 20, 'cat-2', 'https://images.unsplash.com/photo-1612966608997-300161bcca71?auto=format&fit=crop&w=300&q=80');
```

---

## Langkah 2: BACKEND API SERVER (`server.js`)

Sekarang, mari kita buat backend modern yang super stabil di komputer Anda. Anda bisa membuat folder baru (misalnya `tokoelcha-backend`) atau menempatkan file ini di root proyek Anda.

### 2.1 Persiapan Package
Jalankan perintah berikut di terminal Anda untuk menginstall dependensi yang diperlukan:
```bash
npm install express mysql2 dotenv cors
```

### 2.2 Buat File `.env` (Konfigurasi Database)
Buat file bernama `.env` di folder backend Anda untuk menyimpan detail koneksi database MySQL:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=tokoelcha_pos
```
*(Catatan: Default password MySQL di XAMPP biasanya dikosongkan)*

### 2.3 Buat File `server.js` (Logika Backend Node + Express)
Buat file `server.js` dan tempelkan kode di bawah ini. Kode ini telah dioptimalkan untuk performa tinggi dengan fitur **Connection Pool** dan mengamankan transaksi checkout menggunakan fitur **Database Transaction (COMMIT & ROLLBACK)** agar stock barang tidak berantakan jika terjadi kegagalan di tengah jalan.

```javascript
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS agar Frontend React dapat menembak API ini tanpa error CORS
app.use(cors());
app.use(express.json());

// 1. Buat koneksi pool ke MySQL phpMyAdmin
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'tokoelcha_pos',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Tes Koneksi Database saat Server menyala
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Berhasil terhubung ke database MySQL TokoElcha!');
    connection.release();
  } catch (error) {
    console.error('❌ Gagal terhubung ke MySQL! Pastikan XAMPP Apache & MySQL sudah menyala.', error.message);
  }
})();

// ==========================================
// 2. ENDPOINT API - CATEGORIES
// ==========================================
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const { id, name, slug } = req.body;
    await pool.query(
      'INSERT INTO categories (id, name, slug) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name = ?, slug = ?',
      [id, name, slug, name, slug]
    );
    res.json({ id, name, slug });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 3. ENDPOINT API - PRODUCTS (Barang)
// ==========================================

// GET: Ambil semua produk / cari produk berdasarkan query keyword
app.get('/api/products', async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM products';
    let params = [];

    if (search) {
      query += ' WHERE name LIKE ? OR sku LIKE ?';
      params = [`%${search}%`, `%${search}%`];
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST: Tambah produk baru atau update jika ID sudah ada (Upsert)
app.post('/api/products', async (req, res) => {
  try {
    const { id, name, sku, price, costPrice, stock, minStock, categoryId, image } = req.body;
    
    const query = `
      INSERT INTO products (id, name, sku, price, costPrice, stock, minStock, categoryId, image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        name = VALUES(name), 
        sku = VALUES(sku), 
        price = VALUES(price), 
        costPrice = VALUES(costPrice), 
        stock = VALUES(stock), 
        minStock = VALUES(minStock), 
        categoryId = VALUES(categoryId), 
        image = VALUES(image)
    `;
    
    await pool.query(query, [id, name, sku, price, costPrice, stock, minStock, categoryId, image]);
    res.json({ id, name, sku, price, costPrice, stock, minStock, categoryId, image });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT: Update produk berdasarkan ID
app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sku, price, costPrice, stock, minStock, categoryId, image } = req.body;
    
    const query = `
      UPDATE products 
      SET name = ?, sku = ?, price = ?, costPrice = ?, stock = ?, minStock = ?, categoryId = ?, image = ?
      WHERE id = ?
    `;
    
    const [result] = await pool.query(query, [name, sku, price, costPrice, stock, minStock, categoryId, image, id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produk tidak ditemukan' });
    }
    res.json({ message: 'Produk berhasil di-update' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE: Hapus produk
app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produk tidak ditemukan' });
    }
    res.json({ success: true, message: 'Produk berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 4. ENDPOINT API - USERS
// ==========================================
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { id, name, username, email, password, role, avatar, active } = req.body;
    const activeVal = active !== false ? 1 : 0;
    
    const query = `
      INSERT INTO users (id, name, username, email, password, role, avatar, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        name = VALUES(name),
        username = VALUES(username),
        email = VALUES(email),
        password = VALUES(password),
        role = VALUES(role),
        avatar = VALUES(avatar),
        active = VALUES(active)
    `;
    await pool.query(query, [id, name, username, email, password, role, avatar, activeVal]);
    res.json({ id, name, username, email, role, avatar, active: activeVal === 1 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 5. ENDPOINT API - CHECKOUT TRANSAKSI (Sangat Krusial!)
// ==========================================
app.get('/api/transactions', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM transactions ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/transaction_details', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM transaction_details');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Simpan transaksi penjualan baru, simpan detail item, dan POTONG STOK barang secara otomatis
app.post('/api/transactions', async (req, res) => {
  const { transaction, details } = req.body;

  if (!transaction || !details || !Array.isArray(details)) {
    return res.status(400).json({ error: 'Parameter checkout tidak lengkap' });
  }

  // Dapatkan koneksi khusus untuk memulai transaksi (SQL Transaction)
  const connection = await pool.getConnection();

  try {
    // Memulai SQL Transaction (Semua sukses atau semua gagal total!)
    await connection.beginTransaction();

    // 1. Simpan Transaksi Utama ke tabel `transactions`
    const insertTxQuery = `
      INSERT INTO transactions (id, invoiceNo, date, cashierId, cashierName, subtotal, discountAmount, total, paymentMethod, amountPaid, \`change\`)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await connection.query(insertTxQuery, [
      transaction.id,
      transaction.invoiceNo,
      transaction.date,
      transaction.cashierId,
      transaction.cashierName,
      transaction.subtotal,
      transaction.discountAmount,
      transaction.total,
      transaction.paymentMethod,
      transaction.amountPaid,
      transaction.change
    ]);

    // 2. Loop detail barang yang dibeli
    for (const item of details) {
      // 2a. Masukkan item belanja ke tabel `transaction_details`
      const insertDetailQuery = `
        INSERT INTO transaction_details (id, transactionId, productId, productName, price, costPrice, quantity, discountPercent, totalPrice)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      await connection.query(insertDetailQuery, [
        item.id,
        item.transactionId,
        item.productId,
        item.productName,
        item.price,
        item.costPrice,
        item.quantity,
        item.discountPercent,
        item.totalPrice
      ]);

      // 2b. Potong stok produk secara aman di database
      if (item.productId) {
        // Ambil stok produk terkini
        const [prodRows] = await connection.query('SELECT stock FROM products WHERE id = ? FOR UPDATE', [item.productId]);
        if (prodRows.length > 0) {
          const currentStock = prodRows[0].stock;
          const newStock = Math.max(0, currentStock - item.quantity);

          // Update stok produk yang dikurangi
          await connection.query('UPDATE products SET stock = ? WHERE id = ?', [newStock, item.productId]);
        }
      }
    }

    // Jika seluruh proses di atas aman, simpan data secara permanen ke MySQL
    await connection.commit();
    res.json({ success: true, message: 'Transaksi berhasil disimpan dan stok barang dipotong!' });

  } catch (error) {
    // Jika ada error sekecil apa pun di atas (misal koneksi mati mendadak), batalkan seluruh perubahan!
    await connection.rollback();
    console.error('❌ Terjadi kesalahan saat checkout, database di-rollback:', error.message);
    res.status(500).json({ error: 'Gagal melakukan transaksi penjualan', details: error.message });
  } finally {
    // Lepaskan koneksi kembali ke pool
    connection.release();
  }
});

// Jalankan server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 TokoElcha API Server berjalan di http://localhost:${PORT}`);
});
```

---

## Langkah 3: INTEGRASI FRONTEND (React App.tsx & Vite)

Untuk mengintegrasikan kode di React Anda saat Anda menjalankannya di komputer Anda sendiri secara lokal, Anda memiliki **dua cara terbaik**.

### Cara A: Menggunakan Vite Proxy (Sangat Direkomendasikan)
Cara ini membuat frontend React Anda dapat langsung menembak `/api/products` seolah-olah berjalan di port yang sama, dan Vite akan otomatis melanjutkannya (*forward*) ke server backend Express (`http://localhost:5000`) di latar belakang. Anda tidak perlu mengubah URL di file React satu per satu!

1. Buka file **`vite.config.ts`** di proyek React Anda.
2. Tambahkan konfigurasi `server.proxy` seperti berikut ini:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // Alamat backend server Node.js Anda
        changeOrigin: true,
        secure: false,
      }
    }
  }
});
```

3. **Hebatnya**: Dengan proxy ini, semua fungsi `fetch('/api/products')`, `fetch('/api/transactions')` dsb. di dalam file React `App.tsx` Anda **tidak perlu diubah sama sekali**! Mereka akan otomatis terhubung ke MySQL Anda melalui server Express lokal di port 5000!

---

### Cara B: Menembak URL API Secara Langsung
Jika Anda tidak ingin menggunakan Vite Proxy dan ingin mengarahkan fetch URL langsung ke backend server, Anda cukup mendeklarasikan `API_URL` global di bagian atas file `App.tsx` Anda:

```typescript
// Di bagian atas file src/App.tsx Anda:
const API_BASE_URL = 'http://localhost:5000'; // Alamat server backend Express lokal Anda
```

Lalu, ubah panggilan `fetch` di dalam kode React Anda untuk menyertakan `API_BASE_URL` tersebut:

*Contoh Load Data di React (`useEffect`)*:
```typescript
const loadAllData = async () => {
  try {
    const [resCats, resProds, resUsers, resTxs, resDetails] = await Promise.all([
      fetch(`${API_BASE_URL}/api/categories`).then(r => r.ok ? r.json() : null),
      fetch(`${API_BASE_URL}/api/products`).then(r => r.ok ? r.json() : null),
      fetch(`${API_BASE_URL}/api/users`).then(r => r.ok ? r.json() : null),
      fetch(`${API_BASE_URL}/api/transactions`).then(r => r.ok ? r.json() : null),
      fetch(`${API_BASE_URL}/api/transaction_details`).then(r => r.ok ? r.json() : null),
    ]);

    if (Array.isArray(resCats)) setCategories(resCats);
    if (Array.isArray(resProds)) setProducts(resProds);
    if (Array.isArray(resUsers)) setUsers(resUsers);
    if (Array.isArray(resTxs)) setTransactions(resTxs);
    if (Array.isArray(resDetails)) setTransactionDetails(resDetails);

    // ... sisa kode pemulihan sesi
  } catch (e) {
    console.error("Gagal meload data dari API, menjalankan fallback LocalStorage...", e);
  }
};
```

---

## Langkah 4: Cara Menjalankan di Komputer Anda (XAMPP Lokal)

1. **Nyalakan XAMPP**: Buka XAMPP Control Panel, lalu klik tombol **Start** pada modul **Apache** dan **MySQL**.
2. **Setup Database**: Masuk ke phpMyAdmin (`http://localhost/phpmyadmin`), buat database `tokoelcha_pos`, dan eksekusi skrip SQL dari **Langkah 1**.
3. **Jalankan Backend**:
   - Buka terminal di folder backend.
   - Jalankan `node server.js` atau `npm run dev`.
   - Pastikan muncul pesan: `✅ Berhasil terhubung ke database MySQL TokoElcha!`.
4. **Jalankan Frontend**:
   - Buka terminal di folder React.
   - Jalankan `npm run dev` untuk menyalakan Vite Server.
   - Buka browser di alamat `http://localhost:3000` (atau port default yang diberikan).
5. **Selesai!** TokoElcha POS Anda sekarang sudah sepenuhnya full-stack dan menggunakan database MySQL lokal berkecepatan tinggi! 🚀
