import 'package:dio/dio.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;
  final dynamic data;

  ApiException(this.message, {this.statusCode, this.data});

  factory ApiException.fromDioError(dynamic error) {
    if (error is DioException) {
      if (error.response != null) {
        // Server responded with error
        final statusCode = error.response!.statusCode;
        final data = error.response!.data;
        final message = data is Map && data['message'] != null
            ? data['message'].toString()
            : 'Request failed with status $statusCode';
        
        return ApiException(message, statusCode: statusCode, data: data);
      } else if (error.type == DioExceptionType.connectionTimeout ||
                 error.type == DioExceptionType.receiveTimeout ||
                 error.type == DioExceptionType.sendTimeout) {
        return ApiException('Connection timeout');
      } else if (error.type == DioExceptionType.connectionError) {
        return ApiException('No internet connection');
      } else {
        return ApiException(error.message ?? 'Unknown error occurred');
      }
    } else {
      return ApiException(error.toString());
    }
  }

  @override
  String toString() => message;
}
