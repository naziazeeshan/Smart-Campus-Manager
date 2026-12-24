import { Router } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Setting from '../models/Setting.js';
import { mailEnabled, sendMail } from '../utils/mailer.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler, httpError } from '../utils/helpers.js';

const router = Router();
const sign = (u) =>
  jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// Public registration always creates a STUDENT account.
// Admin/Teacher accounts are created by an admin from the Users page.
router.post('/register', asyncHandler(async (req, res) => {
  const settings = await Setting.findOne();
  if (settings && settings.allowRegistration === false) {
    throw httpError(403, 'Registration is closed. Please contact your institution administrator.');
  }
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  if (password.length < 8) throw httpError(400, 'Password must be at least 8 characters');
  if (await User.findOne({ email })) throw httpError(409, 'This email is already registered');
  const user = await User.create({ name, email, password, role: 'student' });
  res.status(201).json({ token: sign(user), user });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw httpError(401, 'Invalid email or password');
  if (!user.isActive) throw httpError(403, 'Your account is deactivated. Contact the administrator.');
  res.json({ token: sign(user), user });
}));

const hashToken = (t) => crypto.createHash('sha256').update(t).digest('hex');
const appUrl = () => (process.env.APP_URL || (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0]).replace(/\/$/, '');

// Forgot password: emails a link that is valid for 30 minutes (needs SMTP settings in .env)
router.post('/forgot', asyncHandler(async (req, res) => {
  if (!mailEnabled()) throw httpError(503, 'Password reset by email is not available. Please contact the administrator.');
  const email = String(req.body.email || '').trim().toLowerCase();
  const generic = { message: 'If this email is registered, a reset link has been sent to it.' };
  const user = await User.findOne({ email });
  if (!user || !user.isActive) return res.json(generic);
  const token = crypto.randomBytes(32).toString('hex');
  await User.updateOne({ _id: user._id }, { resetTokenHash: hashToken(token), resetTokenExpires: new Date(Date.now() + 30 * 60 * 1000) });
  const link = `${appUrl()}/reset-password/${token}`;
  try {
    await sendMail({
      to: user.email,
      subject: 'Reset your password',
      text: `Hello ${user.name},\n\nUse this link to set a new password (valid for 30 minutes):\n${link}\n\nIf you did not ask for this, you can ignore this email.`,
      html: `<p>Hello ${user.name},</p><p>Use this link to set a new password (valid for 30 minutes):</p><p><a href="${link}">${link}</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
    });
  } catch (err) {
    console.error('Reset email failed:', err.message);
  }
  res.json(generic);
}));

router.post('/reset/:token', asyncHandler(async (req, res) => {
  const password = String(req.body.password || '');
  if (password.length < 8) throw httpError(400, 'Password must be at least 8 characters');
  const user = await User.findOne({
    resetTokenHash: hashToken(String(req.params.token)),
    resetTokenExpires: { $gt: new Date() },
  }).select('+resetTokenHash +resetTokenExpires');
  if (!user) throw httpError(400, 'This reset link is invalid or has expired.');
  user.password = password;
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. You can now sign in.' });
}));

router.get('/me', protect, (req, res) => res.json(req.user));

router.put('/password', protect, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || String(newPassword).length < 8) throw httpError(400, 'New password must be at least 8 characters');
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(String(currentPassword || '')))) throw httpError(400, 'Current password is incorrect');
  user.password = String(newPassword);
  await user.save();
  res.json({ message: 'Password updated' });
}));

export default router;
