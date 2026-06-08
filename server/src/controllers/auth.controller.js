// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\controllers\auth.controller.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Organization = require('../models/Organization');
const emailService = require('../services/email.service');

const generateTokens = (user) => {
  const payload = { userId: user._id, role: user.role, organizationId: user.organizationId };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '15m' });
  const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' });
  return { accessToken, refreshToken };
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, companyName } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: { message: 'Email already registered' } });

    const organization = new Organization({ companyName });
    await organization.save();

    const user = new User({
      name,
      email,
      password,
      role: 'org_admin',
      organizationId: organization._id,
      isEmailVerified: process.env.NODE_ENV !== 'production',
    });
    await user.save();

    const verifyToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });
    await emailService.sendVerificationEmail(user.email, verifyToken);

    const { accessToken, refreshToken } = generateTokens(user);
    
    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
    user.refreshTokens.push({ token: refreshToken, expiresAt });
    await user.save();

    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Strict' });
    res.status(201).json({ accessToken, user: { id: user._id, name, email, role: user.role, organizationId: user.organizationId } });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: { message: 'Invalid credentials' } });

    if (!user.isEmailVerified) {
      if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({ error: { message: 'Please verify your email first' } });
      } else {
        user.isEmailVerified = true;
        await user.save();
      }
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: { message: 'Invalid credentials' } });

    const { accessToken, refreshToken } = generateTokens(user);
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    user.refreshTokens.push({ token: refreshToken, expiresAt });
    await user.save();

    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Strict' });
    res.json({ accessToken, user: { id: user._id, name: user.name, email: user.email, role: user.role, organizationId: user.organizationId } });
  } catch (error) {
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ error: { message: 'No refresh token' } });

    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(401).json({ error: { message: 'Invalid token' } });

    const tokenExists = user.refreshTokens.some(rt => rt.token === token && rt.expiresAt > new Date());
    if (!tokenExists) return res.status(401).json({ error: { message: 'Invalid or expired refresh token' } });

    // Rotate
    user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== token);
    const { accessToken, refreshToken } = generateTokens(user);
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    user.refreshTokens.push({ token: refreshToken, expiresAt });
    await user.save();

    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Strict' });
    res.json({ accessToken });
  } catch (error) {
    res.status(401).json({ error: { message: 'Invalid token' } });
  }
};

exports.logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      const decoded = jwt.decode(token);
      if (decoded && decoded.userId) {
        await User.findByIdAndUpdate(decoded.userId, {
          $pull: { refreshTokens: { token } }
        });
      }
    }
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out' });
  } catch (error) {
    next(error);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ message: 'If an account with that email exists, we sent a password reset link.' });

    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
    user.resetPasswordExpiry = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    await emailService.sendPasswordResetEmail(user.email, token);
    res.json({ message: 'If an account with that email exists, we sent a password reset link.' });
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ error: { message: 'Invalid or expired token' } });

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    user.refreshTokens = []; // Revoke all
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
};

exports.verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(400).json({ error: { message: 'Invalid token' } });

    user.isEmailVerified = true;
    await user.save();
    
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/login?verified=true`);
  } catch (error) {
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/login?error=verification_failed`);
  }
};
