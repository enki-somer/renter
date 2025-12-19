import { DatabaseService } from './database.service';
import { FCMService, NotificationPayload } from './fcm.service';

interface LeaseEndingSoon {
  id: string;
  renter_id: string;
  renter_name: string;
  unit_number: string;
  building_name_ar: string;
  lease_end_date: Date;
  days_remaining: number;
}

export class LeaseExpirationService {
  /**
   * Check if notification was already sent today for a lease
   */
  private static async notificationSentToday(leaseId: string): Promise<boolean> {
    try {
      const query = `
        SELECT id FROM notifications
        WHERE type = 'lease_expiring_soon'
          AND data->>'lease_id' = $1
          AND DATE(created_at) = CURRENT_DATE
        LIMIT 1
      `;
      const result = await DatabaseService.query(query, [leaseId]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('Error checking notification:', error);
      return false;
    }
  }

  /**
   * Get active leases ending within 3 days
   */
  static async getLeasesEndingSoon(): Promise<LeaseEndingSoon[]> {
    try {
      const query = `
        SELECT 
          l.id,
          l.renter_id,
          r.name as renter_name,
          u.unit_number,
          b.name_ar as building_name_ar,
          l.lease_end_date,
          (l.lease_end_date - CURRENT_DATE)::integer as days_remaining
        FROM leases l
        INNER JOIN renters r ON l.renter_id = r.id
        INNER JOIN units u ON l.unit_id = u.id
        INNER JOIN buildings b ON u.building_id = b.id
        WHERE 
          l.status = 'active'
          AND l.lease_end_date IS NOT NULL
          AND l.lease_end_date >= CURRENT_DATE
          AND l.lease_end_date <= CURRENT_DATE + INTERVAL '3 days'
        ORDER BY l.lease_end_date ASC
      `;
      
      const result = await DatabaseService.query<LeaseEndingSoon>(query);
      return result.rows;
    } catch (error) {
      console.error('Error fetching leases ending soon:', error);
      return [];
    }
  }

  /**
   * Calculate days until lease end date
   */
  private static getDaysRemaining(endDate: Date): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  /**
   * Generate Arabic notification message based on days remaining
   */
  private static generateNotificationMessage(
    lease: LeaseEndingSoon
  ): { title_ar: string; body_ar: string; title: string; body: string } {
    const daysRemaining = lease.days_remaining;

    let title_ar: string;
    let body_ar: string;

    if (daysRemaining === 0) {
      title_ar = 'إشعار: عقد إيجار ينتهي اليوم';
      body_ar = `عقد إيجار المستأجر ${lease.renter_name} في ${lease.unit_number} (${lease.building_name_ar}) ينتهي اليوم. يرجى مراجعة العقد واتخاذ الإجراءات اللازمة.`;
    } else if (daysRemaining === 1) {
      title_ar = 'إشعار: عقد إيجار ينتهي غداً';
      body_ar = `عقد إيجار المستأجر ${lease.renter_name} في ${lease.unit_number} (${lease.building_name_ar}) سينتهي غداً. يرجى مراجعة العقد واتخاذ الإجراءات اللازمة.`;
    } else {
      title_ar = 'إشعار: عقد إيجار ينتهي قريباً';
      body_ar = `عقد إيجار المستأجر ${lease.renter_name} في ${lease.unit_number} (${lease.building_name_ar}) سينتهي خلال ${daysRemaining} أيام. يرجى مراجعة العقد واتخاذ الإجراءات اللازمة.`;
    }

    // English versions
    const title = daysRemaining === 0
      ? 'Alert: Lease Expiring Today'
      : daysRemaining === 1
      ? 'Alert: Lease Expiring Tomorrow'
      : `Alert: Lease Expiring in ${daysRemaining} Days`;
    
    const body = `Lease for tenant ${lease.renter_name} in unit ${lease.unit_number} (${lease.building_name_ar}) will expire ${daysRemaining === 0 ? 'today' : daysRemaining === 1 ? 'tomorrow' : `in ${daysRemaining} days`}. Please review the lease and take necessary actions.`;

    return { title_ar, body_ar, title, body };
  }

  /**
   * Send admin notifications for leases ending soon
   */
  static async sendAdminNotifications(): Promise<void> {
    try {
      console.log('🔔 Starting lease expiration notification job...');
      console.log(`📅 Current date: ${new Date().toISOString().split('T')[0]}`);
      
      const leases = await this.getLeasesEndingSoon();
      console.log(`Found ${leases.length} leases ending within 3 days`);

      if (leases.length === 0) {
        console.log('No leases ending soon to notify about');
        return;
      }

      if (leases.length > 0) {
        console.log('📋 Leases found:');
        leases.forEach(l => {
          const endDate = new Date(l.lease_end_date).toISOString().split('T')[0];
          console.log(`  - Lease ${l.id}: Tenant ${l.renter_name}, Unit ${l.unit_number}, Ends ${endDate} (${l.days_remaining} days remaining)`);
        });
      }

      let sentCount = 0;
      let skippedCount = 0;

      for (const lease of leases) {
        // Check if notification already sent today
        const alreadySent = await this.notificationSentToday(lease.id);
        if (alreadySent) {
          console.log(`⏭️  Skipping lease ${lease.id} - notification already sent today`);
          skippedCount++;
          continue;
        }

        // Generate notification message
        const message = this.generateNotificationMessage(lease);

        // Prepare notification payload
        const notification: NotificationPayload = {
          type: 'lease_expiring_soon',
          title: message.title,
          title_ar: message.title_ar,
          body: message.body,
          body_ar: message.body_ar,
          data: {
            lease_id: lease.id,
            renter_id: lease.renter_id,
            renter_name: lease.renter_name,
            unit_number: lease.unit_number,
            building_name_ar: lease.building_name_ar,
            lease_end_date: new Date(lease.lease_end_date).toISOString().split('T')[0],
            days_remaining: lease.days_remaining.toString(),
          },
        };

        // Send notification to all admins
        try {
          await FCMService.sendNotificationToRole('admin', notification);
          console.log(`✅ Sent lease expiration notification to admins for lease ${lease.id} (${lease.renter_name}, ${lease.unit_number}) - ${lease.days_remaining} days remaining`);
          sentCount++;
        } catch (error) {
          console.error(`❌ Failed to send notification for lease ${lease.id}:`, error);
        }
      }

      console.log(`✅ Lease expiration notification job completed. Sent: ${sentCount}, Skipped: ${skippedCount}`);
    } catch (error) {
      console.error('❌ Error in lease expiration notification job:', error);
    }
  }
}




