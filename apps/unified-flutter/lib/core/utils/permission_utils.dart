import 'package:device_info_plus/device_info_plus.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:permission_handler/permission_handler.dart';

/// Utility class for handling permissions
class PermissionUtils {
  /// Android 13+ (API 33): system Photo Picker does not require READ_MEDIA_IMAGES / [Permission.photos].
  static Future<bool> _usesAndroidPhotoPickerWithoutGalleryPermission() async {
    if (kIsWeb) return false;
    if (defaultTargetPlatform != TargetPlatform.android) return false;
    final info = await DeviceInfoPlugin().androidInfo;
    return info.version.sdkInt >= 33;
  }

  /// Request camera permission
  static Future<bool> requestCameraPermission() async {
    final status = await Permission.camera.request();
    return status.isGranted;
  }

  /// Request photos/gallery permission (not used on Android 13+ when using system Photo Picker).
  static Future<bool> requestPhotosPermission() async {
    if (await _usesAndroidPhotoPickerWithoutGalleryPermission()) {
      return true;
    }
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
    if (await _usesAndroidPhotoPickerWithoutGalleryPermission()) {
      return true;
    }
    final status = await Permission.photos.status;
    return status.isGranted;
  }

  /// Request camera permission and show dialog if denied
  static Future<bool> requestCameraPermissionWithDialog(
      BuildContext context) async {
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
            'يحتاج التطبيق إلى إذن الوصول إلى الكاميرا لالتقاط صورة. يرجى تفعيل الإذن من الإعدادات.',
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

  /// Request photos/gallery access before opening the gallery picker.
  /// On Android 13+ with Photo Picker, no runtime permission is required.
  static Future<bool> requestPhotosPermissionWithDialog(
      BuildContext context) async {
    if (await _usesAndroidPhotoPickerWithoutGalleryPermission()) {
      return true;
    }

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
            'يحتاج التطبيق إلى إذن الوصول إلى معرض الصور لاختيار صورة. يرجى تفعيل الإذن من الإعدادات.',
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
