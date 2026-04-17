import 'owner_building.dart';
import 'owner_financial_summary.dart';
import 'audit_trail_item.dart';

class OwnerDashboard {
  final OwnerFinancialSummary financialSummary;
  final List<OwnerBuilding> buildings;
  final List<AuditTrailItem>? recentActivity;

  OwnerDashboard({
    required this.financialSummary,
    required this.buildings,
    this.recentActivity,
  });

  factory OwnerDashboard.fromJson(Map<String, dynamic> json) {
    return OwnerDashboard(
      financialSummary: OwnerFinancialSummary.fromJson(
          Map<String, dynamic>.from(json['financial_summary'] as Map? ?? {})),
      buildings: (json['buildings'] as List<dynamic>?)
              ?.whereType<Map>()
              .map((e) => OwnerBuilding.fromJson(Map<String, dynamic>.from(e)))
              .toList() ??
          [],
      recentActivity: (json['recent_activity'] as List<dynamic>?)
          ?.whereType<Map>()
          .map((e) => AuditTrailItem.fromJson(Map<String, dynamic>.from(e)))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'financial_summary': financialSummary.toJson(),
      'buildings': buildings.map((e) => e.toJson()).toList(),
      'recent_activity': recentActivity?.map((e) => e.toJson()).toList(),
    };
  }
}
