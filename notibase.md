# Notification System Implementation Guide

This guide provides step-by-step instructions to implement the Firebase Cloud Messaging (FCM) notification system used in this project into another Next.js and Node.js project.

## Overview

The notification system uses Firebase Cloud Messaging (FCM) to send push notifications to web browsers. It consists of:

- **Backend (Node.js)**: Firebase Admin SDK for sending notifications
- **Frontend (Next.js)**: Firebase client SDK for receiving notifications
- **Service Worker**: Handles background notifications
- **Database**: Stores FCM tokens per user

## Prerequisites

1. Firebase project with Cloud Messaging enabled
2. Next.js project (frontend)
3. Node.js/Express backend
4. PostgreSQL database (or compatible database)
5. Service Account credentials from Firebase

## Step 1: Firebase Setup

### 1.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Enable Cloud Messaging in the project settings

### 1.2 Get Firebase Configuration

1. Go to Project Settings > General
2. Scroll to "Your apps" section
3. Add a web app if not already added
4. Copy the Firebase configuration object (apiKey, authDomain, projectId, etc.)

### 1.3 Generate Service Account Key

1. Go to Project Settings > Service Accounts
2. Click "Generate new private key"
3. Download the JSON file (keep it secure, never commit to git)
4. Extract the following values:

   - `project_id`
   - `private_key_id`
   - `private_key` (replace `\n` with actual newlines)
   - `client_email`
   - `client_id`

### 1.4 Generate VAPID Key

1. Go to Project Settings > Cloud Messaging
2. Scroll to "Web configuration"
3. Generate a new key pair or use existing
4. Copy the key (starts with `BJ...`)

## Step 2: Backend Setup (Node.js/Express)

### 2.1 Install Dependencies

```bash
npm install firebase-admin
```

### 2.2 Create Firebase Admin Configuration

Create `backend/src/config/firebase.ts`:

```typescript
import admin from 'firebase-admin';

const serviceAccount = {
  type: "service_account",
  project_id: process.env.FIREBASE_PROJECT_ID || "your-project-id",
  private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID || "",
  private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n') || "",
  client_email: process.env.FIREBASE_CLIENT_EMAIL || "",
  client_id: process.env.FIREBASE_CLIENT_ID || "",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL
};

let messaging: admin.messaging.Messaging | null = null;

try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
  });
  
  messaging = admin.messaging();
  console.log('✅ Firebase Admin initialized successfully');
} catch (error) {
  console.error('❌ Failed to initialize Firebase Admin:', error);
}

export { messaging };

export const isMessagingAvailable = (): boolean => {
  return messaging !== null;
};
```

### 2.3 Set Environment Variables

Add to `.env`:

```
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
```

### 2.4 Create Notification Service

Create `backend/src/services/notificationService.ts` (copy from `backend/src/services/notificationService.ts` in this project)

Key methods:

- `sendToUser(token, payload)` - Send to single user
- `sendToMultipleUsers(tokens, payload)` - Send to multiple users
- `sendToAllAdmins(payload)` - Send to all admin users
- `sendBroadcastNotification(tokens, title, message, data)` - Broadcast to all

### 2.5 Create Notification Routes

Create `backend/src/routes/notifications.ts` (copy from `backend/src/routes/notifications.ts` in this project)

Endpoints:

- `POST /api/notifications/register` - Register FCM token
- `POST /api/notifications/send` - Send to specific user
- `POST /api/notifications/broadcast` - Broadcast to all users

### 2.6 Register Routes in Server

In `backend/src/server.ts`:

```typescript
import notificationRoutes from './routes/notifications';

app.use('/api/notifications', notificationRoutes);
```

### 2.7 Create Database Table

Run this SQL to create the `notification_tokens` table:

```sql
CREATE TABLE IF NOT EXISTS notification_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  device_type VARCHAR(20) DEFAULT 'web',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, token)
);

CREATE INDEX IF NOT EXISTS idx_notification_tokens_user_id ON notification_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_tokens_is_active ON notification_tokens(is_active);
```

## Step 3: Frontend Setup (Next.js)

### 3.1 Install Dependencies

```bash
npm install firebase
```

### 3.2 Create Firebase Client Configuration

Create `src/lib/firebase.ts` (copy from `sham/src/lib/firebase.ts` in this project)

Update the `firebaseConfig` with your Firebase project credentials and VAPID key.

### 3.3 Create Service Worker

Create `public/firebase-messaging-sw.js` (copy from `sham/public/firebase-messaging-sw.js` in this project)

Update Firebase configuration in the service worker.

### 3.4 Register Service Worker

In `next.config.js` or `next.config.mjs`:

```javascript
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development'
});

module.exports = withPWA({
  // your existing config
});
```

Or manually register in your app layout:

```typescript
useEffect(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/firebase-messaging-sw.js');
  }
}, []);
```

### 3.5 Create Notification Permission Component

Create `src/components/NotificationPermission.tsx` (copy from `sham/src/components/NotificationPermission.tsx` in this project)

Update the JWT token key if different (`financial-auth-token` in this project).

### 3.6 Setup Foreground Message Handler

In your main layout component (e.g., `src/components/layout/MainLayout.tsx`):

```typescript
import { setupForegroundMessageHandler } from '@/lib/firebase';
import NotificationPermission from '@/components/NotificationPermission';

useEffect(() => {
  if (isAuthenticated) {
    setupForegroundMessageHandler().catch(error => {
      console.error('Failed to setup Firebase messaging:', error);
    });
  }
}, [isAuthenticated]);
```

Add `<NotificationPermission />` component where you want the permission button.

## Step 4: Usage Examples

### 4.1 Send Notification from Backend

```typescript
import { NotificationService } from './services/notificationService';

// Send to single user
const result = await NotificationService.sendToUser(token, {
  title: 'New Message',
  body: 'You have a new message',
  data: {
    type: 'message',
    messageId: '123',
    url: '/messages/123'
  }
});

// Send to all admins
const result = await NotificationService.sendToAllAdmins({
  title: 'System Alert',
  body: 'System maintenance scheduled',
  data: {
    type: 'system_alert',
    url: '/admin'
  }
});
```

### 4.2 Send via API Endpoint

```typescript
// Register token (frontend)
const response = await fetch('/api/notifications/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${jwtToken}`
  },
  body: JSON.stringify({ token: fcmToken })
});

// Send notification (backend)
const response = await fetch('/api/notifications/send', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${jwtToken}`
  },
  body: JSON.stringify({
    userId: '123',
    title: 'Notification Title',
    body: 'Notification body',
    data: { type: 'custom', url: '/path' }
  })
});
```

## Step 5: Testing

1. **Test Token Registration**:

   - Open your app in browser
   - Click "Enable Notifications" button
   - Check browser console for FCM token
   - Verify token is stored in database

2. **Test Foreground Notifications**:

   - Keep browser tab open
   - Send notification from backend
   - Should see notification appear

3. **Test Background Notifications**:

   - Close browser tab (but keep browser open)
   - Send notification from backend
   - Should see notification in system tray

## Step 6: Troubleshooting

### Common Issues

1. **"Firebase messaging not available"**

   - Check Firebase Admin initialization
   - Verify environment variables are set correctly
   - Check service account credentials

2. **"Permission denied"**

   - User must grant notification permission
   - Check browser notification settings
   - HTTPS required (except localhost)

3. **Service Worker not registering**

   - Check browser console for errors
   - Verify `firebase-messaging-sw.js` is in `public/` folder
   - Check Next.js PWA configuration

4. **Token not registering**

   - Check authentication middleware
   - Verify JWT token is valid
   - Check database connection

## Files to Copy

From this project, copy these files to your new project:

**Backend:**

- `backend/src/config/firebase.ts`
- `backend/src/services/notificationService.ts`
- `backend/src/routes/notifications.ts`

**Frontend:**

- `sham/src/lib/firebase.ts`
- `sham/src/components/NotificationPermission.tsx`
- `sham/public/firebase-messaging-sw.js`

**Database:**

- SQL schema for `notification_tokens` table (provided above)

## Security Notes

1. Never commit Firebase service account keys to git
2. Use environment variables for all sensitive data
3. Validate user permissions before sending notifications
4. Implement rate limiting on notification endpoints
5. Sanitize notification content to prevent XSS

## Additional Resources

- [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging)
- [Firebase Admin SDK Documentation](https://firebase.google.com/docs/admin/setup)
- [Web Push Notifications Guide](https://web.dev/push-notifications-overview/)