import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRY = '7d';

interface User {
  id: string;
  username: string;
  password: string;
}

const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    password: '$2a$10$MNMMInqcquyHP6pp9AmtJuFcZ.roD8YPYuKpJMxFNJSmBrzMCoSO2'
  },
  {
    id: '2',
    username: 'user',
    password: '$2a$10$MNMMInqcquyHP6pp9AmtJuFcZ.roD8YPYuKpJMxFNJSmBrzMCoSO2'
  }
];

export class AuthService {
  async register(username: string, password: string): Promise<{ userId: string; token: string }> {
    const existingUser = mockUsers.find(u => u.username === username);
    if (existingUser) {
      throw new Error('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser: User = {
      id: String(mockUsers.length + 1),
      username,
      password: hashedPassword
    };
    mockUsers.push(newUser);

    const token = this.generateToken(newUser.id);
    return { userId: newUser.id, token };
  }

  async login(username: string, password: string): Promise<{ userId: string; token: string }> {
    const user = mockUsers.find(u => u.username === username);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateToken(user.id);
    return { userId: user.id, token };
  }

  generateToken(userId: string): string {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
  }

  verifyToken(token: string): { userId: string } {
    try {
      return jwt.verify(token, JWT_SECRET) as { userId: string };
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  authenticateToken(token: string): { userId: string } | null {
    try {
      return this.verifyToken(token);
    } catch {
      return null;
    }
  }
}

