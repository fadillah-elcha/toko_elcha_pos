# TokoElcha POS - TestSprite AI Testing Blueprint
**Dokumen Spesifikasi Pengujian Terotomatisasi & AI Agent (TestSprite-Optimized)**

Dokumen ini dirancang khusus sebagai panduan input untuk **TestSprite** (atau agen pengujian berbasis AI lainnya) agar dapat melakukan pengujian fungsional secara mandiri (Autonomous E2E & API Testing). AI TestSprite membutuhkan deskripsi langkah yang presisi, lokasi elemen yang deskriptif, serta skema data yang jelas untuk dapat berinteraksi dengan browser dan API secara akurat.

---

## 1. Metadata Aplikasi & Sesi Konten (Application Context)

Gunakan informasi dasar berikut untuk menginisialisasi sesi pengujian TestSprite:

- **Target URL Pengujian (Frontend UI)**: `http://localhost:3000` (atau URL Development App Anda)
- **Teknologi**: React (Vite) + Express Server Backend + PostgreSQL/LocalStorage
- **Metode Penyimpanan Utama**: LocalStorage (Kunci: `pos_categories`, `pos_products`, `pos_users`, `pos_transactions`, `pos_transaction_details`, `pos_session_user`)
- **Kredensial Akun Default (Login Bypass / Form Login)**:
  - **Akun Admin**:
    - Username: `ahmad_admin`
    - Password: `admin123`
  - **Akun Kasir**:
    - Username: `budi_kasir` (atau `siti_kasir`)
    - Password: `kasir123`

---

## 2. API Endpoint Blueprint (Untuk Backend Agent TestSprite)

TestSprite dapat menguji API secara langsung. Berikut adalah rute HTTP, metode, struktur payload, dan respon yang diharapkan untuk disimulasikan:

### 2.1 Mengambil Daftar Produk (GET `/api/products`)
- **Method**: `GET`
- **Expected Status**: `200 OK`
- **Expected Response Schema**:
  ```json
  [
    {
      "id": "string",
      "name": "string",
      "sku": "string",
      "price": "number",
      "costPrice": "number",
      "stock": "number",
      "minStock": "number",
      "categoryId": "string",
      "image": "string (nullable)"
    }
  ]
  ```

### 2.2 Menyimpan / Update Produk (POST `/api/products`)
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Sample Request Body**:
  ```json
  {
    "id": "prod-test-99",
    "name": "Indomie Rasa Kari Ayam",
    "sku": "MI-IND-KARI",
    "price": 3500,
    "costPrice": 2800,
    "stock": 50,
    "minStock": 10,
    "categoryId": "cat-2",
    "image": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624"
  }
  ```
- **Expected Status**: `200 OK`
- **Expected Response**: Mengembalikan objek produk yang baru saja disimpan.

### 2.3 Selesaikan Transaksi (POST `/api/transactions`)
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Sample Request Body**:
  ```json
  {
    "transaction": {
      "id": "tr-test-100",
      "invoiceNo": "INV-20260705-999",
      "date": "2026-07-05T12:00:00.000Z",
      "cashierId": "usr-2",
      "cashierName": "Budi Santoso",
      "subtotal": 10000,
      "discountAmount": 1000,
      "total": 9000,
      "paymentMethod": "CASH",
      "amountPaid": 10000,
      "change": 1000
    },
    "details": [
      {
        "id": "trd-test-101",
        "transactionId": "tr-test-100",
        "productId": "prod-4",
        "productName": "Indomie Goreng Spesial",
        "price": 3100,
        "costPrice": 2400,
        "quantity": 3,
        "discountPercent": 0,
        "totalPrice": 9300
      }
    ]
  }
  ```
- **Expected Status**: `200 OK`
- **Expected Response**:
  ```json
  {
    "success": true
  }
  ```

---

## 3. Skenario Pengujian UI Terstruktur (Untuk Agen Browser TestSprite)

Agen AI TestSprite beroperasi paling baik dengan format deskriptif berbasis tindakan (*action-based scenarios*) atau *Gherkin (Given-When-Then)*.

### Skenario 1: Alur Login Admin & Akses Dashboard Laporan
```gherkin
GIVEN browser membuka halaman "http://localhost:3000"
WHEN penguji mengisi input teks berlabel "Username" dengan nilai "ahmad_admin"
AND penguji mengisi input password berlabel "Password" dengan nilai "admin123"
AND penguji menekan tombol dengan teks "Login" atau "Masuk"
THEN halaman harus dialihkan ke dashboard utama
AND sistem menampilkan toast notifikasi "Berhasil masuk! Selamat datang, Ahmad Fauzi"
AND elemen navigasi "Dashboard" dan "Inventory" harus terlihat di layar
```

### Skenario 2: Tambah Produk Baru oleh Admin (Manajemen Inventaris)
```gherkin
GIVEN penguji sudah login sebagai Admin dan berada di Dashboard
WHEN penguji mengklik menu navigasi berlabel "Inventory" atau "Stok Barang"
AND penguji mengklik tombol "+ Tambah Produk"
AND penguji mengisi form input sebagai berikut:
    | Field | Value |
    | Nama Produk | Susu UHT Frisian Flag 1L |
    | SKU | MN-FF-1L |
    | Kategori | Minuman Kemasan (cat-3) |
    | Harga Beli (Modal) | 14000 |
    | Harga Jual | 18500 |
    | Stok Awal | 20 |
    | Batas Minimum Stok | 5 |
AND penguji menekan tombol "Simpan Produk"
THEN pop-up form tertutup
AND produk "Susu UHT Frisian Flag 1L" muncul di baris tabel inventaris
AND stok tercatat sebanyak "20"
```

### Skenario 3: Transaksi Penjualan Sederhana oleh Kasir (Tunai / Cash)
```gherkin
GIVEN penguji login sebagai Kasir menggunakan username "budi_kasir" dan password "kasir123"
WHEN penguji berada di halaman transaksi POS (Kasir)
AND penguji mengklik produk "Beras Pandan Wangi premium 5kg" sebanyak 1 kali
AND penguji mengklik produk "Indomie Goreng Spesial" sebanyak 2 kali
AND penguji meninjau keranjang di sebelah kanan layar
AND penguji mengisi input nominal "Uang Dibayar" sebesar "100000"
AND penguji mengklik tombol opsi pembayaran "CASH" atau "TUNAI"
AND penguji menekan tombol "Proses Pembayaran" atau "Selesaikan Transaksi"
THEN modal konfirmasi / Struk Belanja digital muncul di layar
AND nominal "Kembalian" harus terhitung secara akurat sebesar: Rp 100.000 - Grand Total
AND penguji melihat tombol "Transaksi Baru" untuk mereset keranjang
```

### Skenario 4: Validasi Validitas Pembayaran Kurang (Negative Test)
```gherkin
GIVEN penguji berada di halaman transaksi POS dengan produk di keranjang belanja senilai "Rp 50.000"
WHEN penguji mengisi input nominal "Uang Dibayar" dengan nilai "30000" (kurang dari total belanja)
AND penguji mencoba mengklik tombol "Selesaikan Transaksi"
THEN sistem tidak memproses transaksi
AND menampilkan peringatan teks "Uang pembayaran kurang!" atau tombol dinonaktifkan
```

### Skenario 5: Pengurangan Stok Otomatis Pasca Transaksi (Integration Test)
```gherkin
GIVEN penguji mencatat stok awal dari produk "Teh Botol Sosro Kotak 330ml" (misal: 40 pcs)
WHEN penguji melakukan transaksi penjualan "Teh Botol Sosro Kotak 330ml" sebanyak "5 pcs" menggunakan akun Kasir
AND transaksi diselesaikan dengan sukses
AND penguji login kembali menggunakan akun Admin "ahmad_admin"
AND penguji membuka halaman "Inventory"
THEN sisa stok untuk "Teh Botol Sosro Kotak 330ml" di tabel inventaris harus tertera "35" pcs (stok berkurang otomatis)
```

---

## 4. Cara Penguji AI Memeriksa Validitas Data di LocalStorage

Untuk memastikan data tersimpan dengan benar di sisi client (offline-first validation), TestSprite dapat dikonfigurasi untuk mengevaluasi script JavaScript pada konsol browser untuk memeriksa skema LocalStorage pasca-transaksi:

```javascript
// 1. Validasi keberadaan user aktif dalam session
const session = JSON.parse(localStorage.getItem('pos_session_user'));
console.assert(session !== null, "User session kosong!");
console.assert(session.role === 'ADMIN' || session.role === 'KASIR', "Role user tidak valid!");

// 2. Validasi stok berkurang di produk lokal
const products = JSON.parse(localStorage.getItem('pos_products'));
const targetProd = products.find(p => p.sku === 'MN-SOS-330');
console.log("Stok produk saat ini di LocalStorage:", targetProd.stock);
```

---
**Penyusun Rencana**: Tim QA TokoElcha (Optimized for TestSprite AI Testing Service)  
**Tahun Rilis**: 2026
