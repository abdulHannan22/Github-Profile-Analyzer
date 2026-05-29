const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'github_analyzer',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function init() {
  const createTableSQL = `
  CREATE TABLE IF NOT EXISTS profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    bio TEXT,
    company VARCHAR(255),
    blog VARCHAR(255),
    location VARCHAR(255),
    public_repos INT,
    public_gists INT,
    followers INT,
    following INT,
    top_languages JSON,
    github_created_at DATETIME,
    analyzed_at DATETIME,
    raw JSON,
    UNIQUE KEY uq_login (login)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  const conn = await pool.getConnection();
  try {
    await conn.query(createTableSQL);
  } finally {
    conn.release();
  }
}

async function upsertProfile(profile) {
  const sql = `
  INSERT INTO profiles
    (login, name, bio, company, blog, location, public_repos, public_gists, followers, following, top_languages, github_created_at, analyzed_at, raw)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
    name=VALUES(name), bio=VALUES(bio), company=VALUES(company), blog=VALUES(blog), location=VALUES(location),
    public_repos=VALUES(public_repos), public_gists=VALUES(public_gists), followers=VALUES(followers), following=VALUES(following),
    top_languages=VALUES(top_languages), github_created_at=VALUES(github_created_at), analyzed_at=VALUES(analyzed_at), raw=VALUES(raw)
  `;

  const params = [
    profile.login,
    profile.name || null,
    profile.bio || null,
    profile.company || null,
    profile.blog || null,
    profile.location || null,
    profile.public_repos || 0,
    profile.public_gists || 0,
    profile.followers || 0,
    profile.following || 0,
    JSON.stringify(profile.top_languages || {}),
    profile.github_created_at ? new Date(profile.github_created_at) : null,
    new Date(),
    JSON.stringify(profile.raw || {})
  ];

  const [result] = await pool.query(sql, params);
  // Fetch the stored row
  const [[row]] = await pool.query('SELECT * FROM profiles WHERE login = ?', [profile.login]);
  return row;
}

async function getAllProfiles() {
  const [rows] = await pool.query('SELECT * FROM profiles ORDER BY analyzed_at DESC');
  return rows;
}

async function getProfileByLogin(login) {
  const [rows] = await pool.query('SELECT * FROM profiles WHERE login = ? LIMIT 1', [login]);
  return rows[0];
}

module.exports = {
  pool,
  init,
  upsertProfile,
  getAllProfiles,
  getProfileByLogin
};
