import 'package:dio/dio.dart';
import '../../storage/secure_storage.dart';

class ErrorInterceptor extends Interceptor {
  final SecureStorage _storage = SecureStorage();

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    // Handle 401 errors - clear token
    if (err.response?.statusCode == 401) {
      _storage.deleteToken();
    }
    
    // Pass through the error (ApiException conversion happens in catch blocks)
    handler.next(err);
  }
}
