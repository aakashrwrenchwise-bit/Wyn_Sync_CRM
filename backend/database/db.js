//server db connection
// import pkg from 'pg';
// import dotenv from 'dotenv';
// dotenv.config();

// const { Pool } = pkg;

// const pool = new Pool({
//   user: process.env.PG_USER,
//   host: process.env.PG_HOST,
//   database: process.env.PG_DATABASE,
//   password: process.env.PG_PASSWORD,
//   port: process.env.PG_PORT,
//   ssl: { rejectUnauthorized: false } // ✅ required for cloud databases
// });

// pool.connect()
//   .then(() => console.log('✅ Connected to Cloud PostgreSQL'))
//   .catch(err => console.error('❌ Connection failed:', err));

// export default pool;



//local db connection
import pkg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
import env from 'dotenv';

const { Pool } = pkg;

const pool = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
  ssl: false // since you're using local PostgreSQL
});
console.log("PG_USER:", process.env.PG_USER);
console.log("PG_PASSWORD TYPE:", typeof process.env.PG_PASSWORD);
console.log("PG_PASSWORD VALUE:", process.env.PG_PASSWORD);
console.log("PG_DATABASE:",process.env.PG_DATABASE)


pool.connect()
  .then(() => console.log('✅ Connected to PostgreSQL'))
  .catch(err => console.error('❌ Connection failed:', err));

export default pool;