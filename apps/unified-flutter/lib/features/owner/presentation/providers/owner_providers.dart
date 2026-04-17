import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/repositories/owner_repository.dart';
import '../../domain/models/owner_dashboard.dart';
import '../../domain/models/owner_unit.dart';
import '../../domain/models/owner_financial_summary.dart';
import '../../domain/models/audit_trail_item.dart';
import '../../domain/models/owner_receipt.dart';
import '../../domain/models/owner_complaint_item.dart';
import '../../domain/models/lease_cancellation_refund_item.dart';
import '../../../../core/services/notification_service.dart';
import '../../../../core/auth/auth_provider.dart';

// Global Filter State
class OwnerFilterState {
  final DateTime date;
  final String? buildingId;

  OwnerFilterState({
    required this.date,
    this.buildingId,
  });

  OwnerFilterState copyWith({
    DateTime? date,
    String? buildingId,
  }) {
    return OwnerFilterState(
      date: date ?? this.date,
      buildingId: buildingId,
    );
  }
}

class OwnerFilterNotifier extends StateNotifier<OwnerFilterState> {
  OwnerFilterNotifier() : super(OwnerFilterState(date: DateTime.now()));

  void setDate(DateTime date) {
    state = OwnerFilterState(date: date, buildingId: state.buildingId);
  }

  void setBuildingId(String? buildingId) {
    state = OwnerFilterState(date: state.date, buildingId: buildingId);
  }
}

final ownerFilterProvider = StateNotifierProvider<OwnerFilterNotifier, OwnerFilterState>((ref) {
  return OwnerFilterNotifier();
});

// Repository provider
final ownerRepositoryProvider = Provider<OwnerRepository>((ref) {
  return OwnerRepository();
});

// Dashboard provider
final ownerDashboardProvider = FutureProvider.family<OwnerDashboard, DashboardParams>(
  (ref, params) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getDashboard(
      month: params.month,
      year: params.year,
      buildingId: params.buildingId,
    );
  },
);

class DashboardParams {
  final int? month;
  final int? year;
  final String? buildingId;

  DashboardParams({
    this.month,
    this.year,
    this.buildingId,
  });

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DashboardParams &&
          runtimeType == other.runtimeType &&
          month == other.month &&
          year == other.year &&
          buildingId == other.buildingId;

  @override
  int get hashCode => month.hashCode ^ year.hashCode ^ buildingId.hashCode;
}

// Building details provider
final ownerBuildingDetailsProvider =
    FutureProvider.family<BuildingDetails, String>(
  (ref, buildingId) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getBuildingDetails(buildingId);
  },
);

// Financial summary provider
final ownerFinancialSummaryProvider =
    FutureProvider.family<OwnerFinancialSummary, FinancialSummaryParams>(
  (ref, params) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getFinancialSummary(
      month: params.month,
      year: params.year,
      buildingId: params.buildingId,
    );
  },
);

class FinancialSummaryParams {
  final int? month;
  final int? year;
  final String? buildingId;

  FinancialSummaryParams({
    this.month,
    this.year,
    this.buildingId,
  });

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is FinancialSummaryParams &&
          runtimeType == other.runtimeType &&
          month == other.month &&
          year == other.year &&
          buildingId == other.buildingId;

  @override
  int get hashCode => month.hashCode ^ year.hashCode ^ buildingId.hashCode;
}

/// One point on the owner overview net trend (monthly financial summary).
class OwnerNetTrendPoint {
  final int month;
  final int year;
  final double netAmount;

  const OwnerNetTrendPoint({
    required this.month,
    required this.year,
    required this.netAmount,
  });
}

/// Net amount for the last 6 months ending at [OwnerFilterState.date] (same building filter).
final ownerNetTrendProvider =
    FutureProvider.autoDispose<List<OwnerNetTrendPoint>>((ref) async {
  final filter = ref.watch(ownerFilterProvider);
  final repository = ref.read(ownerRepositoryProvider);
  const count = 6;
  final end = DateTime(filter.date.year, filter.date.month, 1);
  final out = <OwnerNetTrendPoint>[];
  for (var i = count - 1; i >= 0; i--) {
    final d = DateTime(end.year, end.month - i, 1);
    final s = await repository.getFinancialSummary(
      month: d.month,
      year: d.year,
      buildingId: filter.buildingId,
    );
    out.add(OwnerNetTrendPoint(
      month: d.month,
      year: d.year,
      netAmount: s.netAmount,
    ));
  }
  return out;
});

// Audit trail provider
final ownerAuditTrailProvider =
    FutureProvider.family<List<AuditTrailItem>, AuditTrailParams>(
  (ref, params) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getAuditTrail(
      month: params.month,
      year: params.year,
      buildingId: params.buildingId,
    );
  },
);

class AuditTrailParams {
  final int? month;
  final int? year;
  final String? buildingId;

  AuditTrailParams({
    this.month,
    this.year,
    this.buildingId,
  });

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AuditTrailParams &&
          runtimeType == other.runtimeType &&
          month == other.month &&
          year == other.year &&
          buildingId == other.buildingId;

  @override
  int get hashCode => month.hashCode ^ year.hashCode ^ buildingId.hashCode;
}

// Receipts provider
final ownerReceiptsProvider =
    FutureProvider.family<List<OwnerReceipt>, ReceiptsParams>(
  (ref, params) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getReceipts(
      month: params.month,
      year: params.year,
      buildingId: params.buildingId,
    );
  },
);

class ReceiptsParams {
  final int? month;
  final int? year;
  final String? buildingId;

  ReceiptsParams({
    this.month,
    this.year,
    this.buildingId,
  });

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is ReceiptsParams &&
          runtimeType == other.runtimeType &&
          month == other.month &&
          year == other.year &&
          buildingId == other.buildingId;

  @override
  int get hashCode => month.hashCode ^ year.hashCode ^ buildingId.hashCode;
}

// All receipts for a building (no month/year filter) — used by TenantPaymentDetailsScreen
final ownerBuildingAllReceiptsProvider =
    FutureProvider.family<List<OwnerReceipt>, String>(
  (ref, buildingId) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getReceipts(buildingId: buildingId);
  },
);

// Expense receipts provider
final ownerExpenseReceiptsProvider =
    FutureProvider.family<List<OwnerReceipt>, ReceiptsParams>(
  (ref, params) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getExpenseReceipts(
      month: params.month,
      year: params.year,
      buildingId: params.buildingId,
    );
  },
);

/// All-time lease cancellation refunds (optional building filter).
final ownerLeaseCancellationRefundsProvider
    = FutureProvider.family<List<LeaseCancellationRefundItem>, String?>(
  (ref, buildingId) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getLeaseCancellationRefunds(buildingId: buildingId);
  },
);

/// Owner complaints as [OwnerComplaintItem] (aligned with dashboard building filter).
final ownerComplaintItemsProvider =
    FutureProvider.family<List<OwnerComplaintItem>, String?>(
  (ref, buildingId) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getComplaints(buildingId: buildingId);
  },
);

// Renters provider
final ownerRentersProvider =
    FutureProvider.family<List<Renter>, String?>(
  (ref, buildingId) async {
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getRenters(buildingId: buildingId);
  },
);

// Insurance deposits provider
final ownerInsuranceDepositsProvider = FutureProvider<List<Map<String, dynamic>>>(
  (ref) async {
    final user = ref.watch(authStateProvider).user;
    if (user == null || user.id.isEmpty) {
      return [];
    }
    final repository = ref.read(ownerRepositoryProvider);
    return await repository.getInsuranceDeposits(user.id);
  },
);

// Unread notification count provider
final unreadCountProvider = FutureProvider.autoDispose<int>((ref) async {
  final service = NotificationService();
  return await service.getUnreadCount();
});

// Owner profile provider
final ownerProfileProvider = FutureProvider.autoDispose<Map<String, dynamic>>((ref) async {
  final repository = ref.read(ownerRepositoryProvider);
  return await repository.getProfile();
});

// Update owner profile provider
class UpdateOwnerProfileNotifier extends StateNotifier<AsyncValue<Map<String, dynamic>>> {
  UpdateOwnerProfileNotifier(this.ref) : super(const AsyncValue.loading());

  final Ref ref;

  Future<void> updateProfile(FormData formData) async {
    state = const AsyncValue.loading();
    try {
      final repository = ref.read(ownerRepositoryProvider);
      final result = await repository.updateProfile(formData);
      state = AsyncValue.data(result);
      
      // Update auth state with new name if it changed
      final authNotifier = ref.read(authStateProvider.notifier);
      final currentUser = ref.read(authStateProvider).user;
      if (currentUser != null && result['name'] != null) {
        final updatedUser = User(
          id: currentUser.id,
          name: result['name'],
          email: currentUser.email,
          phone: result['phone'] ?? currentUser.phone,
          role: currentUser.role,
        );
        authNotifier.updateUser(updatedUser);
      }
      
      // Invalidate profile provider to refresh
      ref.invalidate(ownerProfileProvider);
    } catch (e, stackTrace) {
      state = AsyncValue.error(e, stackTrace);
    }
  }
}

final updateOwnerProfileProvider =
    StateNotifierProvider<UpdateOwnerProfileNotifier, AsyncValue<Map<String, dynamic>>>((ref) {
  return UpdateOwnerProfileNotifier(ref);
});

// Change owner password provider
class ChangeOwnerPasswordNotifier extends StateNotifier<AsyncValue<void>> {
  ChangeOwnerPasswordNotifier(this.ref) : super(const AsyncValue.loading());

  final Ref ref;

  Future<void> changePassword(String currentPassword, String newPassword) async {
    state = const AsyncValue.loading();
    try {
      final repository = ref.read(ownerRepositoryProvider);
      await repository.changePassword(currentPassword, newPassword);
      state = const AsyncValue.data(null);
    } catch (e, stackTrace) {
      state = AsyncValue.error(e, stackTrace);
    }
  }
}

final changeOwnerPasswordProvider =
    StateNotifierProvider<ChangeOwnerPasswordNotifier, AsyncValue<void>>((ref) {
  return ChangeOwnerPasswordNotifier(ref);
});