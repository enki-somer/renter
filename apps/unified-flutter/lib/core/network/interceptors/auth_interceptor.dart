import 'package:dio/dio.dart';
import '../../storage/secure_storage.dart';

class AuthInterceptor extends Interceptor {
  final SecureStorage _storage = SecureStorage();

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) async {
    // Get token from secure storage
    final token = await _storage.getToken();
    
    if (token != null) {
      options.headers['Authorization'] = 'Bearer $token';
    }
    
    handler.next(options);
  }

  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    // Store token from login response
    if (response.requestOptions.path.contains('/auth/login')) {
      final data = response.data;
      if (data is Map && data['data'] != null && data['data']['token'] != null) {
        _storage.saveToken(data['data']['token']);
      }
    }
    
    // Clear token on logout
    if (response.requestOptions.path.contains('/auth/logout')) {
      _storage.deleteToken();
    }
    
    handler.next(response);
  }
}
