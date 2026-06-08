// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\controllers\user.controller.js
const User = require('../models/User');
const Organization = require('../models/Organization');
const emailService = require('../services/email.service');
const crypto = require('crypto');

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find({ ...req.tenantQuery }).select('-password -refreshTokens');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

exports.inviteUser = async (req, res, next) => {
  try {
    const { email, role, name } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: { message: 'Email already registered' } });

    // Generate a random temporary password
    const tempPassword = crypto.randomBytes(8).toString('hex');

    const user = new User({
      name,
      email,
      password: tempPassword,
      role,
      organizationId: req.tenantId,
      isEmailVerified: true // Invites might be auto-verified
    });
    
    // Set them up to reset password immediately
    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
    user.resetPasswordExpiry = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
    
    await user.save();

    const url = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
    const organization = await Organization.findById(req.tenantId);

    await emailService.sendEmail({
      to: email,
      subject: `You have been invited to join ${organization.companyName}`,
      html: `
        <p>Hello ${name},</p>
        <p>You have been invited to join <strong>${organization.companyName}</strong> on SaaS Billing.</p>
        <p>Please click <a href="${url}">here</a> to set your password and access your account.</p>
      `
    });

    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.refreshTokens;
    delete userResponse.resetPasswordToken;

    res.status(201).json({ message: 'User invited', user: userResponse });
  } catch (error) {
    next(error);
  }
};

exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    
    // Cannot change own role
    if (req.user.userId === req.params.id) {
      return res.status(400).json({ error: { message: 'Cannot change your own role' } });
    }

    const user = await User.findOneAndUpdate(
      { _id: req.params.id, ...req.tenantQuery },
      { role },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) return res.status(404).json({ error: { message: 'User not found' } });
    
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.user.userId === req.params.id) {
      return res.status(400).json({ error: { message: 'Cannot delete yourself' } });
    }

    const user = await User.findOneAndDelete({ _id: req.params.id, ...req.tenantQuery });
    if (!user) return res.status(404).json({ error: { message: 'User not found' } });
    
    res.json({ message: 'User removed' });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select('-password -refreshTokens');
    if (!user) return res.status(404).json({ error: { message: 'User not found' } });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.updateMe = async (req, res, next) => {
  try {
    const { name, password } = req.body;
    const user = await User.findById(req.user.userId);
    
    if (name) user.name = name;
    if (password) user.password = password; // pre-save hook will hash it
    
    await user.save();
    
    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.refreshTokens;
    
    res.json(userResponse);
  } catch (error) {
    next(error);
  }
};
