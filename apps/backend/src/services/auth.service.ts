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

    // Find user by email_or_phone
    const query = `
      SELECT id, email_or_phone, password_hash, role, status, name, phone, created_at, updated_at
      FROM users
      WHERE email_or_phone = $1 AND status = 'active'
    `;
    
    const result = await DatabaseService.query<User>(query, [emailOrPhone]);
    
    if (result.rows.length === 0) {
      throw new Error('Invalid credentials');
    }

    const user = result.rows[0];

    // Verify password
    if (!user.password_hash) {
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    
    if (!isValidPassword) {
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

