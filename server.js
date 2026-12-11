const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = 'blushverse-secret-123';
const DB_FILE = 'db.json';

// Database load / save
let db = { users: [], orders: [], contacts: [] };
if (fs.existsSync(DB_FILE)) {
  db = JSON.parse(fs.readFileSync(DB_FILE));
}
function save() { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }

// Products - Blushverse ke products
const products = [
  { id: 1, name: 'Velvet Matte Lipstick', category: 'Lipstick', price: 499, oldPrice: 999, image: '💄', tag: 'BEST SELLER' },
  { id: 2, name: 'Glow Serum Vitamin C', category: 'Serum', price: 699, oldPrice: 1299, image: '✨', tag: 'TRENDING' },
  { id: 3, name: 'Rose Blush Powder', category: 'Blush', price: 399, oldPrice: 799, image: '🌸', tag: '50% OFF' },
  { id: 4, name: 'Hydra Lip Gloss', category: 'Lipstick', price: 299, oldPrice: 599, image: '💋', tag: 'NEW' },
  { id: 5, name: 'Hyaluronic Serum', category: 'Serum', price: 799, oldPrice: 1499, image: '💧', tag: 'BEST SELLER' },
  { id: 6, name: 'Peach Blush Stick', category: 'Blush', price: 449, oldPrice: 899, image: '🍑', tag: 'TRENDING' }
];

// 1. Sab products dikhao
app.get('/api/products', (req, res) => {
  const search = (req.query.search || '').toLowerCase();
  let result = products;
  if (search) result = products.filter(p => p.name.toLowerCase().includes(search) || p.category.toLowerCase().includes(search));
  res.json(result);
});

// 2. Signup
app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.json({ success: false, message: 'Sab bharo' });
  if (db.users.find(u => u.email === email)) return res.json({ success: false, message: 'Email pehle se hai' });
  const hash = await bcrypt.hash(password, 10);
  const user = { id: Date.now(), name, email, password: hash, isAdmin: email === 'admin@blushverse.com' };
  db.users.push(user); save();
  res.json({ success: true, message: 'Account ban gaya 💗' });
});

// 3. Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email);
  if (!user) return res.json({ success: false, message: 'User nahi mila' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.json({ success: false, message: 'Password galat hai' });
  const token = jwt.sign({ id: user.id, email: user.email, isAdmin: user.isAdmin }, SECRET);
  res.json({ success: true, token, user: { name: user.name, email: user.email, isAdmin: user.isAdmin } });
});

// 4. Order / Contact form save
app.post('/api/order', (req, res) => {
  const order = { id: Date.now(), ...req.body, date: new Date().toLocaleString('en-IN') };
  db.orders.push(order); save();
  res.json({ success: true, message: 'Order mil gaya 💗' });
});

app.post('/api/contact', (req, res) => {
  const c = { id: Date.now(), ...req.body, date: new Date().toLocaleString('en-IN') };
  db.contacts.push(c); save();
  res.json({ success: true, message: 'Message mil gaya' });
});

// 5. Admin - sab data dekho
app.get('/api/admin/all', (req, res) => {
  res.json({ users: db.users.map(u => ({ name: u.name, email: u.email })), orders: db.orders, contacts: db.contacts, totalUsers: db.users.length, totalOrders: db.orders.length });
});

app.get('/', (req, res) => res.json({ message: 'Blushverse Backend is Running 💗' }));

app.listen(5000, () => console.log('Server running on http://localhost:5000'));