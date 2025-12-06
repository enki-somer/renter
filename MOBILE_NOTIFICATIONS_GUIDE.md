# Mobile Notifications Setup Guide

## Platform Support

### iOS (iPhone/iPad)
**Web Push Notifications Status: ✅ Supported via PWA (iOS 16.4+)**

- **Safari on iOS**: Does NOT support Web Push notifications
- **PWA on Home Screen (iOS 16.4+)**: ✅ FULL support for Web Push
- **Requirements**:
  - iOS 16.4 or later
  - App must be added to home screen (installed as PWA)
  - Must open from home screen icon (standalone mode)
  - User must grant notification permission
  - HTTPS required

**Setup**: 
1. Open `https://admin.almalakya.sbs` in Safari
2. Tap Share → "Add to Home Screen"
3. Open app from home screen icon (NOT Safari)
4. Grant notification permission when prompted
5. Notifications will work in both foreground and background

**See**: [`IOS_PWA_NOTIFICATIONS_SETUP.md`](IOS_PWA_NOTIFICATIONS_SETUP.md) for detailed setup guide

### Android
**Web Push Notifications Status: ✅ Fully Supported**

- **Chrome on Android**: Full support for Web Push notifications
- **PWA installed**: Full support
- **Requirements**:
  - Chrome or compatible browser
  - HTTPS required
  - User must grant notification permission

## Current Setup

### What Works
✅ Desktop notifications (Chrome, Edge, Firefox)
✅ Android Chrome browser notifications
✅ Android PWA notifications
✅ Background notifications (service worker)
✅ Foreground notifications (when app is open)

### What Doesn't Work
❌ iOS Safari browser notifications (platform limitation)
⚠️ iOS PWA notifications (requires iOS 16.4+, home screen installation)

## Testing Notifications

### Desktop
1. Open the app in Chrome/Edge
2. Grant notification permission when prompted
3. Receive notifications - they will appear as native desktop notifications

### Android
1. Open the app in Chrome
2. Grant notification permission when prompted
3. Notifications work in both browser and installed PWA

### iOS
1. **Browser**: Will not work due to Safari limitations
2. **PWA (iOS 16.4+)**:
   - Add app to home screen
   - Open from home screen (must use standalone mode)
   - Grant notification permission
   - Close/background the app
   - Notifications may appear (limited support)

## Socket.io Connection Issues in Production

### Fix Applied
1. Explicitly set socket path: `path: '/socket.io'`
2. Use environment variable `API_URL` for backend URL
3. Next.js rewrites configured to proxy socket.io requests

### Environment Variable Setup

**In Coolify/Production**, set:
```bash
API_URL=http://localhost:5000
```

This tells Next.js where to proxy API and Socket.io requests.

### Troubleshooting Socket 404 Errors

If you see `socket.io 404` errors:

1. **Check API_URL environment variable** in production
2. **Verify backend is running** on correct port (5000)
3. **Check logs** for connection attempts
4. **Try disabling socket.io** temporarily to test if app works without real-time updates

## Recommended Approach

For the best mobile experience:

1. **Desktop/Web**: Current setup works perfectly
2. **Android**: Current setup works perfectly
3. **iOS**: Use the native mobile app from `apps/mobile/` directory
   - Native apps have full notification support
   - Better performance
   - Better user experience

## Verification Commands

```bash
# Check if Socket.io backend is accessible
curl http://localhost:5000/socket.io/

# Check if API is accessible
curl http://localhost:5000/api/health

# Check Next.js rewrites (from frontend container)
curl http://localhost:3000/api/health
curl http://localhost:3000/socket.io/
```

## Next Steps

1. ✅ Desktop notifications - **Working**
2. ✅ Android notifications - **Working**
3. ⚠️ iOS notifications - **Use native app from apps/mobile/**
4. ✅ Socket.io - **Fixed with explicit path**
5. ✅ Auto-refresh notification panel - **Working**

