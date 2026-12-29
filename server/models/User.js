const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ROLES, EMAIL_REGEX, PK_MOBILE_REGEX } = require('../config/constants');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Email is not valid'],
    },
    phone: { type: String, trim: true, match: [PK_MOBILE_REGEX, 'Phone must look like 03XX-XXXXXXX'] },
    // select: false → never returned by queries unless asked for explicitly
    password: { type: String, required: [true, 'Password is required'], minlength: 8, select: false },
    role: { type: String, enum: { values: ROLES, message: 'Invalid role' }, default: 'customer' },
    isActive: { type: Boolean, default: true }, // owner can switch a staff login off
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Design' }],
    // Brute-force protection: lock the account for 15 minutes after 5 wrong passwords
    failedLogins: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, default: null, select: false },
  },
  { timestamps: true },
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, await bcrypt.genSalt(10));
});

userSchema.methods.matchPassword = function matchPassword(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.failedLogins;
    delete ret.lockUntil;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
