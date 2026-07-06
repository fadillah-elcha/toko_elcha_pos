import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { categories, products, users, transactions, transactionDetails } from './src/db/schema.ts';
import { eq, desc } from 'drizzle-orm';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser
  app.use(express.json());

  // --- API ROUTES ---

  // 1. Categories API
  app.get('/api/categories', async (req, res) => {
    try {
      const result = await db.select().from(categories);
      res.json(result);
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
      
      const result = await db.insert(categories)
        .values({ id, name, slug })
        .onConflictDoUpdate({
          target: categories.id,
          set: { name, slug }
        })
        .returning();

      res.json(result[0]);
    } catch (error) {
      console.error('Error saving category:', error);
      res.status(500).json({ error: 'Failed to save category' });
    }
  });

  // 2. Products API
  app.get('/api/products', async (req, res) => {
    try {
      const result = await db.select().from(products);
      res.json(result);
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

      const result = await db.insert(products)
        .values({ id, name, sku, price, costPrice, stock, minStock, categoryId, image })
        .onConflictDoUpdate({
          target: products.id,
          set: { name, sku, price, costPrice, stock, minStock, categoryId, image }
        })
        .returning();

      res.json(result[0]);
    } catch (error) {
      console.error('Error saving product:', error);
      res.status(500).json({ error: 'Failed to save product' });
    }
  });

  app.delete('/api/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await db.delete(products).where(eq(products.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting product:', error);
      res.status(500).json({ error: 'Failed to delete product' });
    }
  });

  // 3. Users API
  app.get('/api/users', async (req, res) => {
    try {
      const result = await db.select().from(users);
      res.json(result);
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

      const result = await db.insert(users)
        .values({ id, name, username, email, password, role, avatar, active: active !== false })
        .onConflictDoUpdate({
          target: users.id,
          set: { name, username, email, password, role, avatar, active: active !== false }
        })
        .returning();

      res.json(result[0]);
    } catch (error) {
      console.error('Error saving user:', error);
      res.status(500).json({ error: 'Failed to save user' });
    }
  });

  // 4. Transactions API
  app.get('/api/transactions', async (req, res) => {
    try {
      const txs = await db.select().from(transactions).orderBy(desc(transactions.date));
      res.json(txs);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  });

  app.get('/api/transaction_details', async (req, res) => {
    try {
      const details = await db.select().from(transactionDetails);
      res.json(details);
    } catch (error) {
      console.error('Error fetching transaction details:', error);
      res.status(500).json({ error: 'Failed to fetch transaction details' });
    }
  });

  app.post('/api/transactions', async (req, res) => {
    try {
      const { transaction, details: items } = req.body;
      if (!transaction || !items || !Array.isArray(items)) {
        return res.status(400).json({ error: 'Invalid checkout parameters' });
      }

      // Execute inside a SQL transaction to ensure consistency
      await db.transaction(async (tx) => {
        // Insert main transaction
        await tx.insert(transactions).values({
          id: transaction.id,
          invoiceNo: transaction.invoiceNo,
          date: transaction.date,
          cashierId: transaction.cashierId,
          cashierName: transaction.cashierName,
          subtotal: transaction.subtotal,
          discountAmount: transaction.discountAmount,
          total: transaction.total,
          paymentMethod: transaction.paymentMethod,
          amountPaid: transaction.amountPaid,
          change: transaction.change,
        });

        // Insert details and update product inventory stocks
        for (const item of items) {
          await tx.insert(transactionDetails).values({
            id: item.id,
            transactionId: item.transactionId,
            productId: item.productId,
            productName: item.productName,
            price: item.price,
            costPrice: item.costPrice,
            quantity: item.quantity,
            discountPercent: item.discountPercent,
            totalPrice: item.totalPrice,
          });

          // Update stock if product exists
          if (item.productId) {
            const prod = await tx.select().from(products).where(eq(products.id, item.productId)).limit(1);
            if (prod.length > 0) {
              const newStock = Math.max(0, prod[0].stock - item.quantity);
              await tx.update(products)
                .set({ stock: newStock })
                .where(eq(products.id, item.productId));
            }
          }
        }
      });

      res.json({ success: true });
    } catch (error) {
      console.error('Checkout database transaction failed:', error);
      res.status(500).json({ error: 'Failed to record transaction' });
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
