interface WhatsAppLog {
  phone_number: string;
  message: string;
  status: 'success' | 'error' | 'pending';
  error_message?: string;
  context?: string;
  message_id?: string;
  attempt_number?: number;
  timestamp: Date;
}

export class WhatsAppLogService {
  /**
   * Log WhatsApp message attempt
   */
  static async logMessage(
    phoneNumber: string,
    message: string,
    status: 'success' | 'error' | 'pending',
    errorMessage?: string,
    context?: string,
    messageId?: string,
    attemptNumber?: number
  ): Promise<void> {
    const log: WhatsAppLog = {
      phone_number: phoneNumber,
      message: message.substring(0, 500), // Truncate long messages
      status,
      error_message: errorMessage,
      context,
      message_id: messageId,
      attempt_number: attemptNumber,
      timestamp: new Date(),
    };

    // Log to console
    const logPrefix = `[WhatsApp Log] [${status.toUpperCase()}]`;
    const logMessage = `Phone: ${phoneNumber} | Context: ${context || 'N/A'}`;
    
    if (status === 'success') {
      console.log(`${logPrefix} ${logMessage} | Message ID: ${messageId}`);
    } else if (status === 'error') {
      console.error(`${logPrefix} ${logMessage} | Error: ${errorMessage}`);
    } else {
      console.info(`${logPrefix} ${logMessage}`);
    }

    // Optional: Store in database if whatsapp_logs table exists
    // This is a non-blocking operation
    try {
      await this.storeLogInDatabase(log);
    } catch (error) {
      // Silently fail - logging should not break the main flow
      console.debug('[WhatsApp Log] Failed to store log in database:', error);
    }
  }

  /**
   * Store log in database (optional, non-blocking)
   */
  private static async storeLogInDatabase(log: WhatsAppLog): Promise<void> {
    // Check if table exists first
    const { DatabaseService } = await import('./database.service');
    
    try {
      // Check if table exists
      const tableCheck = await DatabaseService.query(`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables 
          WHERE table_name = 'whatsapp_logs'
        ) as exists
      `);

      if (!tableCheck.rows[0]?.exists) {
        // Table doesn't exist, skip database logging
        return;
      }

      // Insert log
      await DatabaseService.query(`
        INSERT INTO whatsapp_logs (
          phone_number, message, status, error_message, 
          context, message_id, attempt_number, created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        log.phone_number,
        log.message,
        log.status,
        log.error_message || null,
        log.context || null,
        log.message_id || null,
        log.attempt_number || null,
        log.timestamp,
      ]);
    } catch (error) {
      // Silently fail - don't break main flow
      throw error;
    }
  }

  /**
   * Get logs from database (optional utility)
   */
  static async getLogs(
    limit: number = 100,
    status?: 'success' | 'error' | 'pending'
  ): Promise<WhatsAppLog[]> {
    const { DatabaseService } = await import('./database.service');

    try {
      const tableCheck = await DatabaseService.query(`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables 
          WHERE table_name = 'whatsapp_logs'
        ) as exists
      `);

      if (!tableCheck.rows[0]?.exists) {
        return [];
      }

      let query = `
        SELECT phone_number, message, status, error_message, 
               context, message_id, attempt_number, created_at as timestamp
        FROM whatsapp_logs
      `;
      const params: any[] = [];

      if (status) {
        query += ` WHERE status = $1`;
        params.push(status);
      }

      query += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
      params.push(limit);

      const result = await DatabaseService.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('[WhatsApp Log] Failed to retrieve logs:', error);
      return [];
    }
  }
}

