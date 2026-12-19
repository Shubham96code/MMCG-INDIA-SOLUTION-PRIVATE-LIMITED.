import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { PortalUser } from '../models/PortalUser.js';
import { validateBody } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimits.js';
import { requirePortal, signAuthToken } from '../middleware/auth.js';
import {
  portalRegisterSchema,
  loginSchema,
  portalProfileUpdateSchema,
} from '../validation/schemas.js';
import { logActivity } from '../services/activityService.js';

const router = Router();

// Public Portal Registration — strictly STUDENT, COLLEGE, or INDUSTRY only (NEVER Admin!)
router.post('/register', authLimiter, validateBody(portalRegisterSchema), async (req, res, next) => {
  try {
    const data = req.validatedBody;
    const existing = await PortalUser.findOne({ email: data.email });
    if (existing) {
      return res.status(409).json({
        message: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await PortalUser.create({
      fullName: data.fullName,
      email: data.email,
      passwordHash,
      role: data.role,
      phone: data.phone || '',
      organizationName: data.organizationName || '',
      location: data.location || '',
      qualification: data.qualification || '',
      industry: data.industry || '',
      skills: data.skills || [],
      lastLoginAt: new Date(),
    });

    const token = signAuthToken({ sub: user._id, role: user.role, scope: 'PORTAL' });

    await logActivity({
      actorType: 'PORTAL_USER',
      actorId: user._id,
      actorName: user.fullName,
      actorRole: user.role,
      action: 'PORTAL_USER_REGISTERED',
      targetType: 'PortalUser',
      targetId: user._id,
      summary: `New ${user.role} portal account created for ${user.fullName}`,
    });

    return res.status(201).json({ token, user: user.toJSON() });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', authLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;
    const user = await PortalUser.findOne({ email }).select('+passwordHash');
    if (!user || user.accountStatus !== 'ACTIVE') {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    user.lastLoginAt = new Date();
    await user.save();

    const token = signAuthToken({ sub: user._id, role: user.role, scope: 'PORTAL' });
    return res.json({ token, user: user.toJSON() });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requirePortal(), async (req, res) => {
  res.json({ user: req.portalUser.toJSON() });
});

router.patch(
  '/profile',
  requirePortal(),
  validateBody(portalProfileUpdateSchema),
  async (req, res, next) => {
    try {
      const updates = req.validatedBody;
      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined) req.portalUser[key] = value;
      });
      await req.portalUser.save();
      res.json({ user: req.portalUser.toJSON(), message: 'Profile updated.' });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
