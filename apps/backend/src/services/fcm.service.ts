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
      const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

      if (!projectId || !clientEmail || !privateKey) {
        console.warn('⚠️ Firebase Admin SDK not initialized: Missing environment variables');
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
    } catch (error) {
      console.error('❌ Error initializing Firebase Admin SDK:', error);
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
  static async getTokensByRole(role: 'admin' | 'collector' | 'owner'): Promise<string[]> {
    const query = `
      SELECT DISTINCT ft.token
      FROM fcm_tokens ft
      INNER JOIN users u ON u.id = ft.user_id
      WHERE u.role = $1 AND u.status = 'active'
    `;

    const result = await DatabaseService.query<{ token: string }>(query, [role]);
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
    data?: Record<string, string>
  ): Promise<void> {
    if (!this.isInitialized()) {
      console.warn('⚠️ Firebase Admin SDK not initialized, skipping notification');
      return;
    }

    try {
      const tokens = await this.getTokensByRole(role);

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
    data?: Record<string, string>
  ): Promise<void> {
    await this.sendNotificationToRole('admin', title, body, data);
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
    const query = `
      INSERT INTO fcm_tokens (user_id, token, device_info)
      VALUES ($1, $2, $3)
      ON CONFLICT (token) 
      DO UPDATE SET 
        user_id = EXCLUDED.user_id,
        device_info = EXCLUDED.device_info,
        updated_at = CURRENT_TIMESTAMP
    `;

    await DatabaseService.query(query, [
      userId,
      token,
      deviceInfo ? JSON.stringify(deviceInfo) : null,
    ]);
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

