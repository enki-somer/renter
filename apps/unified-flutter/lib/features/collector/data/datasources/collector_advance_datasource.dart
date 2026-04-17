import 'package:almalakya_mobile/core/constants/error_strings.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_advance.dart';
import 'package:dio/dio.dart';

class CollectorAdvanceDataSource {
  final ApiClient _apiClient = ApiClient();

  Future<List<CollectorAdvance>> getMyCreatedAdvances() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.collectorAdvances);
      final list = _parseList(response.data);
      return list
          .map((e) => CollectorAdvance.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<CollectorAdvance> createAdvanceForOwner({
    required String ownerId,
    required double amount,
    String? buildingId,
    String? notes,
    String? notesAr,
    String? receiptFilePath,
  }) async {
    try {
      final map = <String, dynamic>{
        'owner_id': ownerId,
        'transaction_type': 'loan',
        'amount': amount,
      };
      if (buildingId != null && buildingId.isNotEmpty) map['building_id'] = buildingId;
      if (notes != null && notes.isNotEmpty) map['notes'] = notes;
      if (notesAr != null && notesAr.isNotEmpty) map['notes_ar'] = notesAr;

      Response response;
      if (receiptFilePath != null && receiptFilePath.isNotEmpty) {
        map['receipt_file'] = await MultipartFile.fromFile(receiptFilePath);
        final formData = FormData.fromMap(map);
        response = await _apiClient.dio.post(
          ApiEndpoints.advances,
          data: formData,
          options: Options(contentType: 'multipart/form-data'),
        );
      } else {
        response = await _apiClient.dio.post(
          ApiEndpoints.advances,
          data: map,
        );
      }

      final data = response.data;
      if (data is Map<String, dynamic> && data['data'] != null) {
        return CollectorAdvance.fromJson(data['data'] as Map<String, dynamic>);
      }
      if (data is Map<String, dynamic>) {
        return CollectorAdvance.fromJson(data);
      }
      throw ApiException(ErrorStrings.invalidResponseFormat);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  List<dynamic> _parseList(dynamic data) {
    if (data is Map && data['data'] != null) {
      final d = data['data'];
      if (d is List) return d;
    }
    if (data is List) return data;
    return [];
  }
}
