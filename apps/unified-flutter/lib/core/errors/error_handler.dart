import 'api_exception.dart';

class ErrorHandler {
  static String getErrorMessage(dynamic error) {
    if (error is ApiException) {
      return error.message;
    } else if (error is Exception) {
      return error.toString();
    } else {
      return 'An unexpected error occurred';
    }
  }

  static bool isNetworkError(dynamic error) {
    if (error is ApiException) {
      return error.statusCode == null;
    }
    return false;
  }

  static bool isUnauthorized(dynamic error) {
    if (error is ApiException) {
      return error.statusCode == 401;
    }
    return false;
  }
}
