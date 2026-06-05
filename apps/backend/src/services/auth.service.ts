import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { DatabaseService } from './database.service';
import { User, Building } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '24h';

export class AuthService {
  /**
   * Ensure admin user exists, create if doesn't exist
   */
  static async ensureAdminUser(): Promise<void> {
    try {
      const checkQuery = `
        SELECT id FROM users WHERE email_or_phone = $1 AND role = 'admin'
      `;
      const existingAdmin = await DatabaseService.query<User>(checkQuery, ['admin']);
      
      if (existingAdmin.rows.length === 0) {
        // Create admin user
        const passwordHash = await bcrypt.hash('112233', 10);
        const createQuery = `
          INSERT INTO users (email_or_phone, password_hash, role, status, name)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id
        `;
        await DatabaseService.query(createQuery, [
          'admin',
          passwordHash,
          'admin',
          'active',
          'Administrator'
        ]);
        console.log('✅ Admin user created successfully');
      }
    } catch (error) {
      console.error('Error ensuring admin user:', error);
      throw error;
    }
  }

  /**
   * Login user and return JWT token
   */
  static async login(emailOrPhone: string, password: string): Promise<{ user: User; token: string }> {
    // Ensure admin exists before login attempt
    await this.ensureAdminUser();

    // Trim and normalize email_or_phone
    const normalizedEmailOrPhone = emailOrPhone.trim().toLowerCase();
    
    console.log('AuthService.login - Input:', {
      original: emailOrPhone,
      normalized: normalizedEmailOrPhone,
      passwordLength: password.length,
    });

    // Find user by email_or_phone (case-insensitive search)
    const query = `
      SELECT id, email_or_phone, password_hash, role, status, name, phone, created_at, updated_at
      FROM users
      WHERE LOWER(TRIM(email_or_phone)) = $1 AND status = 'active'
    `;
    
    const result = await DatabaseService.query<User>(query, [normalizedEmailOrPhone]);
    
    console.log('AuthService.login - Database query result:', {
      found: result.rows.length > 0,
      email_or_phone: result.rows[0]?.email_or_phone,
      role: result.rows[0]?.role,
    });
    
    if (result.rows.length === 0) {
      console.log('AuthService.login - User not found');
      throw new Error('Invalid credentials');
    }

    const user = result.rows[0];

    // Verify password
    if (!user.password_hash) {
      console.log('AuthService.login - No password hash');
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    
    console.log('AuthService.login - Password check:', {
      isValid: isValidPassword,
    });
    
    if (!isValidPassword) {
      console.log('AuthService.login - Invalid password');
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email_or_phone: user.email_or_phone,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Remove password_hash from user object
    const { password_hash, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword as User,
      token,
    };
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: string): Promise<User | null> {
    const query = `
      SELECT id, email_or_phone, role, status, name, phone, created_at, updated_at
      FROM users
      WHERE id = $1
    `;
    
    const result = await DatabaseService.query<User>(query, [userId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  /**
   * Get user buildings based on role
   */
  static async getUserBuildings(userId: string, role: string): Promise<Building[]> {
    if (role === 'admin') {
      // Admin sees all buildings
      const query = `
        SELECT * FROM buildings
        ORDER BY name_ar ASC
      `;
      const result = await DatabaseService.query<Building>(query);
      return result.rows;
    } else if (role === 'collector') {
      // Collector sees assigned buildings
      const query = `
        SELECT b.*
        FROM buildings b
        INNER JOIN collector_buildings cb ON b.id = cb.building_id
        WHERE cb.collector_id = $1
        ORDER BY b.name_ar ASC
      `;
      const result = await DatabaseService.query<Building>(query, [userId]);
      return result.rows;
    } else if (role === 'owner') {
      // Owner sees assigned buildings
      const query = `
        SELECT b.*
        FROM buildings b
        INNER JOIN building_owners bo ON b.id = bo.building_id
        WHERE bo.owner_id = $1
        ORDER BY b.name_ar ASC
      `;
      const result = await DatabaseService.query<Building>(query, [userId]);
      return result.rows;
    }

    return [];
  }

  /**
   * Change password for the current user
   */
  static async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const result = await DatabaseService.query<{ password_hash: string }>(
      `SELECT password_hash FROM users WHERE id = $1 AND status = 'active'`,
      [userId]
    );

    if (result.rows.length === 0) {
      throw new Error('User not found');
    }

    const passwordMatch = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!passwordMatch) {
      throw new Error('Current password is incorrect');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await DatabaseService.query(
      `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
      [passwordHash, userId]
    );
  }

  /**
   * Verify JWT token
   */
  static verifyToken(token: string): { id: string; email_or_phone: string; role: string } {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as {
        id: string;
        email_or_phone: string;
        role: string;
      };
      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }
}

