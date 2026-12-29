// Business rules shared by models and controllers.

const ROLES = ['customer', 'staff', 'owner'];

const CATEGORIES = [
  'Laptop Skins',
  'Stickers',
  'Phone & Tablet Skins',
  'Vehicle Decals',
  'Corporate Branding',
  'Repair & Cleaning',
];

const FINISHES = ['Matte', 'Gloss', 'Carbon Fibre', 'Brushed Metal', 'Transparent'];

const FULFILMENT = ['Pickup', 'Delivery']; // Delivery = cash on delivery

// A request moves: Requested → Quoted → Confirmed → In Progress → Ready → Completed
const ORDER_STATUSES = ['Requested', 'Quoted', 'Confirmed', 'In Progress', 'Ready', 'Completed', 'Cancelled'];

// What the SHOP (staff/owner) may change a status to. Quoting and accepting have their own routes.
const STAFF_TRANSITIONS = {
  Requested: ['Cancelled'],
  Quoted: ['Cancelled'],
  Confirmed: ['In Progress', 'Cancelled'],
  'In Progress': ['Ready'],
  Ready: ['Completed'],
  Completed: [],
  Cancelled: [],
};

const STOCK_TYPES = ['Vinyl', 'Laminate', 'Sticker Paper', 'Screen Protector', 'Tool', 'Other'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PK_MOBILE_REGEX = /^03\d{2}-?\d{7}$/; // 03XX-XXXXXXX or 03XXXXXXXXX
// At least 8 characters with a letter and a digit
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const MAX_REFERENCE_IMAGE_BYTES = 400 * 1024; // customer's photo of the device/design

module.exports = {
  ROLES,
  CATEGORIES,
  FINISHES,
  FULFILMENT,
  ORDER_STATUSES,
  STAFF_TRANSITIONS,
  STOCK_TYPES,
  EMAIL_REGEX,
  PK_MOBILE_REGEX,
  PASSWORD_REGEX,
  MAX_REFERENCE_IMAGE_BYTES,
};
