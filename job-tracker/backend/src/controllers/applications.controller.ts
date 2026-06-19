import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import pool from '../db/pool';
import {
  Application,
  CreateApplicationDto,
  UpdateApplicationDto,
  ListApplicationsQuery,
  PaginatedResponse,
} from '../types';

export const listApplications = async (
  req: Request<{}, {}, {}, ListApplicationsQuery>,
  res: Response
): Promise<void> => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (status) {
      conditions.push(`status = $${paramIndex++}`);
      values.push(status);
    }

    if (search) {
      conditions.push(`(company_name ILIKE $${paramIndex} OR job_title ILIKE $${paramIndex})`);
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM applications ${whereClause}`,
      values
    );
    const total = parseInt(countResult.rows[0].count, 10);

    const dataResult = await pool.query<Application>(
      `SELECT * FROM applications ${whereClause} ORDER BY applied_date DESC, created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, Number(limit), offset]
    );

    const response: PaginatedResponse<Application> = {
      data: dataResult.rows,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };

    res.json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getApplication = async (
  req: Request<{ id: string }>,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await pool.query<Application>('SELECT * FROM applications WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createApplication = async (
  req: Request<{}, {}, CreateApplicationDto>,
  res: Response
): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const { company_name, job_title, job_type, status, applied_date, notes } = req.body;

    const result = await pool.query<Application>(
      `INSERT INTO applications (company_name, job_title, job_type, status, applied_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [company_name, job_title, job_type, status, applied_date, notes || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateApplication = async (
  req: Request<{ id: string }, {}, UpdateApplicationDto>,
  res: Response
): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const { id } = req.params;
    const updates = req.body;

    const fields = Object.entries(updates)
      .filter(([, v]) => v !== undefined)
      .map(([k], i) => `${k} = $${i + 2}`);

    if (fields.length === 0) {
      res.status(400).json({ error: 'No fields to update' });
      return;
    }

    const values = Object.values(updates).filter((v) => v !== undefined);

    const result = await pool.query<Application>(
      `UPDATE applications SET ${fields.join(', ')} WHERE id = $1 RETURNING *`,
      [id, ...values]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteApplication = async (
  req: Request<{ id: string }>,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM applications WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
