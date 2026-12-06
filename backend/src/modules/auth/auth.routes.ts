import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { pool } from '../../config/db';
import { authenticateJWT, AuthenticatedRequest } from '../../middlewares/authMiddleware';

const router = Router();

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'worksphere_access_secret_key_2026';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'worksphere_refresh_secret_key_2026';

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function generateTokens(user: { id: string; email: string; is_platform_admin: boolean }) {
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email, isPlatformAdmin: user.is_platform_admin },
    ACCESS_SECRET,
    { expiresIn: '15m' }
  );
  const refreshToken = jwt.sign({ userId: user.id }, REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  organizationName: z.string().min(2),
});

// POST /api/v1/auth/register
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { name, email, password, organizationName } = parsed.data;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const existing = await client.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      await client.query('ROLLBACK');
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRes = await client.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
       RETURNING id, name, email, is_platform_admin`,
      [name, email, passwordHash]
    );
    const user = userRes.rows[0];

    const slug = `${organizationName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const orgRes = await client.query(
      `INSERT INTO organizations (name, slug, plan) VALUES ($1, $2, 'FREE') RETURNING id, name, slug, plan`,
      [organizationName, slug]
    );
    const org = orgRes.rows[0];

    await client.query(
      `INSERT INTO memberships (user_id, organization_id, role) VALUES ($1, $2, 'ORG_OWNER')`,
      [user.id, org.id]
    );

    const { accessToken, refreshToken } = generateTokens(user);
    const familyId = uuidv4();
    await client.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, family_id, expires_at)
       VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')`,
      [user.id, hashToken(refreshToken), familyId]
    );

    await client.query('COMMIT');
    res.status(201).json({ user, organization: org, accessToken, refreshToken });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  } finally {
    client.release();
  }
});

// POST /api/v1/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  try {
    const userRes = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = userRes.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const membershipsRes = await pool.query(
      `SELECT m.role, o.id, o.name, o.slug, o.plan
       FROM memberships m JOIN organizations o ON m.organization_id = o.id
       WHERE m.user_id = $1`,
      [user.id]
    );

    const { accessToken, refreshToken } = generateTokens(user);
    const familyId = uuidv4();
    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, family_id, expires_at)
       VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')`,
      [user.id, hashToken(refreshToken), familyId]
    );

    res.json({
      user: { id: user.id, name: user.name, email: user.email, isPlatformAdmin: user.is_platform_admin },
      organizations: membershipsRes.rows,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/v1/auth/refresh (Token Rotation + Reuse Detection)
router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(400).json({ error: 'Refresh token is required' });
    return;
  }

  try {
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET) as { userId: string };
    const tokenHash = hashToken(refreshToken);

    const tokenRes = await pool.query('SELECT * FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);
    const storedToken = tokenRes.rows[0];

    if (!storedToken) {
      res.status(401).json({ error: 'Refresh token not recognized' });
      return;
    }

    // Reuse detection: If an already revoked token is reused, revoke entire token family!
    if (storedToken.is_revoked) {
      await pool.query('UPDATE refresh_tokens SET is_revoked = TRUE WHERE family_id = $1', [
        storedToken.family_id,
      ]);
      res.status(403).json({ error: 'Refresh token reuse detected. Session family revoked.' });
      return;
    }

    // Revoke current token and issue rotated pair
    await pool.query('UPDATE refresh_tokens SET is_revoked = TRUE WHERE id = $1', [storedToken.id]);

    const userRes = await pool.query('SELECT * FROM users WHERE id = $1', [decoded.userId]);
    const user = userRes.rows[0];
    const tokens = generateTokens(user);

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, family_id, expires_at)
       VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')`,
      [user.id, hashToken(tokens.refreshToken), storedToken.family_id]
    );

    res.json(tokens);
  } catch {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});

// POST /api/v1/auth/logout
router.post('/logout', authenticateJWT, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await pool.query('UPDATE refresh_tokens SET is_revoked = TRUE WHERE token_hash = $1', [
      hashToken(refreshToken),
    ]);
  }
  res.json({ message: 'Logged out successfully' });
});

export default router;