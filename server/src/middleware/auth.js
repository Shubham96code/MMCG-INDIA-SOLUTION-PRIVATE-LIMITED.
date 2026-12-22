import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { PortalUser } from '../models/PortalUser.js';

export function signAuthToken({ sub, role, scope }) {
  return jwt.sign({ sub: String(sub), role, scope }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function extractBearer(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

export function normalizePortalRole(role) {
  if (role === 'STUDENT' || role === 'CANDIDATE') return 'CANDIDATE';
  if (role === 'INDUSTRY' || role === 'EMPLOYER') return 'EMPLOYER';
  return role;
}

export function portalRoleMatches(userRole, allowedRoles = []) {
  if (allowedRoles.length === 0) return true;
  const normalizedUser = normalizePortalRole(userRole);
  return allowedRoles.some(
    (allowed) => allowed === userRole || normalizePortalRole(allowed) === normalizedUser
  );
}

/**
 * Enforces authenticated Admin CRM session AND backend RBAC role whitelist.
 * Strictly rejects Portal user tokens with 403 Forbidden.
 */
export function requireAdmin(...allowedRoles) {
  return async (req, res, next) => {
    try {
      const token = extractBearer(req);
      if (!token) {
        return res.status(401).json({ message: 'Authentication required.' });
      }
      const decoded = jwt.verify(token, env.jwtSecret);
      if (decoded.scope !== 'ADMIN') {
        return res.status(403).json({ message: 'Administrator access required.' });
      }
      const admin = await Admin.findById(decoded.sub);
      if (!admin || !admin.isActive) {
        return res.status(401).json({ message: 'Administrator account is inactive or unavailable.' });
      }
      if (allowedRoles.length > 0 && !allowedRoles.includes(admin.role)) {
        return res.status(403).json({ message: 'You do not have permission for this action.' });
      }
      req.admin = admin;
      return next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired authentication token.' });
    }
  };
}

/**
 * Enforces authenticated Candidate or Employer Portal session AND role isolation.
 * Treats legacy STUDENT <-> CANDIDATE and INDUSTRY <-> EMPLOYER equivalently.
 * Strictly rejects Admin CRM tokens from portal mutation routes.
 */
export function requirePortal(...allowedRoles) {
  return async (req, res, next) => {
    try {
      const token = extractBearer(req);
      if (!token) {
        return res.status(401).json({ message: 'Portal sign-in required.' });
      }
      const decoded = jwt.verify(token, env.jwtSecret);
      if (decoded.scope !== 'PORTAL') {
        return res.status(403).json({ message: 'Portal account access required.' });
      }
      const user = await PortalUser.findById(decoded.sub);
      if (!user || user.accountStatus !== 'ACTIVE') {
        return res.status(401).json({ message: 'Portal account is suspended or unavailable.' });
      }
      if (!portalRoleMatches(user.role, allowedRoles)) {
        return res.status(403).json({
          message: `This resource is restricted to ${allowedRoles.join(' / ')} accounts.`,
        });
      }
      req.portalUser = user;
      return next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired portal token.' });
    }
  };
}

/**
 * Optional auth helper so public submissions made by logged-in portal users
 * automatically link to their portal account.
 */
export async function optionalPortalAuth(req, _res, next) {
  try {
    const token = extractBearer(req);
    if (!token) return next();
    const decoded = jwt.verify(token, env.jwtSecret);
    if (decoded.scope === 'PORTAL') {
      const user = await PortalUser.findById(decoded.sub);
      if (user && user.accountStatus === 'ACTIVE') {
        req.portalUser = user;
      }
    }
  } catch {
    // Ignore invalid optional token
  }
  return next();
}
