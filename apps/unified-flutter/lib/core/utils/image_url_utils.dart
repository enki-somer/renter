import '../config/api_config.dart';
import '../storage/secure_storage.dart';

/// Utility class for converting backend image paths to full URLs
/// Handles images persisted in production at /uploads/ directory
/// Supports bills, complaints, expenses, and other upload types
class ImageUrlUtils {
  static final SecureStorage _storage = SecureStorage();

  /// Convert backend image path to full URL
  ///
  /// Handles paths like:
  /// - `/uploads/bills/file.jpg` -> `{baseUrl}/uploads/bills/file.jpg`
  /// - `/uploads/complaints/file.jpg` -> `{baseUrl}/uploads/complaints/file.jpg`
  /// - `/uploads/profile/file.jpg` -> `{baseUrl}/uploads/profile/file.jpg`
  /// - `/api/uploads/bills/file.jpg` -> `{baseUrl}/uploads/bills/file.jpg` (removes /api prefix)
  /// - `/api/uploads/complaints/file.jpg` -> `{baseUrl}/uploads/complaints/file.jpg` (removes /api prefix)
  /// - `http://...` or `https://...` -> returns as-is
  /// - `null` or empty -> returns null
  static String? getImageUrl(String? imageUrl) {
    if (imageUrl == null || imageUrl.isEmpty) {
      return null;
    }

    // If already a full URL (http/https), return as-is
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }

    // If it's a data URI (base64 encoded image), return as-is
    // Profile pictures are stored as data URIs: data:image/jpeg;base64,/9j/4AAQ...
    if (imageUrl.startsWith('data:')) {
      return imageUrl;
    }

    // Handle upload paths (including profile pictures)
    if (imageUrl.startsWith('/uploads/')) {
      // Direct upload path: /uploads/bills/file.jpg or /uploads/profile/file.jpg
      final baseUrl = ApiConfig.baseUrl;
      // Remove /api from baseUrl if present, then append the path
      final cleanBaseUrl = baseUrl.replaceAll('/api', '');
      return '$cleanBaseUrl$imageUrl';
    }

    if (imageUrl.startsWith('/api/uploads/')) {
      // Path with /api prefix: /api/uploads/bills/file.jpg
      // Remove /api prefix and prepend baseUrl
      final pathWithoutApi = imageUrl.replaceFirst('/api', '');
      final baseUrl = ApiConfig.baseUrl;
      final cleanBaseUrl = baseUrl.replaceAll('/api', '');
      return '$cleanBaseUrl$pathWithoutApi';
    }

    // If path doesn't start with /uploads/, assume it's relative to baseUrl
    if (imageUrl.startsWith('/')) {
      final baseUrl = ApiConfig.baseUrl;
      final cleanBaseUrl = baseUrl.replaceAll('/api', '');
      return '$cleanBaseUrl$imageUrl';
    }

    // Return as-is if doesn't match expected patterns
    return imageUrl;
  }

  /// Get HTTP headers with Authorization token for authenticated image requests
  /// Returns empty map if token is not available
  static Future<Map<String, String>> getImageHeaders() async {
    final token = await _storage.getToken();
    if (token != null) {
      return {'Authorization': 'Bearer $token'};
    }
    return {};
  }
}
