import express, { Request, Response } from 'express';
import mysql, { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import bcrypt from 'bcrypt';
import cors from 'cors';

const app = express();
app.use(express.json());
app.use(cors());

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'T5a?08VO43TMb4APdcFB',
  database: 'mysql',
});

interface LoginBody {
  username: string;
  password: string;
}

interface UserRow extends RowDataPacket {
  username: string;
  password_hash: string;
}

app.post('/api/login', async (req: Request<{}, {}, LoginBody>, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  try {
    const [rows] = await pool.execute<UserRow[]>(
      'SELECT username, password_hash FROM users WHERE username = ?',
      [username]
    );

    const user = rows[0];

    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log(Object.keys(user), user.password_hash);

    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({ success: true, user: { username: user.username } });
  } catch (err : any) {
    console.error(err);
    res.status(500).json({ error: 'Server error', code: err.code, message: err.message });
  }
});

app.post('/api/register', async (req: Request<{}, {}, LoginBody>, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  if (username.length < 3 || username.length > 50) {
    return res.status(400).json({ error: 'Username must be 3-50 characters' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  try {
    // Check if the username is already taken
    const [existing] = await pool.execute<UserRow[]>(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (existing.length > 0) {
      return res.status(409).json({ error: 'Username already taken' });
    }

    // Hash the password, never store it as plain text
    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.execute<ResultSetHeader>(
      'INSERT INTO users (username, password_hash) VALUES (?, ?)',
      [username, passwordHash]
    );

    res.status(201).json({
      success: true,
      user: { username },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));