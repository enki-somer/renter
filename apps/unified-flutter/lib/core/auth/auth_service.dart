import '../network/api_client.dart';
import '../network/endpoints.dart';
import '../errors/api_exception.dart';
import '../config/app_config.dart';

class AuthService {
  final ApiClient _apiClient = ApiClient();

  // Login
  Future<Map<String, dynamic>> login(String emailOrPhone, String password) async {
    try {
      final response = await _apiClient.post(
        ApiEndpoints.login,
        data: {
          'email_or_phone': emailOrPhone,
          'password': password,
        },
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return data[AppConfig.dataKey] as Map<String, dynamic>;
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Logout
  Future<void> logout() async {
    try {
      await _apiClient.post(ApiEndpoints.logout);
    } catch (e) {
      // Even if logout fails, we should continue
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get current user
  Future<Map<String, dynamic>?> getMe() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.me);
      final data = response.data;
      
      if (data is Map && data[AppConfig.dataKey] != null) {
        final userData = data[AppConfig.dataKey];
        if (userData is Map && userData['user'] != null) {
          return userData['user'] as Map<String, dynamic>;
        }
        return userData as Map<String, dynamic>?;
      }
      return null;
    } catch (e) {
      // Return null if 401 (not authenticated)
      if (e is ApiException && e.statusCode == 401) {
        return null;
      }
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }
}
