import admin from 'firebase-admin';
import { DatabaseService } from './database.service';

// Initialize Firebase Admin SDK
let firebaseInitialized = false;

function initializeFirebase() {
  if (firebaseInitialized) return;

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      console.warn('⚠️  Firebase credentials not configured. FCM notifications disabled.');
      return;
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });

    firebaseInitialized = true;
    console.log('✅ Firebase Admin SDK initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin SDK:', error);
  }
}

// Initialize on module load
initializeFirebase();

export interface NotificationPayload {
  title: string;
  title_ar: string;
  body: string;
  body_ar: string;
  type: string;
  data?: Record<string, any>;
}

export interface DeviceInfo {
  device_type?: string;
  device_name?: string;
  platform?: string;
}

export class FCMService {
  /**
   * Register FCM token for a user
   */
  static async registerToken(
    userId: string,
    token: string,
    deviceInfo: DeviceInfo = {}
  ): Promise<void> {
    try {
      // Check if token already exists
      const checkQuery = `
        SELECT id FROM fcm_tokens 
        WHERE token = $1
      `;
      const existing = await DatabaseService.query(checkQuery, [token]);

      if (existing.rows.length > 0) {
        // Update existing token
        const updateQuery = `
          UPDATE fcm_tokens 
          SET user_id = $1,
              device_type = $2,
              device_name = $3,
              platform = $4,
              is_active = true,
              last_used_at = CURRENT_TIMESTAMP,
              updated_at = CURRENT_TIMESTAMP
          WHERE token = $5
        `;
        await DatabaseService.query(updateQuery, [
          userId,
          deviceInfo.device_type || null,
          deviceInfo.device_name || null,
          deviceInfo.platform || null,
          token,
        ]);
      } else {
        // Insert new token
        const insertQuery = `
          INSERT INTO fcm_tokens (user_id, token, device_type, device_name, platform)
          VALUES ($1, $2, $3, $4, $5)
        `;
        await DatabaseService.query(insertQuery, [
          userId,
          token,
          deviceInfo.device_type || null,
          deviceInfo.device_name || null,
          deviceInfo.platform || null,
        ]);
      }

      console.log(`✅ FCM token registered for user ${userId}`);
    } catch (error) {
      console.error('Error registering FCM token:', error);
      throw error;
    }
  }

  /**
   * Delete FCM token
   */
  static async deleteToken(token: string): Promise<void> {
    try {
      const query = `
        DELETE FROM fcm_tokens 
        WHERE token = $1
      `;
      await DatabaseService.query(query, [token]);
      console.log(`✅ FCM token deleted`);
    } catch (error) {
      console.error('Error deleting FCM token:', error);
      throw error;
    }
  }

  /**
   * Get all active tokens for a user
   */
  static async getUserTokens(userId: string): Promise<string[]> {
    try {
      const query = `
        SELECT token FROM fcm_tokens 
        WHERE user_id = $1 AND is_active = true
      `;
      const result = await DatabaseService.query(query, [userId]);
      return result.rows.map((row: any) => row.token);
    } catch (error) {
      console.error('Error getting user tokens:', error);
      return [];
    }
  }

  /**
   * Store notification in database
   */
  static async storeNotification(
    userId: string,
    notification: NotificationPayload
  ): Promise<string> {
    try {
      const query = `
        INSERT INTO notifications (user_id, type, title, title_ar, body, body_ar, data)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
      `;
      const result = await DatabaseService.query(query, [
        userId,
        notification.type,
        notification.title,
        notification.title_ar,
        notification.body,
        notification.body_ar,
        JSON.stringify(notification.data || {}),
      ]);
      return result.rows[0].id;
    } catch (error) {
      console.error('Error storing notification:', error);
      throw error;
    }
  }

  /**
   * Send notification to specific user (all devices)
   */
  static async sendNotificationToUser(
    userId: string,
    notification: NotificationPayload
  ): Promise<void> {
    if (!firebaseInitialized) {
      console.warn('Firebase not initialized. Skipping FCM notification.');
      // Still store notification in DB
      await this.storeNotification(userId, notification);
      return;
    }

    try {
      // Store notification in database
      const notificationId = await this.storeNotification(userId, notification);

      // Get user's active tokens
      const tokens = await this.getUserTokens(userId);

      if (tokens.length === 0) {
        console.log(`No active FCM tokens for user ${userId}`);
        return;
      }

      // Prepare FCM message
      const message: admin.messaging.MulticastMessage = {
        tokens,
        notification: {
          title: notification.title_ar, // Default to Arabic
          body: notification.body_ar,
        },
        data: {
          notification_id: notificationId,
          type: notification.type,
          title: notification.title,
          title_ar: notification.title_ar,
          body: notification.body,
          body_ar: notification.body_ar,
          ...notification.data,
        },
        webpush: {
          notification: {
            icon: '/icon-192x192.png',
            badge: '/icon-192x192.png',
            vibrate: [200, 100, 200],
            requireInteraction: true,
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
        android: {
          notification: {
            sound: 'default',
            clickAction: 'FLUTTER_NOTIFICATION_CLICK',
          },
        },
      };

      // Send notification
      const response = await admin.messaging().sendEachForMulticast(message);

      console.log(`✅ Sent notification to user ${userId}: ${response.successCount}/${tokens.length} devices`);

      // Handle failed tokens
      if (response.failureCount > 0) {
        const failedTokens: string[] = [];
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            console.error(`Failed to send to token ${idx}:`, resp.error);
            // Mark token as inactive if it's invalid
            if (
              resp.error?.code === 'messaging/invalid-registration-token' ||
              resp.error?.code === 'messaging/registration-token-not-registered'
            ) {
              failedTokens.push(tokens[idx]);
            }
          }
        });

        // Deactivate failed tokens
        if (failedTokens.length > 0) {
          await this.deactivateTokens(failedTokens);
        }
      }
    } catch (error) {
      console.error('Error sending notification to user:', error);
    }
  }

  /**
   * Send notification to all users with a specific role
   */
  static async sendNotificationToRole(
    role: 'admin' | 'collector' | 'owner',
    notification: NotificationPayload
  ): Promise<void> {
    try {
      // Get all users with specified role
      const query = `
        SELECT id FROM users 
        WHERE role = $1 AND status = 'active'
      `;
      const result = await DatabaseService.query(query, [role]);

      // Send to each user
      const promises = result.rows.map((row: any) =>
        this.sendNotificationToUser(row.id, notification)
      );

      await Promise.all(promises);
      console.log(`✅ Sent notification to all ${role}s (${result.rows.length} users)`);
    } catch (error) {
      console.error(`Error sending notification to role ${role}:`, error);
    }
  }

  /**
   * Send notification to building owners with per-owner share (for salary/expense notifications)
   */
  static async sendNotificationToOwnersWithShare(
    buildingId: string,
    amount: number,
    buildPayload: (ownerShare: number, sharePct: number) => NotificationPayload
  ): Promise<void> {
    try {
      const query = `
        SELECT u.id, bo.owner_area_sqm, b.total_area_sqm
        FROM building_owners bo
        INNER JOIN users u ON u.id = bo.owner_id
        INNER JOIN buildings b ON b.id = bo.building_id
        WHERE bo.building_id = $1 AND u.status = 'active' AND bo.owner_area_sqm IS NOT NULL
      `;
      const result = await DatabaseService.query<{ id: string; owner_area_sqm: string; total_area_sqm: string }>(query, [buildingId]);

      if (result.rows.length === 0) {
        console.log(`No owners found for building ${buildingId}`);
        return;
      }

      const totalArea = parseFloat(result.rows[0].total_area_sqm || '0');
      const promises = result.rows.map((row) => {
        const ownerArea = parseFloat(row.owner_area_sqm || '0');
        const sharePct = totalArea > 0 ? (ownerArea / totalArea) * 100 : 0;
        const ownerShare = parseFloat(((amount * sharePct) / 100).toFixed(2));
        const payload = buildPayload(ownerShare, sharePct);
        return this.sendNotificationToUser(row.id, payload);
      });

      await Promise.all(promises);
      console.log(`✅ Sent salary notification to building owners (${result.rows.length} users)`);
    } catch (error) {
      console.error('Error sending notification to building owners with share:', error);
    }
  }

  /**
   * Send notification to building owners
   */
  static async sendNotificationToOwners(
    buildingId: string,
    notification: NotificationPayload
  ): Promise<void> {
    try {
      // Get all owners of the building
      const query = `
        SELECT DISTINCT u.id 
        FROM users u
        INNER JOIN building_owners bo ON bo.owner_id = u.id
        WHERE bo.building_id = $1 AND u.status = 'active'
      `;
      const result = await DatabaseService.query(query, [buildingId]);

      if (result.rows.length === 0) {
        console.log(`No owners found for building ${buildingId}`);
        return;
      }

      // Send to each owner
      const promises = result.rows.map((row: any) =>
        this.sendNotificationToUser(row.id, notification)
      );

      await Promise.all(promises);
      console.log(`✅ Sent notification to building owners (${result.rows.length} users)`);
    } catch (error) {
      console.error('Error sending notification to building owners:', error);
    }
  }

  /**
   * Deactivate invalid tokens
   */
  static async deactivateTokens(tokens: string[]): Promise<void> {
    if (tokens.length === 0) return;

    try {
      const query = `
        UPDATE fcm_tokens 
        SET is_active = false, updated_at = CURRENT_TIMESTAMP
        WHERE token = ANY($1)
      `;
      await DatabaseService.query(query, [tokens]);
      console.log(`✅ Deactivated ${tokens.length} invalid tokens`);
    } catch (error) {
      console.error('Error deactivating tokens:', error);
    }
  }

  /**
   * Get user notifications with pagination
   */
  static async getUserNotifications(
    userId: string,
    limit: number = 50,
    offset: number = 0,
    unreadOnly: boolean = false
  ): Promise<any[]> {
    try {
      let query = `
        SELECT * FROM notifications 
        WHERE user_id = $1
        AND (read_at IS NULL OR read_at >= NOW() - INTERVAL '72 hours')
      `;

      const params: any[] = [userId];

      if (unreadOnly) {
        query += ` AND read_at IS NULL`;
      }

      query += ` ORDER BY created_at DESC LIMIT $2 OFFSET $3`;
      params.push(limit, offset);

      const result = await DatabaseService.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('Error getting user notifications:', error);
      return [];
    }
  }

  /**
   * Get unread notification count
   */
  static async getUnreadCount(userId: string): Promise<number> {
    try {
      const query = `
        SELECT COUNT(*) as count FROM notifications 
        WHERE user_id = $1 AND read_at IS NULL
      `;
      const result = await DatabaseService.query(query, [userId]);
      return parseInt(result.rows[0].count || '0', 10);
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string, userId: string): Promise<void> {
    try {
      const query = `
        UPDATE notifications 
        SET read_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND user_id = $2 AND read_at IS NULL
      `;
      await DatabaseService.query(query, [notificationId, userId]);
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(userId: string): Promise<void> {
    try {
      const query = `
        UPDATE notifications 
        SET read_at = CURRENT_TIMESTAMP
        WHERE user_id = $1 AND read_at IS NULL
      `;
      await DatabaseService.query(query, [userId]);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }
}





