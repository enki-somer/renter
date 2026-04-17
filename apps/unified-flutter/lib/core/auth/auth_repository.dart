import 'auth_service.dart';
import '../storage/secure_storage.dart';
import '../errors/api_exception.dart';

class AuthRepository {
  final AuthService _authService = AuthService();
  final SecureStorage _storage = SecureStorage();

  // Login
  Future<Map<String, dynamic>> login(String emailOrPhone, String password) async {
    try {
      final response = await _authService.login(emailOrPhone, password);
      
      // Token is stored by AuthInterceptor
      // User data is in response
      return response;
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
      await _authService.logout();
      await _storage.deleteToken();
    } catch (e) {
      // Even if API call fails, clear local token
      await _storage.deleteToken();
      throw ApiException.fromDioError(e);
    }
  }

  // Get current user (for auto-login)
  Future<Map<String, dynamic>?> getMe() async {
    try {
      return await _authService.getMe();
    } catch (e) {
      // If 401, clear token and return null
      if (e is ApiException && e.statusCode == 401) {
        await _storage.deleteToken();
        return null;
      }
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Check if user is authenticated (has token)
  Future<bool> isAuthenticated() async {
    final token = await _storage.getToken();
    return token != null && token.isNotEmpty;
  }
}
