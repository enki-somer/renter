import 'package:dio/dio.dart';
import '../services/owner_service.dart';
import '../../domain/models/owner_dashboard.dart';
import '../../domain/models/owner_unit.dart';
import '../../domain/models/owner_financial_summary.dart';
import '../../domain/models/audit_trail_item.dart';
import '../../domain/models/owner_receipt.dart';
import '../../domain/models/owner_complaint_item.dart';
import '../../domain/models/lease_cancellation_refund_item.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';

// Re-export BuildingDetails from service
export '../services/owner_service.dart' show BuildingDetails;

class OwnerRepository {
  final OwnerService _ownerService = OwnerService();

  // Get owner dashboard
  Future<OwnerDashboard> getDashboard({
    int? month,
    int? year,
    String? buildingId,
  }) async {
    try {
      return await _ownerService.getDashboard(
        month: month,
        year: year,
        buildingId: buildingId,
      );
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
      return await _ownerService.getBuildingDetails(buildingId);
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
      return await _ownerService.getAuditTrail(
        month: month,
        year: year,
        buildingId: buildingId,
      );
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
      return await _ownerService.getFinancialSummary(
        month: month,
        year: year,
        buildingId: buildingId,
      );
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
      return await _ownerService.getReceipts(
        month: month,
        year: year,
        buildingId: buildingId,
      );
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
      return await _ownerService.getExpenseReceipts(
        month: month,
        year: year,
        buildingId: buildingId,
      );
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
      return await _ownerService.getLeaseCancellationRefunds(
        buildingId: buildingId,
      );
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get owner complaints
  Future<List<OwnerComplaintItem>> getComplaints({String? buildingId}) async {
    try {
      return await _ownerService.getComplaints(buildingId: buildingId);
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
      return await _ownerService.getRenters(buildingId: buildingId);
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Get insurance deposits
  Future<List<Map<String, dynamic>>> getInsuranceDeposits(String ownerId) async {
    try {
      return await _ownerService.getInsuranceDeposits(ownerId);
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
      return await _ownerService.getProfile();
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
      return await _ownerService.updateProfile(formData);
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
      return await _ownerService.changePassword(currentPassword, newPassword);
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }
}
