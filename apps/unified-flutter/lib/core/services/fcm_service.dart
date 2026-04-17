import 'dart:convert';
import 'dart:io';
import 'package:device_info_plus/device_info_plus.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import '../network/api_client.dart';
import '../network/endpoints.dart';
import 'notification_handler.dart';

class FCMService {
  static final FCMService _instance = FCMService._internal();
  factory FCMService() => _instance;
  FCMService._internal();

  FirebaseMessaging? _messaging;
  final FlutterLocalNotificationsPlugin _localNotifications = FlutterLocalNotificationsPlugin();
  String? _currentToken;
  bool _initialized = false;

  FirebaseMessaging get messaging {
    if (_messaging == null) {
      _messaging = FirebaseMessaging.instance;
    }
    return _messaging!;
  }

  String? get currentToken => _currentToken;
  bool get isInitialized => _initialized;

  /// Initialize Firebase and FCM
  Future<void> initialize() async {
    if (_initialized) return;

    try {
      // Initialize Firebase
      await Firebase.initializeApp();

      // Initialize local notifications for foreground notifications
      await _initializeLocalNotifications();

      // Request notification permissions
      await _requestPermissions();

      // Initialize messaging instance after Firebase is initialized
      _messaging = FirebaseMessaging.instance;

      // Set up token refresh listener first (will catch token when APNS is ready)
      messaging.onTokenRefresh.listen((newToken) {
        _currentToken = newToken;
        if (kDebugMode) {
          print('FCM Token obtained/refreshed: $newToken');
        }
        // Re-register token if user is logged in
        _registerTokenIfAuthenticated();
      });

      // Try to get FCM token (may fail if APNS token not ready yet in simulator)
      try {
        if (Platform.isIOS) {
          // Check if APNS token is available first
          try {
            final apnsToken = await messaging.getAPNSToken();
            if (apnsToken != null) {
              // APNS token available, get FCM token
              _currentToken = await messaging.getToken();
              if (_currentToken != null && kDebugMode) {
                print('FCM Token: $_currentToken');
              }
            } else {
              if (kDebugMode) {
                print('APNS token not available yet (simulator), token will be obtained when ready');
              }
            }
          } catch (apnsError) {
            if (kDebugMode) {
              print('APNS token check failed (normal in simulator): $apnsError');
              print('FCM token will be obtained automatically when APNS is ready');
            }
          }
        } else {
          // Android - get token directly
          _currentToken = await messaging.getToken();
          if (_currentToken != null && kDebugMode) {
            print('FCM Token: $_currentToken');
          }
        }
      } catch (e) {
        if (kDebugMode) {
          print('Warning: Could not get FCM token immediately: $e');
          print('Token will be obtained automatically when APNS is ready');
        }
        // Don't fail initialization - token refresh listener will get it later
      }

      // Handle foreground messages
      FirebaseMessaging.onMessage.listen(_handleForegroundMessage);

      // Handle notification taps (when app is in background)
      FirebaseMessaging.onMessageOpenedApp.listen(_handleNotificationTap);

      // Handle notification tap when app is launched from terminated state
      final initialMessage = await messaging.getInitialMessage();
      if (initialMessage != null) {
        _handleNotificationTap(initialMessage);
      }

      _initialized = true;
    } catch (e) {
      if (kDebugMode) {
        print('Error initializing FCM: $e');
      }
      // Don't rethrow - allow app to continue even if FCM initialization has issues
      // Token will be obtained later when APNS is ready
      _initialized = true; // Mark as initialized to prevent retry loops
    }
  }

  /// Initialize local notifications plugin
  Future<void> _initializeLocalNotifications() async {
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosSettings = DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
    );
    const initSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );

    await _localNotifications.initialize(
      initSettings,
      onDidReceiveNotificationResponse: (details) {
        // Handle notification tap from local notification
        // Payload is stored as JSON string, parse it back to Map
        if (details.payload != null && details.payload!.isNotEmpty) {
          try {
            final data = jsonDecode(details.payload!) as Map<String, dynamic>;
            NotificationHandler.handleNotificationTap(data);
          } catch (e) {
            if (kDebugMode) {
              print('Error parsing notification payload: $e');
            }
          }
        }
      },
    );

    // Create notification channel for Android
    if (Platform.isAndroid) {
      const androidChannel = AndroidNotificationChannel(
        'high_importance_channel',
        'High Importance Notifications',
        description: 'This channel is used for important notifications.',
        importance: Importance.high,
      );
      await _localNotifications
          .resolvePlatformSpecificImplementation<
              AndroidFlutterLocalNotificationsPlugin>()
          ?.createNotificationChannel(androidChannel);
    }
  }

  /// Request notification permissions
  Future<void> _requestPermissions() async {
    if (Platform.isIOS) {
      final settings = await messaging.requestPermission(
        alert: true,
        badge: true,
        sound: true,
        provisional: false,
      );
      if (kDebugMode) {
        print('Notification permission status: ${settings.authorizationStatus}');
      }
    } else if (Platform.isAndroid) {
      // Android 13+ requires runtime permission
      final androidImplementation = _localNotifications
          .resolvePlatformSpecificImplementation<
              AndroidFlutterLocalNotificationsPlugin>();
      await androidImplementation?.requestNotificationsPermission();
    }
  }

  /// Handle foreground messages
  Future<void> _handleForegroundMessage(RemoteMessage message) async {
    if (kDebugMode) {
      print('Foreground message received: ${message.messageId}');
      print('Title: ${message.notification?.title}');
      print('Body: ${message.notification?.body}');
      print('Data: ${message.data}');
    }

    // Show local notification when app is in foreground
    if (message.notification != null) {
      await _showLocalNotification(message);
    }
  }

  /// Show local notification
  Future<void> _showLocalNotification(RemoteMessage message) async {
    final notification = message.notification;
    if (notification == null) return;

    final androidDetails = AndroidNotificationDetails(
      'high_importance_channel',
      'High Importance Notifications',
      channelDescription: 'This channel is used for important notifications.',
      importance: Importance.high,
      priority: Priority.high,
      icon: '@mipmap/ic_launcher',
    );

    final iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    final details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    // Use notification ID from message or generate one
    final notificationId = message.messageId?.hashCode ?? DateTime.now().millisecondsSinceEpoch;

    // Store data as JSON string for payload
    final payload = jsonEncode(message.data);
    
    await _localNotifications.show(
      notificationId,
      notification.title,
      notification.body,
      details,
      payload: payload,
    );
  }

  /// Handle notification tap
  void _handleNotificationTap(RemoteMessage message) {
    if (kDebugMode) {
      print('Notification tapped: ${message.messageId}');
      print('Data: ${message.data}');
    }
    NotificationHandler.handleNotificationTap(message.data);
  }

  /// Register FCM token with backend
  Future<void> registerToken() async {
    if (_currentToken == null) {
      if (kDebugMode) {
        print('No FCM token available');
      }
      return;
    }

    try {
      final deviceInfo = await _getDeviceInfo();
      
      await ApiClient().post(
        ApiEndpoints.fcmRegister,
        data: {
          'token': _currentToken,
          'device_type': deviceInfo['device_type'],
          'device_name': deviceInfo['device_name'],
          'platform': deviceInfo['platform'],
        },
      );
      
      if (kDebugMode) {
        print('FCM token registered successfully');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error registering FCM token: $e');
      }
      rethrow;
    }
  }

  /// Unregister FCM token from backend
  Future<void> unregisterToken() async {
    if (_currentToken == null) {
      if (kDebugMode) {
        print('No FCM token to unregister');
      }
      return;
    }

    try {
      await ApiClient().delete(
        ApiEndpoints.fcmUnregister,
        data: {'token': _currentToken},
      );
      
      if (kDebugMode) {
        print('FCM token unregistered successfully');
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error unregistering FCM token: $e');
      }
      // Don't rethrow - token might already be deleted
    }
  }

  /// Register token if user is authenticated (called on token refresh)
  Future<void> _registerTokenIfAuthenticated() async {
    // Check if user is authenticated by checking if API client has auth token
    // This is a simple check - in production, you might want to use a proper auth state check
    try {
      await registerToken();
    } catch (e) {
      if (kDebugMode) {
        print('Could not register refreshed token (user might not be logged in): $e');
      }
    }
  }

  /// Get device information
  Future<Map<String, String>> _getDeviceInfo() async {
    final deviceInfo = DeviceInfoPlugin();
    String deviceType = 'unknown';
    String deviceName = 'unknown';
    String platform = Platform.operatingSystem;

    if (Platform.isAndroid) {
      final androidInfo = await deviceInfo.androidInfo;
      deviceType = '${androidInfo.brand} ${androidInfo.model}';
      deviceName = androidInfo.model;
      platform = 'android';
    } else if (Platform.isIOS) {
      final iosInfo = await deviceInfo.iosInfo;
      deviceType = '${iosInfo.name} ${iosInfo.model}';
      deviceName = iosInfo.name;
      platform = 'ios';
    }

    return {
      'device_type': deviceType,
      'device_name': deviceName,
      'platform': platform,
    };
  }

  Future<void> updateBadgeCount(int count) async {
    try {
      if (Platform.isIOS) {
        final iosImplementation = _localNotifications
            .resolvePlatformSpecificImplementation<
                IOSFlutterLocalNotificationsPlugin>();
        await iosImplementation?.requestPermissions(
          alert: true,
          badge: true,
          sound: true,
        );
        await iosImplementation?.requestPermissions(
          alert: false,
          badge: true,
          sound: false,
        );
        await _localNotifications.show(
          999999,
          null,
          null,
          NotificationDetails(
            iOS: DarwinNotificationDetails(
              presentAlert: false,
              presentBadge: true,
              presentSound: false,
              badgeNumber: count,
            ),
          ),
        );
        await _localNotifications.cancel(999999);
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error updating badge count: $e');
      }
    }
  }

  Future<void> refreshBadgeCount() async {
    try {
      final response =
          await ApiClient().get(ApiEndpoints.notificationsUnreadCount);
      final data = response.data;
      if (data is Map && data['success'] == true) {
        final inner = data['data'];
        int count = 0;
        if (inner is Map && inner['count'] != null) {
          final c = inner['count'];
          if (c is int) count = c;
          if (c is num) count = c.toInt();
        }
        await updateBadgeCount(count);
      }
    } catch (e) {
      if (kDebugMode) {
        print('Error refreshing badge count: $e');
      }
    }
  }
}
