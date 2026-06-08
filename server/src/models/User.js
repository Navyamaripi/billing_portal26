// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\models\User.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { Schema } = mongoose;

/**
 * User Schema
 */
const UserSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 8 },
  role: { 
    type: String, 
    enum: ['super_admin','org_admin','billing_manager','employee'],
    default: 'employee' 
  },
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  isEmailVerified: { type: Boolean, default: false },
  refreshTokens: [{ 
    token: String, 
    expiresAt: Date 
  }],
  resetPasswordToken: String,
  resetPasswordExpiry: Date,
}, { timestamps: true });

// Pre-save hook: hash password
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method: compare password
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Indexes
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ organizationId: 1 });

module.exports = mongoose.model('User', UserSchema);
