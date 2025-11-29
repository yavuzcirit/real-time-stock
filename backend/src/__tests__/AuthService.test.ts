import { AuthService } from '../services/AuthService';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
  });

  test('should register a new user', async () => {
    const result = await authService.register('testuser', 'password123');
    expect(result).toHaveProperty('userId');
    expect(result).toHaveProperty('token');
    expect(result.userId).toBeTruthy();
    expect(result.token).toBeTruthy();
  });

  test('should not register duplicate user', async () => {
    await authService.register('duplicate', 'password123');
    await expect(authService.register('duplicate', 'password123')).rejects.toThrow('User already exists');
  });

  test('should generate valid token', () => {
    const token = authService.generateToken('user123');
    expect(token).toBeTruthy();
    const decoded = authService.verifyToken(token);
    expect(decoded.userId).toBe('user123');
  });

  test('should verify valid token', () => {
    const token = authService.generateToken('user123');
    const decoded = authService.verifyToken(token);
    expect(decoded.userId).toBe('user123');
  });

  test('should throw error for invalid token', () => {
    expect(() => {
      authService.verifyToken('invalid-token');
    }).toThrow('Invalid token');
  });
});

