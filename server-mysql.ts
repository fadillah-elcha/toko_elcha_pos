import express from 'express';
import path from 'path';
import mysql from 'mysql2/promise';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser
  app.use(express.json());

  // Database Connection Pool to MySQL phpMyAdmin (XAMPP)
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'tokoelcha_pos',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  // Test Connection
  try {
    const connection = await pool.getConnection();
    console.log('✅ Berhasil terhubung ke database MySQL TokoElcha (XAMPP)!');
    connection.release();
  } catch (error: any) {
    console.error('❌ Gagal terhubung ke MySQL! Pastikan Apache & MySQL di XAMPP sudah menyala.', error.message);
  }

  // --- API ROUTES (MySQL Implementation) ---

  // 1. Categories API
  app.get('/api/categories', async (req, res) => {
    try {
      const [rows] = await pool.query('SELECT * FROM categories');
      res.json(rows);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  });

  app.post('/api/categories', async (req, res) => {
    try {
      const { id, name, slug } = req.body;
      if (!id || !name || !slug) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const query = `
        INSERT INTO categories (id, name, slug)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE name = VALUES(name), slug = VALUES(slug)
      `;
      await pool.query(query, [id, name, slug]);
      res.json({ id, name, slug });
    } catch (error) {
      console.error('Error saving category:', error);
      res.status(500).json({ error: 'Failed to save category' });
    }
  });

  // 2. Products API
  app.get('/api/products', async (req, res) => {
    try {
      const [rows] = await pool.query('SELECT * FROM products');
      res.json(rows);
    } catch (error) {
      console.error('Error fetching products:', error);
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  });

  app.post('/api/products', async (req, res) => {
    try {
      const { id, name, sku, price, costPrice, stock, minStock, categoryId, image } = req.body;
      if (!id || !name || !sku || price === undefined || costPrice === undefined || stock === undefined || minStock === undefined || !categoryId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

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
      await pool.query(query, [id, name, sku, price, costPrice, stock, minStock, categoryId, image || null]);
      res.json({ id, name, sku, price, costPrice, stock, minStock, categoryId, image });
    } catch (error) {
      console.error('Error saving product:', error);
      res.status(500).json({ error: 'Failed to save product' });
    }
  });

  app.delete('/api/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM products WHERE id = ?', [id]);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting product:', error);
      res.status(500).json({ error: 'Failed to delete product' });
    }
  });

  // 3. Users API
  app.get('/api/users', async (req, res) => {
    try {
      const [rows]: any = await pool.query('SELECT * FROM users');
      // Map active from TINYINT (1/0) back to Boolean for frontend React compatibility
      const usersList = rows.map((u: any) => ({
        ...u,
        active: u.active === 1
      }));
      res.json(usersList);
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  });

  app.post('/api/users', async (req, res) => {
    try {
      const { id, name, username, email, password, role, avatar, active } = req.body;
      if (!id || !name || !username || !role) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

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
      await pool.query(query, [id, name, username, email || null, password || null, role, avatar || null, activeVal]);
      res.json({ id, name, username, email, role, avatar, active: activeVal === 1 });
    } catch (error) {
      console.error('Error saving user:', error);
      res.status(500).json({ error: 'Failed to save user' });
    }
  });

  // 4. Transactions API
  app.get('/api/transactions', async (req, res) => {
    try {
      const [rows] = await pool.query('SELECT * FROM transactions ORDER BY date DESC');
      res.json(rows);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  });

  app.get('/api/transaction_details', async (req, res) => {
    try {
      const [rows] = await pool.query('SELECT * FROM transaction_details');
      res.json(rows);
    } catch (error) {
      console.error('Error fetching transaction details:', error);
      res.status(500).json({ error: 'Failed to fetch transaction details' });
    }
  });

  app.post('/api/transactions', async (req, res) => {
    const { transaction, details } = req.body;
    if (!transaction || !details || !Array.isArray(details)) {
      return res.status(400).json({ error: 'Invalid checkout parameters' });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Insert main transaction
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

      // Insert details and decrease stock
      for (const item of details) {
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

        // Dec stock
        if (item.productId) {
          const [prodRows]: any = await connection.query('SELECT stock FROM products WHERE id = ? FOR UPDATE', [item.productId]);
          if (prodRows.length > 0) {
            const currentStock = prodRows[0].stock;
            const newStock = Math.max(0, currentStock - item.quantity);
            await connection.query('UPDATE products SET stock = ? WHERE id = ?', [newStock, item.productId]);
          }
        }
      }

      await connection.commit();
      res.json({ success: true });
    } catch (error) {
      await connection.rollback();
      console.error('Checkout database transaction failed:', error);
      res.status(500).json({ error: 'Failed to record transaction' });
    } finally {
      connection.release();
    }
  });

  // --- VITE MIDDLEWARE OR STATIC FILES ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
