import admin from 'firebase-admin';
import { DatabaseService } from './database.service';

export class FCMService {
  private static initialized = false;

  /**
   * Initialize Firebase Admin SDK
   */
  static initialize(): void {
    if (this.initialized) {
      return;
    }

    try {
      const projectId = process.env.FIREBASE_PROJECT_ID;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
      let privateKey = process.env.FIREBASE_PRIVATE_KEY;

      if (!projectId || !clientEmail || !privateKey) {
        console.warn('⚠️ Firebase Admin SDK not initialized: Missing environment variables');
        return;
      }

      // Strip surrounding quotes (single or double) that might be added by environment variable handling
      privateKey = privateKey.trim();
      if ((privateKey.startsWith('"') && privateKey.endsWith('"')) ||
          (privateKey.startsWith("'") && privateKey.endsWith("'"))) {
        privateKey = privateKey.slice(1, -1);
      }

      // Handle private key formatting for different environments
      // In Docker/Coolify, newlines might be stored as literal \n or \\n
      // Also handle base64 encoded keys
      if (privateKey.startsWith('-----BEGIN')) {
        // Already formatted PEM, normalize newlines
        privateKey = privateKey.replace(/\\n/g, '\n').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
        // Ensure consistent newline format
        privateKey = privateKey.replace(/\n{2,}/g, '\n');
      } else if (privateKey.includes('\\n')) {
        // Has escaped newlines
        privateKey = privateKey.replace(/\\n/g, '\n').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      } else {
        // Might be base64 encoded or single line - try to decode
        try {
          const decoded = Buffer.from(privateKey, 'base64').toString('utf-8');
          if (decoded.includes('BEGIN')) {
            privateKey = decoded.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
          }
        } catch {
          // Not base64, assume it's already correct format
        }
      }

      // Final normalization: ensure proper newlines
      privateKey = privateKey.trim();

      // Ensure proper PEM format
      if (!privateKey.includes('BEGIN PRIVATE KEY') && !privateKey.includes('BEGIN RSA PRIVATE KEY')) {
        console.error('❌ Invalid private key format: Must be PEM formatted');
        console.error('❌ Private key preview (first 50 chars):', privateKey.substring(0, 50));
        return;
      }

      // Validate PEM structure
      if (!privateKey.includes('END PRIVATE KEY') && !privateKey.includes('END RSA PRIVATE KEY')) {
        console.error('❌ Invalid private key format: Missing END marker');
        return;
      }

      // Check if Firebase app is already initialized
      if (admin.apps.length === 0) {
        admin.initializeApp({
          credential: admin.credential.cert({
            projectId,
            clientEmail,
            privateKey,
          }),
        });
      }

      this.initialized = true;
      console.log('✅ Firebase Admin SDK initialized successfully');
    } catch (error: any) {
      console.error('❌ Error initializing Firebase Admin SDK:', error);
      if (error.message) {
        console.error('❌ Error message:', error.message);
      }
      if (error.code) {
        console.error('❌ Error code:', error.code);
      }
      this.initialized = false;
    }
  }

  /**
   * Check if FCM is initialized
   */
  static isInitialized(): boolean {
    return this.initialized && admin.apps.length > 0;
  }

  /**
   * Get FCM tokens for users by role
   */
  static async getTokensByRole(
    role: 'admin' | 'collector' | 'owner',
    excludeUserIds?: string[]
  ): Promise<string[]> {
    let query = `
      SELECT DISTINCT ft.token
      FROM fcm_tokens ft
      INNER JOIN users u ON u.id = ft.user_id
      WHERE u.role = $1 AND u.status = 'active'
    `;
    
    const params: any[] = [role];
    
    if (excludeUserIds && excludeUserIds.length > 0) {
      query += ` AND u.id != ALL($2::uuid[])`;
      params.push(excludeUserIds);
    }

    const result = await DatabaseService.query<{ token: string }>(query, params);
    return result.rows.map(row => row.token);
  }

  /**
   * Get FCM tokens for specific user IDs
   */
  static async getTokensByUserIds(userIds: string[]): Promise<string[]> {
    if (userIds.length === 0) return [];

    const query = `
      SELECT DISTINCT ft.token
      FROM fcm_tokens ft
      INNER JOIN users u ON u.id = ft.user_id
      WHERE ft.user_id = ANY($1::uuid[]) AND u.status = 'active'
    `;

    const result = await DatabaseService.query<{ token: string }>(query, [userIds]);
    return result.rows.map(row => row.token);
  }

  /**
   * Get FCM tokens for a single user
   */
  static async getTokensByUserId(userId: string): Promise<string[]> {
    const query = `
      SELECT DISTINCT ft.token
      FROM fcm_tokens ft
      INNER JOIN users u ON u.id = ft.user_id
      WHERE ft.user_id = $1 AND u.status = 'active'
    `;

    const result = await DatabaseService.query<{ token: string }>(query, [userId]);
    return result.rows.map(row => row.token);
  }

  /**
   * Send notification to users by role
   */
  static async sendNotificationToRole(
    role: 'admin' | 'collector' | 'owner',
    title: string,
    body: string,
    data?: Record<string, string>,
    excludeUserIds?: string[]
  ): Promise<void> {
    if (!this.isInitialized()) {
      console.warn('⚠️ Firebase Admin SDK not initialized, skipping notification');
      return;
    }

    try {
      const tokens = await this.getTokensByRole(role, excludeUserIds);

      if (tokens.length === 0) {
        console.log(`ℹ️ No FCM tokens found for role ${role}, skipping notification`);
        return;
      }

      await this.sendNotificationToTokens(tokens, title, body, data);
    } catch (error) {
      console.error(`❌ Error sending FCM notifications to ${role}:`, error);
      throw error;
    }
  }

  /**
   * Send notification to specific user IDs
   */
  static async sendNotificationToUsers(
    userIds: string[],
    title: string,
    body: string,
    data?: Record<string, string>
  ): Promise<void> {
    if (!this.isInitialized()) {
      console.warn('⚠️ Firebase Admin SDK not initialized, skipping notification');
      return;
    }

    try {
      const tokens = await this.getTokensByUserIds(userIds);

      if (tokens.length === 0) {
        console.log(`ℹ️ No FCM tokens found for ${userIds.length} user(s), skipping notification`);
        return;
      }

      await this.sendNotificationToTokens(tokens, title, body, data);
    } catch (error) {
      console.error('❌ Error sending FCM notifications to users:', error);
      throw error;
    }
  }

  /**
   * Send notification to a single user
   */
  static async sendNotificationToUser(
    userId: string,
    title: string,
    body: string,
    data?: Record<string, string>
  ): Promise<void> {
    await this.sendNotificationToUsers([userId], title, body, data);
  }

  /**
   * Send notification to all admin users (backward compatibility)
   */
  static async sendNotificationToAdmins(
    title: string,
    body: string,
    data?: Record<string, string>,
    excludeUserIds?: string[]
  ): Promise<void> {
    await this.sendNotificationToRole('admin', title, body, data, excludeUserIds);
  }

  /**
   * Core method to send notifications to a list of tokens
   */
  private static async sendNotificationToTokens(
    tokens: string[],
    title: string,
    body: string,
    data?: Record<string, string>
  ): Promise<void> {
    if (tokens.length === 0) {
      return;
    }

      const message: admin.messaging.MulticastMessage = {
        notification: {
          title,
          body,
        },
        data: data || {},
        webpush: {
          notification: {
            title,
            body,
            icon: '/icon-192x192.png',
            badge: '/icon-192x192.png',
          },
          fcmOptions: {
            link: data?.url || '/collectors?tab=expenses',
          },
        },
        tokens,
      };

      const response = await admin.messaging().sendEachForMulticast(message);

      console.log(`✅ Successfully sent notifications: ${response.successCount}/${tokens.length}`);
      
      if (response.failureCount > 0) {
        console.warn(`⚠️ Failed to send ${response.failureCount} notifications`);
        
        // Remove invalid tokens
        const invalidTokens: string[] = [];
        response.responses.forEach((resp, idx) => {
          if (!resp.success && resp.error) {
            if (resp.error.code === 'messaging/invalid-registration-token' ||
                resp.error.code === 'messaging/registration-token-not-registered') {
              invalidTokens.push(tokens[idx]);
            }
          }
        });

        if (invalidTokens.length > 0) {
          await this.removeInvalidTokens(invalidTokens);
        }
      }
  }

  /**
   * Remove invalid FCM tokens from database
   */
  private static async removeInvalidTokens(tokens: string[]): Promise<void> {
    if (tokens.length === 0) return;

    const query = `DELETE FROM fcm_tokens WHERE token = ANY($1::text[])`;
    await DatabaseService.query(query, [tokens]);
    console.log(`🗑️ Removed ${tokens.length} invalid FCM tokens`);
  }

  /**
   * Register FCM token for a user
   */
  static async registerToken(
    userId: string,
    token: string,
    deviceInfo?: Record<string, any>
  ): Promise<void> {
    console.log('[FCM Service] Registering token:', {
      userId,
      tokenPreview: token.substring(0, 20) + '...',
      tokenLength: token.length,
      hasDeviceInfo: !!deviceInfo
    });

    const query = `
      INSERT INTO fcm_tokens (user_id, token, device_info)
      VALUES ($1, $2, $3)
      ON CONFLICT (token) 
      DO UPDATE SET 
        user_id = EXCLUDED.user_id,
        device_info = EXCLUDED.device_info,
        updated_at = CURRENT_TIMESTAMP
    `;

    try {
      const result = await DatabaseService.query(query, [
        userId,
        token,
        deviceInfo ? JSON.stringify(deviceInfo) : null,
      ]);
      console.log('[FCM Service] ✅ Token registered in database successfully');
      console.log('[FCM Service] Database result:', result.rowCount, 'row(s) affected');
    } catch (dbError: any) {
      console.error('[FCM Service] ❌ Database error registering token:', dbError);
      console.error('[FCM Service] Error details:', {
        message: dbError.message,
        code: dbError.code,
        detail: dbError.detail
      });
      throw dbError;
    }
  }

  /**
   * Remove FCM token
   */
  static async removeToken(token: string): Promise<void> {
    const query = `DELETE FROM fcm_tokens WHERE token = $1`;
    await DatabaseService.query(query, [token]);
  }

  /**
   * Remove all tokens for a user
   */
  static async removeUserTokens(userId: string): Promise<void> {
    const query = `DELETE FROM fcm_tokens WHERE user_id = $1`;
    await DatabaseService.query(query, [userId]);
  }
}

// Initialize on module load (non-blocking)
// Wrap in try-catch to prevent initialization errors from breaking the server
try {
  FCMService.initialize();
} catch (error) {
  console.error('Failed to initialize FCM service on module load:', error);
  // Don't throw - allow server to start even if FCM is not configured
}

