import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_cloudwatch_dashboard_2026';

export interface UserPayload {
  userId: string;
  email: string;
  role: 'admin' | 'viewer';
}

export interface AuthenticatedRequest extends Request {
  user?: UserPayload;
}

export const generateToken = (payload: UserPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
};

export const authenticateJWT = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    // For convenience in public demo mode, attach default admin user if no token header passed
    req.user = { userId: 'demo-admin', email: 'admin@cloudwatch.io', role: 'admin' };
    return next();
  }

  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as UserPayload;
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized', message: 'Invalid or expired authorization token' });
  }
};

export const requireRole = (role: 'admin' | 'viewer') => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized', message: 'User context not found' });
      return;
    }

    if (role === 'admin' && req.user.role !== 'admin') {
      res.status(403).json({
        error: 'Forbidden',
        message: 'Insufficient privileges. Admin role is required for this operation.',
      });
      return;
    }

    next();
  };
};
