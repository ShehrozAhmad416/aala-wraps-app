// npm run seed — fills the database with the starting catalogue, stock and the owner login.
// Safe to run again: it replaces services, designs and stock, and keeps customers and orders.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Service = require('./models/Service');
const Design = require('./models/Design');
const StockItem = require('./models/StockItem');
const { PASSWORD_REGEX } = require('./config/constants');
const { services, designs, stock } = require('./data/seedData');

(async () => {
  const email = (process.env.OWNER_EMAIL || 'owner@aalawraps.pk').toLowerCase();
  const password = process.env.OWNER_PASSWORD;
  if (!password || !PASSWORD_REGEX.test(password)) {
    console.error('Set OWNER_PASSWORD in .env (8+ characters with a letter and a number) before seeding.');
    process.exit(1);
  }
  await connectDB();
  await Promise.all([Service.deleteMany({}), Design.deleteMany({}), StockItem.deleteMany({})]);
  await Service.insertMany(services);
  await Design.insertMany(designs);
  await StockItem.insertMany(stock);

  let owner = await User.findOne({ email }).select('+password');
  if (!owner) owner = new User({ name: 'AALA Wraps Owner', email, phone: '0300-5136774', role: 'owner' });
  owner.role = 'owner';
  owner.password = password; // hashed by the pre('save') hook
  await owner.save();

  console.log(`Seeded ${services.length} services, ${designs.length} designs, ${stock.length} stock items.`);
  console.log(`Owner login: ${email} (password from OWNER_PASSWORD)`);
  await mongoose.disconnect();
})();
