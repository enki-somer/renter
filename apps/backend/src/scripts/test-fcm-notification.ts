import dotenv from 'dotenv';
import { FCMService } from '../services/fcm.service';

dotenv.config();

async function testFCMNotification() {
  console.log('🧪 Testing FCM Notification System...\n');

  // Test sending to all admins
  console.log('📤 Sending test notification to all admins...');
  try {
    await FCMService.sendNotificationToRole('admin', {
      type: 'test_notification',
      title: 'Test Notification',
      title_ar: 'إشعار تجريبي',
      body: 'This is a test notification from the system',
      body_ar: 'هذا إشعار تجريبي من النظام',
      data: {
        test: 'true',
        timestamp: new Date().toISOString(),
      },
    });
    console.log('✅ Test notification sent to admins\n');
  } catch (error) {
    console.error('❌ Error sending notification:', error);
  }

  // Test sending to all collectors
  console.log('📤 Sending test notification to all collectors...');
  try {
    await FCMService.sendNotificationToRole('collector', {
      type: 'test_notification',
      title: 'Test Notification',
      title_ar: 'إشعار تجريبي',
      body: 'This is a test notification from the system',
      body_ar: 'هذا إشعار تجريبي من النظام',
      data: {
        test: 'true',
        timestamp: new Date().toISOString(),
      },
    });
    console.log('✅ Test notification sent to collectors\n');
  } catch (error) {
    console.error('❌ Error sending notification:', error);
  }

  // Test sending to all owners
  console.log('📤 Sending test notification to all owners...');
  try {
    await FCMService.sendNotificationToRole('owner', {
      type: 'test_notification',
      title: 'Test Notification',
      title_ar: 'إشعار تجريبي',
      body: 'This is a test notification from the system',
      body_ar: 'هذا إشعار تجريبي من النظام',
      data: {
        test: 'true',
        timestamp: new Date().toISOString(),
      },
    });
    console.log('✅ Test notification sent to owners\n');
  } catch (error) {
    console.error('❌ Error sending notification:', error);
  }

  console.log('✅ Test completed!');
  process.exit(0);
}

testFCMNotification().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});





