import 'collector.dart';
import 'package:almalakya_mobile/core/utils/json_parser.dart';

class OwnerBuilding {
  final Building building;
  final double ownerAreaSqm;
  final double sharePercentage;
  final List<Collector> collectors;
  final int totalUnits;
  final int occupiedUnits;
  final double? totalIncome;
  /// Rent+services due for the selected month (all active units).
  final double periodRentExpected;
  /// Paid toward that month's rent rows (building gross).
  final double periodRentCollected;
  /// max(0, expected - collected) for that month.
  final double periodRentOutstanding;

  OwnerBuilding({
    required this.building,
    required this.ownerAreaSqm,
    required this.sharePercentage,
    required this.collectors,
    required this.totalUnits,
    required this.occupiedUnits,
    this.totalIncome,
    this.periodRentExpected = 0,
    this.periodRentCollected = 0,
    this.periodRentOutstanding = 0,
  });

  factory OwnerBuilding.fromJson(Map<String, dynamic> json) {
    final m = Map<String, dynamic>.from(json);
    double p(String snake, String camel) =>
        JsonParser.parseDoubleRequired(m[snake] ?? m[camel], defaultValue: 0);
    return OwnerBuilding(
      building: Building.fromJson(Map<String, dynamic>.from(m['building'] as Map? ?? {})),
      ownerAreaSqm: JsonParser.parseDoubleRequired(m['owner_area_sqm'] ?? m['ownerAreaSqm'], defaultValue: 0),
      sharePercentage: JsonParser.parseDoubleRequired(m['share_percentage'] ?? m['sharePercentage'], defaultValue: 0),
      collectors: (m['collectors'] as List<dynamic>?)
              ?.whereType<Map>()
              .map((e) => Collector.fromJson(Map<String, dynamic>.from(e)))
              .toList() ??
          [],
      totalUnits: (m['total_units'] as num?)?.toInt() ?? (m['totalUnits'] as num?)?.toInt() ?? 0,
      occupiedUnits: (m['occupied_units'] as num?)?.toInt() ?? (m['occupiedUnits'] as num?)?.toInt() ?? 0,
      totalIncome: JsonParser.parseDouble(m['total_income'] ?? m['totalIncome']),
      periodRentExpected: p('period_rent_expected', 'periodRentExpected'),
      periodRentCollected: p('period_rent_collected', 'periodRentCollected'),
      periodRentOutstanding: p('period_rent_outstanding', 'periodRentOutstanding'),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'building': building.toJson(),
      'owner_area_sqm': ownerAreaSqm,
      'share_percentage': sharePercentage,
      'collectors': collectors.map((e) => e.toJson()).toList(),
      'total_units': totalUnits,
      'occupied_units': occupiedUnits,
      'total_income': totalIncome,
      'period_rent_expected': periodRentExpected,
      'period_rent_collected': periodRentCollected,
      'period_rent_outstanding': periodRentOutstanding,
    };
  }
}

class Building {
  final String id;
  final String nameAr;
  final String? addressAr;
  final double? totalAreaSqm;

  Building({
    required this.id,
    required this.nameAr,
    this.addressAr,
    this.totalAreaSqm,
  });

  factory Building.fromJson(Map<String, dynamic> json) {
    return Building(
      id: json['id']?.toString() ?? '',
      nameAr: json['name_ar']?.toString() ?? '',
      addressAr: json['address_ar']?.toString(),
      totalAreaSqm: JsonParser.parseDouble(json['total_area_sqm']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name_ar': nameAr,
      'address_ar': addressAr,
      'total_area_sqm': totalAreaSqm,
    };
  }
}
