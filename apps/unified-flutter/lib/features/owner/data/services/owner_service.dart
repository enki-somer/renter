import 'package:dio/dio.dart';
import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/config/app_config.dart';
import '../../domain/models/owner_dashboard.dart';
import '../../domain/models/owner_building.dart';
import '../../domain/models/owner_unit.dart';
import '../../domain/models/owner_financial_summary.dart';
import '../../domain/models/audit_trail_item.dart';
import '../../domain/models/owner_receipt.dart';
import '../../domain/models/owner_complaint_item.dart';
import '../../domain/models/lease_cancellation_refund_item.dart';

class OwnerService {
  final ApiClient _apiClient = ApiClient();

  // Get owner dashboard
  Future<OwnerDashboard> getDashboard({
    int? month,
    int? year,
    String? buildingId,
  }) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerDashboard(
          month: month,
          year: year,
          buildingId: buildingId,
        ),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return OwnerDashboard.fromJson(
            data[AppConfig.dataKey] as Map<String, dynamic>);
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get building details
  Future<BuildingDetails> getBuildingDetails(String buildingId) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerBuildingDetails(buildingId),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return BuildingDetails.fromJson(
            data[AppConfig.dataKey] as Map<String, dynamic>);
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get audit trail
  Future<List<AuditTrailItem>> getAuditTrail({
    int? month,
    int? year,
    String? buildingId,
  }) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerAuditTrail(
          month: month,
          year: year,
          buildingId: buildingId,
        ),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        final items = data[AppConfig.dataKey] as List<dynamic>;
        return items.map((e) => AuditTrailItem.fromJson(e)).toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get financial summary
  Future<OwnerFinancialSummary> getFinancialSummary({
    int? month,
    int? year,
    String? buildingId,
  }) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerFinancialSummary(
          month: month,
          year: year,
          buildingId: buildingId,
        ),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return OwnerFinancialSummary.fromJson(
            data[AppConfig.dataKey] as Map<String, dynamic>);
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get receipts
  Future<List<OwnerReceipt>> getReceipts({
    int? month,
    int? year,
    String? buildingId,
  }) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerReceipts(
          month: month,
          year: year,
          buildingId: buildingId,
        ),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        final items = data[AppConfig.dataKey] as List<dynamic>;
        return items.map((e) => OwnerReceipt.fromJson(e)).toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get expense receipts
  Future<List<OwnerReceipt>> getExpenseReceipts({
    int? month,
    int? year,
    String? buildingId,
  }) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerExpenseReceipts(
          month: month,
          year: year,
          buildingId: buildingId,
        ),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        final items = data[AppConfig.dataKey] as List<dynamic>;
        return items.map((e) => OwnerReceipt.fromJson(e)).toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  Future<List<LeaseCancellationRefundItem>> getLeaseCancellationRefunds({
    String? buildingId,
  }) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerLeaseCancellationRefunds(buildingId: buildingId),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        final items = data[AppConfig.dataKey] as List<dynamic>;
        return items
            .map((e) => LeaseCancellationRefundItem.fromJson(
                e as Map<String, dynamic>))
            .toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get owner complaints (read-only)
  Future<List<OwnerComplaintItem>> getComplaints({String? buildingId}) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerComplaints(buildingId: buildingId),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        final items = data[AppConfig.dataKey] as List<dynamic>;
        return items
            .map((e) => OwnerComplaintItem.fromJson(e as Map<String, dynamic>))
            .toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get renters
  Future<List<Renter>> getRenters({String? buildingId}) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerRenters(buildingId: buildingId),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        final items = data[AppConfig.dataKey] as List<dynamic>;
        return items.map((e) => Renter.fromJson(e)).toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get insurance deposits (owner-scoped)
  Future<List<Map<String, dynamic>>> getInsuranceDeposits(String ownerId) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.ownerInsuranceDepositsForOwner(ownerId),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        final items = data[AppConfig.dataKey] as List<dynamic>;
        return items.map((e) => e as Map<String, dynamic>).toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get owner profile
  Future<Map<String, dynamic>> getProfile() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.ownerProfile());

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return data[AppConfig.dataKey] as Map<String, dynamic>;
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Update owner profile
  Future<Map<String, dynamic>> updateProfile(FormData formData) async {
    try {
      final response = await _apiClient.dio.put(
        ApiEndpoints.ownerProfile(),
        data: formData,
        options: Options(
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        ),
      );

      final data = response.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return data[AppConfig.dataKey] as Map<String, dynamic>;
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Change owner password
  Future<void> changePassword(String currentPassword, String newPassword) async {
    try {
      await _apiClient.put(
        ApiEndpoints.ownerPassword(),
        data: {
          'current_password': currentPassword,
          'new_password': newPassword,
        },
      );
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }
}

class BuildingDetails {
  final Building building;
  final List<OwnerUnit> units;

  BuildingDetails({
    required this.building,
    required this.units,
  });

  factory BuildingDetails.fromJson(Map<String, dynamic> json) {
    return BuildingDetails(
      building: Building.fromJson(json['building'] ?? {}),
      units: (json['units'] as List<dynamic>?)
              ?.map((e) => OwnerUnit.fromJson(e))
              .toList() ??
          [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'building': building.toJson(),
      'units': units.map((e) => e.toJson()).toList(),
    };
  }
}
