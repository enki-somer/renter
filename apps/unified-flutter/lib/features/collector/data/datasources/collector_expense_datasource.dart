import 'package:almalakya_mobile/core/constants/error_strings.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/features/collector/data/models/expense_receipt.dart';
import 'package:dio/dio.dart';

class CollectorExpenseDataSource {
  final ApiClient _apiClient = ApiClient();

  Future<List<ExpenseReceipt>> getMyExpenses({String? buildingId}) async {
    try {
      final q = <String, dynamic>{};
      if (buildingId != null) q['building_id'] = buildingId;
      final response = await _apiClient.get(
        ApiEndpoints.collectorExpenses,
        queryParameters: q.isEmpty ? null : q,
      );
      final list = _parseList(response.data);
      return list
          .map((e) => ExpenseReceipt.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<ExpenseReceipt> uploadExpense({
    required double amount,
    String? filePath,
    String? buildingId,
    String? description,
    String? descriptionAr,
  }) async {
    try {
      final map = <String, dynamic>{'amount': amount};
      if (filePath != null && filePath.isNotEmpty) {
        map['receipt_file'] = await MultipartFile.fromFile(filePath);
      }
      if (buildingId != null && buildingId.isNotEmpty) map['building_id'] = buildingId;
      if (description != null && description.isNotEmpty) map['description'] = description;
      if (descriptionAr != null && descriptionAr.isNotEmpty) map['description_ar'] = descriptionAr;
      final formData = FormData.fromMap(map);
      final response = await _apiClient.dio.post(
        ApiEndpoints.collectorExpenses,
        data: formData,
        options: Options(
          contentType: 'multipart/form-data',
          headers: <String, dynamic>{},
        ),
      );
      final data = response.data;
      if (data is Map<String, dynamic> && data['data'] != null) {
        return ExpenseReceipt.fromJson(data['data'] as Map<String, dynamic>);
      }
      if (data is Map<String, dynamic>) {
        return ExpenseReceipt.fromJson(data);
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
