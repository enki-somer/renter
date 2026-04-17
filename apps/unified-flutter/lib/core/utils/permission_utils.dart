import 'package:permission_handler/permission_handler.dart';
import 'package:flutter/material.dart';

/// Utility class for handling permissions
class PermissionUtils {
  /// Request camera permission
  static Future<bool> requestCameraPermission() async {
    final status = await Permission.camera.request();
    return status.isGranted;
  }

  /// Request photos/gallery permission
  static Future<bool> requestPhotosPermission() async {
    if (await Permission.photos.isGranted) {
      return true;
    }
    
    final status = await Permission.photos.request();
    return status.isGranted;
  }

  /// Check if camera permission is granted
  static Future<bool> isCameraPermissionGranted() async {
    final status = await Permission.camera.status;
    return status.isGranted;
  }

  /// Check if photos permission is granted
  static Future<bool> isPhotosPermissionGranted() async {
    final status = await Permission.photos.status;
    return status.isGranted;
  }

  /// Request camera permission and show dialog if denied
  static Future<bool> requestCameraPermissionWithDialog(BuildContext context) async {
    final isGranted = await isCameraPermissionGranted();
    if (isGranted) {
      return true;
    }

    final requested = await requestCameraPermission();
    if (requested) {
      return true;
    }

    // Show dialog if permission is denied
    if (context.mounted) {
      final shouldOpenSettings = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text('إذن الكاميرا مطلوب'),
          content: const Text(
            'يحتاج التطبيق إلى إذن الوصول إلى الكاميرا لالتقاط صورة للملف الشخصي. يرجى تفعيل الإذن من الإعدادات.',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('إلغاء'),
            ),
            TextButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('فتح الإعدادات'),
            ),
          ],
        ),
      );

      if (shouldOpenSettings == true) {
        await openAppSettings();
      }
    }

    return false;
  }

  /// Request photos permission and show dialog if denied
  static Future<bool> requestPhotosPermissionWithDialog(BuildContext context) async {
    final isGranted = await isPhotosPermissionGranted();
    if (isGranted) {
      return true;
    }

    final requested = await requestPhotosPermission();
    if (requested) {
      return true;
    }

    // Show dialog if permission is denied
    if (context.mounted) {
      final shouldOpenSettings = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text('إذن معرض الصور مطلوب'),
          content: const Text(
            'يحتاج التطبيق إلى إذن الوصول إلى معرض الصور لاختيار صورة للملف الشخصي. يرجى تفعيل الإذن من الإعدادات.',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('إلغاء'),
            ),
            TextButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('فتح الإعدادات'),
            ),
          ],
        ),
      );

      if (shouldOpenSettings == true) {
        await openAppSettings();
      }
    }

    return false;
  }
}
