import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_advance.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_complaint.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_dashboard.dart';
import 'package:almalakya_mobile/features/collector/data/models/expense_receipt.dart';
import 'package:almalakya_mobile/features/collector/data/repositories/collector_repository.dart';
import 'package:almalakya_mobile/features/common/data/models/payment_receipt.dart';
import 'package:almalakya_mobile/features/common/data/models/building.dart';

final collectorRepositoryProvider = Provider<CollectorRepository>((ref) {
  return CollectorRepository();
});

final collectorMonthProvider = StateProvider<int>((ref) {
  final now = DateTime.now();
  return now.month;
});

final collectorYearProvider = StateProvider<int>((ref) {
  final now = DateTime.now();
  return now.year;
});

/// Assigned buildings for the collector (from API).
final collectorBuildingsProvider =
    FutureProvider<List<Building>>((ref) async {
  final repo = ref.read(collectorRepositoryProvider);
  return repo.getMyBuildings();
});

/// Currently selected building; null = no building (show first screen).
final selectedBuildingIdProvider = StateProvider<String?>((ref) => null);

/// Currently selected floor in the payments screen; null = all floors.
final selectedFloorIdProvider = StateProvider<String?>((ref) => null);

/// The selected building entity (from API list); null if none selected.
final selectedBuildingProvider = Provider<Building?>((ref) {
  final id = ref.watch(selectedBuildingIdProvider);
  final list = ref.watch(collectorBuildingsProvider).valueOrNull;
  if (id == null || list == null) return null;
  try {
    return list.firstWhere((b) => b.id == id);
  } catch (_) {
    return null;
  }
});

final collectorDashboardProvider =
    FutureProvider<CollectorDashboardResponse>((ref) async {
  final repo = ref.read(collectorRepositoryProvider);
  final month = ref.watch(collectorMonthProvider);
  final year = ref.watch(collectorYearProvider);
  final buildingId = ref.watch(selectedBuildingIdProvider);
  return repo.getDashboard(
    month: month,
    year: year,
    buildingId: buildingId,
  );
});

final collectorReceiptsProvider =
    FutureProvider.family<List<PaymentReceipt>, String>((ref, leaseId) async {
  final repo = ref.read(collectorRepositoryProvider);
  return repo.getReceiptsByLease(leaseId);
});

final collectorComplaintsProvider =
    FutureProvider<List<CollectorComplaint>>((ref) async {
  final repo = ref.read(collectorRepositoryProvider);
  return repo.getComplaints();
});

/// Complaint status filter: null = all, 'in_progress'|'pending', 'resolved', 'closed'.
final complaintStatusFilterProvider = StateProvider<String?>((ref) => null);

/// Complaints filtered by selected building, month/year, and status.
final filteredComplaintsProvider = Provider<AsyncValue<List<CollectorComplaint>>>((ref) {
  final async = ref.watch(collectorComplaintsProvider);
  final building = ref.watch(selectedBuildingProvider);
  final month = ref.watch(collectorMonthProvider);
  final year = ref.watch(collectorYearProvider);
  final statusFilter = ref.watch(complaintStatusFilterProvider);

  return async.whenData((list) {
    var result = list;
    if (building != null && building.nameAr.isNotEmpty) {
      result = result.where((c) => c.buildingName == building.nameAr).toList();
    }
    result = result.where((c) {
      if (c.createdAt.isEmpty) return true;
      final dt = DateTime.tryParse(c.createdAt);
      if (dt == null) return true;
      return dt.month == month && dt.year == year;
    }).toList();
    if (statusFilter != null && statusFilter.isNotEmpty) {
      if (statusFilter == 'in_progress') {
        result = result.where((c) =>
            c.status == 'in_progress' || c.status == 'pending').toList();
      } else {
        result = result.where((c) => c.status == statusFilter).toList();
      }
    }
    return result;
  });
});

final collectorExpensesProvider =
    FutureProvider<List<ExpenseReceipt>>((ref) async {
  final repo = ref.read(collectorRepositoryProvider);
  final buildingId = ref.watch(selectedBuildingIdProvider);
  return repo.getMyExpenses(buildingId: buildingId);
});

final collectorAdvancesProvider =
    FutureProvider<List<CollectorAdvance>>((ref) async {
  final repo = ref.read(collectorRepositoryProvider);
  return repo.getMyAdvances();
});

final collectorBillsProvider = FutureProvider<List<Map<String, dynamic>>>((ref) async {
  final repo = ref.read(collectorRepositoryProvider);
  final buildingId = ref.watch(selectedBuildingIdProvider);
  final bills = await repo.getCollectorBills();
  if (buildingId == null || buildingId.isEmpty) return bills;
  return bills.where((b) {
    final recipients = b['recipients'] as List<dynamic>? ?? [];
    return recipients.any((r) {
      final rid = r is Map ? r['building_id'] : null;
      return rid != null && rid.toString() == buildingId;
    });
  }).toList();
});

final collectorRecipientsProvider =
    FutureProvider<List<Map<String, dynamic>>>((ref) async {
  final repo = ref.read(collectorRepositoryProvider);
  final buildingId = ref.watch(selectedBuildingIdProvider);
  if (buildingId == null || buildingId.isEmpty) {
    return [];
  }
  return repo.getAvailableRecipients(buildingId: buildingId);
});

/// Buildings as id/name map for expense upload (from API buildings).
final collectorBuildingsFromDashboardProvider =
    Provider<List<Map<String, String>>>((ref) {
  final list = ref.watch(collectorBuildingsProvider).valueOrNull;
  if (list == null) return [];
  return list
      .map((b) => {'id': b.id, 'name': b.nameAr.isNotEmpty ? b.nameAr : b.id})
      .toList();
});

/// Per-building stats for first screen (when no building selected). Keyed by building id.
/// Derived from dashboard units grouped by buildingId.
class BuildingStats {
  const BuildingStats({
    required this.unitCount,
    required this.unpaidCount,
    required this.paidCount,
    required this.partialCount,
    required this.collected,
    required this.expected,
    required this.collectionRatePercent,
  });

  final int unitCount;
  final int unpaidCount;
  final int paidCount;
  final int partialCount;
  final double collected;
  final double expected;
  final double collectionRatePercent;
}

final perBuildingStatsProvider = Provider<Map<String, BuildingStats>>((ref) {
  final buildings = ref.watch(collectorBuildingsProvider).valueOrNull;
  final dashboard = ref.watch(collectorDashboardProvider).valueOrNull;
  if (buildings == null || dashboard == null) return {};
  final map = <String, BuildingStats>{};
  for (final building in buildings) {
    final units = dashboard.units
        .where((u) => u.buildingId == building.id)
        .toList();
    int unpaid = 0, paid = 0, partial = 0;
    double collected = 0, expected = 0;
    for (final u in units) {
      switch (u.paymentStatus) {
        case 'unpaid':
          unpaid++;
          break;
        case 'paid':
        case 'paid_advance':
          paid++;
          break;
        case 'partial':
          partial++;
          break;
      }
      final details = u.paymentDetails;
      if (details != null) {
        collected += details.paidAmount;
        expected += details.totalAmount;
      } else if (u.lease != null) {
        expected += u.lease!.rentAmount + (u.lease!.servicesFee ?? 0);
      }
    }
    final rate = expected > 0 ? (collected / expected * 100) : 0.0;
    map[building.id] = BuildingStats(
      unitCount: units.length,
      unpaidCount: unpaid,
      paidCount: paid,
      partialCount: partial,
      collected: collected,
      expected: expected,
      collectionRatePercent: rate,
    );
  }
  return map;
});
