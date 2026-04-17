import 'package:flutter/foundation.dart';

class ApiConfig {
  // Default dev backend IP (can be overridden with --dart-define=DEV_HOST=...)
  static const String defaultDevHost = '192.168.110.117';
  static const int devPort = 5000;
  static const String prodUrl = 'https://mobile.almalakya.sbs/api';

  // Dev when: debug build (kDebugMode) OR DEV_HOST passed; prod when release + no DEV_HOST
  static bool get isProduction {
    if (kDebugMode) return false; // Always dev in debug builds
    final devHost = const String.fromEnvironment('DEV_HOST', defaultValue: '');
    return devHost.isEmpty;
  }

  // Get API base URL
  static String get baseUrl {
    if (isProduction) {
      return prodUrl;
    } else {
      final devHost = const String.fromEnvironment('DEV_HOST',
          defaultValue: defaultDevHost);
      final url = 'http://$devHost:$devPort/api';
      if (kDebugMode) debugPrint('ApiConfig: using dev backend $url');
      return url;
    }
  }

  // Timeout configurations
  static const Duration connectTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);
  static const Duration sendTimeout = Duration(seconds: 30);
}
