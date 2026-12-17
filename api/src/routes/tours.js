import { Router } from 'express';
import { pool } from '../db/client.js';
import { requireUser } from '../lib/auth.js';
import { wrap } from '../lib/wrap.js';
import { validate } from '../lib/validate.js';
import { createTourSchema, updateTourSchema, idParam } from '../lib/schemas.js';

export const toursRouter = Router();

// Ingen GET / här: turlistan hämtas med GraphQL (tours), som bara lämnar ut det schemat tillåter.
// Den gamla REST-listan skickade hela användarraden, med e-post och password_hash, utan inloggning.
toursRouter.get(
  '/latest',
  wrap(async (req, res) => {
    const result = await pool.query('select * from tours order by started_at desc limit 5');
    res.json(result.rows);
  }),
);

toursRouter.get(
  '/:id',
  wrap(async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    if (!id.success) return res.status(400).json({ error: 'ogiltigt id' });
    const tour = await pool.query('select * from tours where id = $1', [id.data]);
    if (!tour.rows[0]) return res.status(404).json({ error: 'hittades inte' });
    const logs = await pool.query('select * from tour_logs where tour_id = $1 order by recorded_at', [id.data]);
    const photos = await pool.query('select * from photos where tour_id = $1', [id.data]);
    res.json({ ...tour.rows[0], logs: logs.rows, photos: photos.rows });
  }),
);

toursRouter.post(
  '/',
  requireUser,
  validate(createTourSchema),
  wrap(async (req, res) => {
    const { title, guideId, startedAt, distanceM, notes } = req.body;
    const result = await pool.query(
      `insert into tours (user_id, guide_id, title, started_at, distance_m, notes)
       values ($1,$2,$3,$4,$5,$6) returning *`,
      [req.user.id, guideId ?? null, title, startedAt, distanceM, notes ?? null],
    );
    res.status(201).json(result.rows[0]);
  }),
);

// Redigera titel och anteckningar i efterhand. Bara inloggade – appen visar knappen på ens egna turer.
toursRouter.patch(
  '/:id',
  requireUser,
  validate(updateTourSchema),
  wrap(async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    if (!id.success) return res.status(400).json({ error: 'ogiltigt id' });
    const tour = await pool.query('select id, user_id from tours where id = $1', [id.data]);
    if (!tour.rows[0]) return res.status(404).json({ error: 'hittades inte' });
    if (tour.rows[0].user_id !== req.user.id && req.user.role !== 'editor') {
      return res.status(403).json({ error: 'inte din tur' });
    }
    const { title, notes } = req.body;
    const result = await pool.query(
      `update tours set title = coalesce($1, title), notes = case when $2::boolean then $3 else notes end
       where id = $4 returning *`,
      [title ?? null, notes !== undefined, notes ?? null, id.data],
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'hittades inte' });
    res.json(result.rows[0]);
  }),
);

// M8 (A01, Broken Access Control): förut kunde vem som helst ta bort vilken tur som helst –
// ingen token, ingen kontroll av vems turen är. Nu: inloggad, och turen ska vara din (eller du
// är redaktör). Kontrollen görs mot raden i databasen, aldrig mot något klienten påstår.
toursRouter.delete(
  '/:id',
  requireUser,
  wrap(async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    if (!id.success) return res.status(400).json({ error: 'ogiltigt id' });
    const tour = await pool.query('select id, user_id from tours where id = $1', [id.data]);
    if (!tour.rows[0]) return res.status(404).json({ error: 'hittades inte' });
    if (tour.rows[0].user_id !== req.user.id && req.user.role !== 'editor') {
      return res.status(403).json({ error: 'inte din tur' });
    }
    await pool.query('delete from tour_logs where tour_id = $1', [id.data]);
    await pool.query('delete from photos where tour_id = $1', [id.data]);
    await pool.query('delete from tours where id = $1', [id.data]);
    res.json({ ok: true });
  }),
);
