import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { validateBody } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimits.js';
import { requireAdmin, signAuthToken } from '../middleware/auth.js';
import { loginSchema } from '../validation/schemas.js';

const router = Router();

// Strictly NO public admin registration endpoint.
router.post('/login', authLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;
    const admin = await Admin.findOne({ email }).select('+passwordHash');
    if (!admin || !admin.isActive) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAuthToken({ sub: admin._id, role: admin.role, scope: 'ADMIN' });
    return res.json({ token, admin: admin.toJSON() });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAdmin(), (req, res) => {
  res.json({ admin: req.admin.toJSON() });
});

export default router;
