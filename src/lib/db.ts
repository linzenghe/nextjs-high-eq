import type { D1Database } from '@cloudflare/workers-types';

export interface User {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
}

export interface Scenario {
  id: number;
  category: string;
  title: string;
  description: string;
  is_featured: number;
  view_count: number;
  created_at: string;
}

export interface Favorite {
  id: number;
  user_id: number;
  category: string | null;
  user_input: string;
  ai_reply: string;
  created_at: string;
}

export async function getUserByEmail(db: D1Database, email: string): Promise<User | null> {
  return db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<User>();
}

export async function getUserById(db: D1Database, id: number): Promise<User | null> {
  return db.prepare('SELECT id, email, name, created_at FROM users WHERE id = ?').bind(id).first<User>();
}

export async function createUser(
  db: D1Database,
  email: string,
  name: string,
  passwordHash: string,
): Promise<User> {
  const result = await db
    .prepare('INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?) RETURNING *')
    .bind(email, name, passwordHash)
    .first<User>();
  if (!result) throw new Error('Failed to create user');
  return result;
}

export async function getScenarios(
  db: D1Database,
  options: { category?: string; featured?: boolean } = {},
): Promise<Scenario[]> {
  let query = 'SELECT * FROM scenarios';
  const bindings: unknown[] = [];
  const conditions: string[] = [];

  if (options.category) {
    conditions.push('category = ?');
    bindings.push(options.category);
  }
  if (options.featured) {
    conditions.push('is_featured = 1');
  }
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  query += ' ORDER BY view_count DESC';

  const stmt = db.prepare(query);
  const result = await (bindings.length > 0 ? stmt.bind(...bindings) : stmt).all<Scenario>();
  return result.results;
}

export async function getFavoritesByUser(db: D1Database, userId: number): Promise<Favorite[]> {
  const result = await db
    .prepare('SELECT * FROM favorites WHERE user_id = ? ORDER BY created_at DESC')
    .bind(userId)
    .all<Favorite>();
  return result.results;
}

export async function createFavorite(
  db: D1Database,
  userId: number,
  category: string | null,
  userInput: string,
  aiReply: string,
): Promise<Favorite> {
  const result = await db
    .prepare(
      'INSERT INTO favorites (user_id, category, user_input, ai_reply) VALUES (?, ?, ?, ?) RETURNING *',
    )
    .bind(userId, category, userInput, aiReply)
    .first<Favorite>();
  if (!result) throw new Error('Failed to create favorite');
  return result;
}
