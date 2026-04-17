import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/core/config/app_config.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:dio/dio.dart';

class ContractRemoteDataSource {
  final ApiClient _apiClient = ApiClient();

  // Get contract HTML
  Future<String> getContractHTML(String leaseId, {String? version}) async {
    try {
      final response = await _apiClient.dio.get(
        ApiEndpoints.contractHTML(leaseId, version: version),
        options: Options(
          responseType: ResponseType.plain,
        ),
      );
      
      // HTML is returned as plain text
      if (response.data is String) {
        return response.data as String;
      }
      
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get contract PDF preview (base64)
  Future<String> getContractPDFPreview(String leaseId) async {
    try {
      final response = await _apiClient.get(ApiEndpoints.contractPDFPreview(leaseId));
      final data = response.data;
      
      if (data is Map && data[AppConfig.dataKey] != null) {
        final pdfData = data[AppConfig.dataKey] as Map<String, dynamic>;
        if (pdfData['pdf'] != null) {
          return pdfData['pdf'] as String;
        }
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Download contract PDF
  Future<List<int>> downloadContractPDF(String leaseId) async {
    try {
      final response = await _apiClient.dio.get(
        ApiEndpoints.contractPDFDownload(leaseId),
        options: Options(
          responseType: ResponseType.bytes,
        ),
      );
      
      // PDF is returned as bytes
      if (response.data is List<int>) {
        return response.data as List<int>;
      }
      
      // If response.data is Uint8List or similar
      if (response.data is List) {
        return List<int>.from(response.data);
      }
      
      throw ApiException('Invalid PDF response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }
}
