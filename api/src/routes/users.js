import { Router } from 'express';
import { pool } from '../db/client.js';
import { requireUser, requireRole } from '../lib/auth.js';
import { wrap } from '../lib/wrap.js';

export const usersRouter = Router();

// Användarlistan med allas e-post: bara för redaktionen.
usersRouter.get(
  '/',
  requireUser,
  requireRole('editor'),
  wrap(async (req, res) => {
    const result = await pool.query('select id, email, display_name, role from users order by id');
    res.json(result.rows);
  }),
);