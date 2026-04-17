import 'dart:convert';

import 'package:almalakya_mobile/core/constants/error_strings.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:dio/dio.dart';

class CollectorBillsDataSource {
  final ApiClient _apiClient = ApiClient();

  Future<List<Map<String, dynamic>>> getCollectorBills() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.collectorBills);
      final list = _parseList(response.data);
      return list.map((e) => e as Map<String, dynamic>).toList();
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<List<Map<String, dynamic>>> getAvailableRecipients({String? buildingId}) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.collectorBillsRecipients(buildingId: buildingId),
      );
      final list = _parseList(response.data);
      return list.map((e) => e as Map<String, dynamic>).toList();
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<Map<String, dynamic>> uploadBill({
    required double amount,
    required List<String> recipientIds,
    String billType = 'combined',
    String? note,
    String? noteAr,
    String? filePath,
  }) async {
    try {
      final recipients = recipientIds
          .map((id) => <String, String>{'tenant_id': id})
          .toList();
      final map = <String, dynamic>{
        'amount': amount,
        'bill_type': billType,
        'recipients': jsonEncode(recipients),
        if (note != null && note.isNotEmpty) 'note': note,
        if (noteAr != null && noteAr.isNotEmpty) 'note_ar': noteAr,
      };
      if (filePath != null) {
        map['bill_image'] = await MultipartFile.fromFile(filePath);
      }
      final formData = FormData.fromMap(map);
      final response = await _apiClient.dio.post(
        ApiEndpoints.collectorBills,
        data: formData,
        options: Options(contentType: 'multipart/form-data'),
      );
      return _extractData(response);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<Map<String, dynamic>> updateBill(
    String billId, {
    String? note,
    String? noteAr,
    double? amount,
    String? billType,
  }) async {
    try {
      final data = <String, dynamic>{};
      if (note != null) data['note'] = note;
      if (noteAr != null) data['note_ar'] = noteAr;
      if (amount != null) data['amount'] = amount;
      if (billType != null) data['bill_type'] = billType;
      final response = await _apiClient.put(
        ApiEndpoints.collectorBill(billId),
        data: data,
      );
      return _extractData(response);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<Map<String, dynamic>> updateBillWithImage(
    String billId, {
    required String filePath,
    String? note,
    String? noteAr,
    double? amount,
    String? billType,
    List<String>? recipientIds,
  }) async {
    try {
      final formData = FormData.fromMap({
        'bill_image': await MultipartFile.fromFile(filePath),
        if (note != null) 'note': note,
        if (noteAr != null) 'note_ar': noteAr,
        if (amount != null) 'amount': amount,
        if (billType != null) 'bill_type': billType,
        if (recipientIds != null && recipientIds.isNotEmpty)
          'recipients': jsonEncode(
            recipientIds.map((id) => <String, String>{'tenant_id': id}).toList(),
          ),
      });
      final response = await _apiClient.dio.put(
        ApiEndpoints.collectorBill(billId),
        data: formData,
        options: Options(contentType: 'multipart/form-data'),
      );
      return _extractData(response);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<void> deleteBill(String billId) async {
    try {
      await _apiClient.delete(ApiEndpoints.collectorBill(billId));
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

  Map<String, dynamic> _extractData(dynamic response) {
    final data = response is Response ? response.data : response;
    if (data is Map<String, dynamic> && data['data'] != null) {
      return data['data'] as Map<String, dynamic>;
    }
    if (data is Map<String, dynamic>) return data;
    throw ApiException(ErrorStrings.invalidResponseFormat);
  }
}
