import 'package:almalakya_mobile/core/constants/error_strings.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_dashboard.dart';
import 'package:almalakya_mobile/features/collector/data/models/record_collection_request.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_complaint.dart';
import 'package:almalakya_mobile/features/common/data/models/payment_receipt.dart';
import 'package:almalakya_mobile/features/common/data/models/building.dart';

class CollectorRemoteDataSource {
  final ApiClient _apiClient = ApiClient();

  Future<List<Building>> getMyBuildings() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.collectorBuildings);
      final list = _parseList(response);
      return list
          .map((e) => Building.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<CollectorDashboardResponse> getDashboard({
    required int month,
    required int year,
    String? buildingId,
  }) async {
    try {
      final q = <String, dynamic>{'month': month, 'year': year};
      if (buildingId != null) q['building_id'] = buildingId;
      final response = await _apiClient.get(
        ApiEndpoints.collectorDashboard,
        queryParameters: q,
      );
      return _parseData(response, CollectorDashboardResponse.fromJson);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<List<UnitWithRenter>> getMyUnits({
    int? month,
    int? year,
    String? buildingId,
  }) async {
    try {
      final q = <String, dynamic>{};
      if (month != null) q['month'] = month;
      if (year != null) q['year'] = year;
      if (buildingId != null) q['building_id'] = buildingId;
      final response = await _apiClient.get(
        ApiEndpoints.collectorUnits,
        queryParameters: q.isEmpty ? null : q,
      );
      final list = _parseList(response);
      return list.map((e) => UnitWithRenter.fromJson(e)).toList();
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<RecordCollectionResult> recordCollection(
      RecordCollectionRequest request) async {
    try {
      final body = request.toJson();
      body.removeWhere((_, value) => value == null);
      final response = await _apiClient.post(
        ApiEndpoints.collectorCollections,
        data: body,
      );
      final data = _extractData(response);
      return RecordCollectionResult(
        payment: data['payment'],
        receipt: PaymentReceipt.fromJson(
            (data['receipt'] as Map<String, dynamic>)),
        transactionId: data['transaction_id'] as String? ?? '',
      );
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<List<PaymentReceipt>> getReceiptsByLease(String leaseId) async {
    try {
      final response = await _apiClient
          .get(ApiEndpoints.collectorReceiptsByLease(leaseId));
      final list = _parseList(response);
      return list
          .map((e) => PaymentReceipt.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<List<CollectorComplaint>> getComplaints({String? status}) async {
    try {
      final q = status != null ? {'status': status} : null;
      final response = await _apiClient.get(
        ApiEndpoints.adminComplaints,
        queryParameters: q,
      );
      final list = _parseList(response);
      return list
          .map((e) => CollectorComplaint.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<void> updateComplaintStatus(String id, String status) async {
    try {
      await _apiClient.put(
        ApiEndpoints.adminComplaintUpdateStatus(id),
        data: {'status': status},
      );
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<void> resolveComplaint(String id, {String? responseAr}) async {
    try {
      await _apiClient.put(
        ApiEndpoints.adminComplaintResolve(id),
        data: responseAr != null ? {'response_ar': responseAr} : null,
      );
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<Map<String, dynamic>> updateProfile({String? name, String? phone}) async {
    try {
      final body = <String, dynamic>{};
      if (name != null) body['name'] = name;
      if (phone != null) body['phone'] = phone;
      final response = await _apiClient.put(
        ApiEndpoints.collectorProfile,
        data: body,
      );
      return _extractData(response);
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      await _apiClient.put(
        ApiEndpoints.collectorPassword,
        data: {
          'current_password': currentPassword,
          'new_password': newPassword,
        },
      );
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException.fromDioError(e);
    }
  }

  T _parseData<T>(dynamic response, T Function(Map<String, dynamic>) fromJson) {
    final data = response.data;
    if (data is Map<String, dynamic> && data['data'] != null) {
      return fromJson(data['data'] as Map<String, dynamic>);
    }
    if (data is Map<String, dynamic>) return fromJson(data);
    throw ApiException(ErrorStrings.invalidResponseFormat);
  }

  List<dynamic> _parseList(dynamic response) {
    final data = response.data;
    if (data is Map && data['data'] != null) {
      final d = data['data'];
      if (d is List) return d;
    }
    if (data is List) return data;
    return [];
  }

  Map<String, dynamic> _extractData(dynamic response) {
    final data = response.data;
    if (data is Map<String, dynamic> && data['data'] != null) {
      return data['data'] as Map<String, dynamic>;
    }
    if (data is Map<String, dynamic>) return data;
    throw ApiException(ErrorStrings.invalidResponseFormat);
  }
}

class RecordCollectionResult {
  final dynamic payment;
  final PaymentReceipt receipt;
  final String transactionId;

  RecordCollectionResult({
    required this.payment,
    required this.receipt,
    required this.transactionId,
  });
}
