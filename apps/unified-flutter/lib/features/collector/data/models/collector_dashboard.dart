import 'package:almalakya_mobile/core/utils/json_number_parser.dart';
import 'package:almalakya_mobile/features/common/data/models/lease.dart';
import 'package:almalakya_mobile/features/common/data/models/renter.dart';
import 'package:json_annotation/json_annotation.dart';

part 'collector_dashboard.g.dart';

Renter? _renterFromJson(Map<String, dynamic>? json) =>
    json == null ? null : Renter.fromJson(json);
Map<String, dynamic>? _renterToJson(Renter? r) => r?.toJson();

Lease? _leaseFromJson(Map<String, dynamic>? json) =>
    json == null ? null : Lease.fromJson(json);
Map<String, dynamic>? _leaseToJson(Lease? l) => l?.toJson();

@JsonSerializable()
class CollectorDashboardStats {
  @JsonKey(name: 'total_expected_collection', fromJson: fromJsonDouble)
  final double totalExpectedCollection;
  @JsonKey(name: 'total_collected_amount', fromJson: fromJsonDouble)
  final double totalCollectedAmount;
  @JsonKey(name: 'remaining_amount', fromJson: fromJsonDouble)
  final double remainingAmount;
  @JsonKey(name: 'collection_count', fromJson: fromJsonIntDefault0)
  final int collectionCount;

  CollectorDashboardStats({
    required this.totalExpectedCollection,
    required this.totalCollectedAmount,
    required this.remainingAmount,
    required this.collectionCount,
  });

  factory CollectorDashboardStats.fromJson(Map<String, dynamic> json) =>
      _$CollectorDashboardStatsFromJson(json);
  Map<String, dynamic> toJson() => _$CollectorDashboardStatsToJson(this);
}

@JsonSerializable()
class PaymentDetails {
  @JsonKey(name: 'paid_amount', fromJson: fromJsonDouble)
  final double paidAmount;
  @JsonKey(name: 'total_amount', fromJson: fromJsonDouble)
  final double totalAmount;
  @JsonKey(name: 'balance', fromJson: fromJsonDouble)
  final double balance;
  @JsonKey(name: 'amount', fromJson: fromJsonDouble)
  final double amount;
  @JsonKey(name: 'carryover_amount', fromJson: fromJsonDouble)
  final double carryoverAmount;
  @JsonKey(name: 'penalty_amount', fromJson: fromJsonDouble)
  final double penaltyAmount;

  PaymentDetails({
    required this.paidAmount,
    required this.totalAmount,
    required this.balance,
    required this.amount,
    required this.carryoverAmount,
    required this.penaltyAmount,
  });

  factory PaymentDetails.fromJson(Map<String, dynamic> json) =>
      _$PaymentDetailsFromJson(json);
  Map<String, dynamic> toJson() => _$PaymentDetailsToJson(this);
}

@JsonSerializable()
class AdvancePaymentInfo {
  @JsonKey(name: 'advance_period_months', fromJson: fromJsonInt)
  final int? advancePeriodMonths;
  @JsonKey(name: 'advance_start_month', fromJson: fromJsonInt)
  final int? advanceStartMonth;
  @JsonKey(name: 'advance_start_year', fromJson: fromJsonInt)
  final int? advanceStartYear;
  @JsonKey(name: 'original_payment_date')
  final String? originalPaymentDate;

  AdvancePaymentInfo({
    this.advancePeriodMonths,
    this.advanceStartMonth,
    this.advanceStartYear,
    this.originalPaymentDate,
  });

  factory AdvancePaymentInfo.fromJson(Map<String, dynamic> json) =>
      _$AdvancePaymentInfoFromJson(json);
  Map<String, dynamic> toJson() => _$AdvancePaymentInfoToJson(this);
}

@JsonSerializable()
class UnitWithRenter {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(name: 'floor_id', defaultValue: '')
  final String floorId;
  @JsonKey(name: 'building_id', defaultValue: '')
  final String buildingId;
  @JsonKey(name: 'unit_number', defaultValue: '')
  final String unitNumber;
  @JsonKey(name: 'unit_display_name')
  final String? unitDisplayName;
  @JsonKey(name: 'unit_type', defaultValue: 'apartment')
  final String unitType;
  @JsonKey(name: 'unit_type_ar', defaultValue: '')
  final String unitTypeAr;
  @JsonKey(name: 'area_sqm', fromJson: fromJsonDoubleOrNull)
  final double? areaSqm;
  @JsonKey(fromJson: fromJsonInt)
  final int? bedrooms;
  @JsonKey(fromJson: fromJsonInt)
  final int? bathrooms;
  final String? description;
  @JsonKey(name: 'description_ar')
  final String? descriptionAr;
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;
  @JsonKey(name: 'updated_at', defaultValue: '')
  final String updatedAt;
  @JsonKey(name: 'building_name_ar')
  final String? buildingNameAr;
  @JsonKey(name: 'floor_number', fromJson: fromJsonInt)
  final int? floorNumber;
  @JsonKey(fromJson: _renterFromJson, toJson: _renterToJson)
  final Renter? renter;
  @JsonKey(fromJson: _leaseFromJson, toJson: _leaseToJson)
  final Lease? lease;
  @JsonKey(name: 'payment_status')
  final String? paymentStatus; // 'paid' | 'paid_advance' | 'partial' | 'unpaid'
  @JsonKey(name: 'payment_details')
  final PaymentDetails? paymentDetails;
  @JsonKey(name: 'has_unpaid_insurance')
  final bool? hasUnpaidInsurance;
  @JsonKey(name: 'advance_payment_info')
  final AdvancePaymentInfo? advancePaymentInfo;
  @JsonKey(name: 'is_promotional')
  final bool? isPromotional;

  UnitWithRenter({
    required this.id,
    required this.floorId,
    required this.buildingId,
    required this.unitNumber,
    this.unitDisplayName,
    required this.unitType,
    required this.unitTypeAr,
    this.areaSqm,
    this.bedrooms,
    this.bathrooms,
    this.description,
    this.descriptionAr,
    required this.createdAt,
    required this.updatedAt,
    this.buildingNameAr,
    this.floorNumber,
    this.renter,
    this.lease,
    this.paymentStatus,
    this.paymentDetails,
    this.hasUnpaidInsurance,
    this.advancePaymentInfo,
    this.isPromotional,
  });

  factory UnitWithRenter.fromJson(Map<String, dynamic> json) =>
      _$UnitWithRenterFromJson(json);
  Map<String, dynamic> toJson() => _$UnitWithRenterToJson(this);
}

@JsonSerializable()
class CollectorDashboardResponse {
  final CollectorDashboardStats stats;
  final List<UnitWithRenter> units;

  CollectorDashboardResponse({
    required this.stats,
    required this.units,
  });

  factory CollectorDashboardResponse.fromJson(Map<String, dynamic> json) =>
      _$CollectorDashboardResponseFromJson(json);
  Map<String, dynamic> toJson() => _$CollectorDashboardResponseToJson(this);
}
