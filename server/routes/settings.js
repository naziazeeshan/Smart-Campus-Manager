import { Router } from 'express';
import Setting from '../models/Setting.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../utils/helpers.js';
import { mailEnabled } from '../utils/mailer.js';

const router = Router();

const getSettings = async () => (await Setting.findOne()) || (await Setting.create({}));

// Public (no login): used by the landing, login and register pages
router.get('/public', asyncHandler(async (req, res) => {
  const s = await getSettings();
  res.json({ institutionName: s.institutionName, allowRegistration: s.allowRegistration !== false, resetEnabled: mailEnabled() });
}));

router.use(protect);

router.get('/', asyncHandler(async (req, res) => res.json(await getSettings())));

router.put('/', authorize('admin'), asyncHandler(async (req, res) => {
  const s = await getSettings();
  ['institutionName', 'address', 'phone', 'email', 'academicYear', 'currency', 'attendanceThreshold', 'allowRegistration'].forEach((k) => {
    if (req.body[k] !== undefined) s[k] = req.body[k] === '' ? undefined : req.body[k];
  });
  await s.save();
  res.json(s);
}));

export default router;
