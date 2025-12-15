import pool from "./db.js";

export const ensureTables = async () => {
  await pool.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL,
      reports_to UUID REFERENCES users(id),
      status VARCHAR(20) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS leads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      email VARCHAR(100),
      source VARCHAR(50),
      priority VARCHAR(20),
      stage VARCHAR(50) DEFAULT 'new',
      manager_id UUID REFERENCES users(id),
      teamlead_id UUID REFERENCES users(id),
      salesexecutive_id UUID REFERENCES users(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS lead_assignment_counter (
      role VARCHAR(50) PRIMARY KEY,
      last_assigned INT DEFAULT -1
    );
  `);

  const roles = ["Manager", "Team Lead", "Sales Executive"];
  for (const role of roles) {
    await pool.query(
      `INSERT INTO lead_assignment_counter (role)
       VALUES ($1)
       ON CONFLICT (role) DO NOTHING`,
      [role]
    );
  }

  console.log("✅ Database initialized");
};
