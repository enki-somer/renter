import 'package:almalakya_mobile/core/utils/json_number_parser.dart';
import 'package:json_annotation/json_annotation.dart';

part 'collector_advance.g.dart';

@JsonSerializable()
class AdvanceUserRef {
  @JsonKey(defaultValue: '')
  final String id;
  final String? name;

  const AdvanceUserRef({required this.id, this.name});

  factory AdvanceUserRef.fromJson(Map<String, dynamic> json) =>
      _$AdvanceUserRefFromJson(json);
  Map<String, dynamic> toJson() => _$AdvanceUserRefToJson(this);
}

@JsonSerializable()
class AdvanceBuildingRef {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(name: 'name_ar')
  final String? nameAr;

  const AdvanceBuildingRef({required this.id, this.nameAr});

  factory AdvanceBuildingRef.fromJson(Map<String, dynamic> json) =>
      _$AdvanceBuildingRefFromJson(json);
  Map<String, dynamic> toJson() => _$AdvanceBuildingRefToJson(this);
}

@JsonSerializable()
class CollectorAdvance {
  @JsonKey(defaultValue: '')
  final String id;

  @JsonKey(name: 'owner_id', defaultValue: '')
  final String ownerId;

  @JsonKey(name: 'building_id')
  final String? buildingId;

  @JsonKey(name: 'admin_id')
  final String? adminId;

  @JsonKey(name: 'transaction_type', defaultValue: 'loan')
  final String transactionType;

  @JsonKey(fromJson: fromJsonDouble)
  final double amount;

  @JsonKey(name: 'remaining_balance', fromJson: fromJsonDouble)
  final double remainingBalance;

  @JsonKey(defaultValue: 'awaiting_approval')
  final String status;

  @JsonKey(name: 'auto_deduct', defaultValue: true)
  final bool autoDeduct;

  @JsonKey(name: 'transaction_date', defaultValue: '')
  final String transactionDate;

  final String? notes;

  @JsonKey(name: 'notes_ar')
  final String? notesAr;

  @JsonKey(name: 'receipt_url')
  final String? receiptUrl;

  @JsonKey(name: 'requested_by_collector_id')
  final String? requestedByCollectorId;

  @JsonKey(name: 'approved_by_admin_id')
  final String? approvedByAdminId;

  @JsonKey(name: 'rejection_reason')
  final String? rejectionReason;

  @JsonKey(name: 'approved_at')
  final String? approvedAt;

  @JsonKey(name: 'rejected_at')
  final String? rejectedAt;

  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;

  @JsonKey(name: 'updated_at', defaultValue: '')
  final String updatedAt;

  final AdvanceUserRef? owner;
  final AdvanceBuildingRef? building;
  final AdvanceUserRef? admin;

  @JsonKey(name: 'requested_by_collector')
  final AdvanceUserRef? requestedByCollector;

  @JsonKey(name: 'total_settled_amount', fromJson: fromJsonDoubleOrNull)
  final double? totalSettledAmount;

  CollectorAdvance({
    required this.id,
    required this.ownerId,
    this.buildingId,
    this.adminId,
    required this.transactionType,
    required this.amount,
    required this.remainingBalance,
    required this.status,
    required this.autoDeduct,
    required this.transactionDate,
    this.notes,
    this.notesAr,
    this.receiptUrl,
    this.requestedByCollectorId,
    this.approvedByAdminId,
    this.rejectionReason,
    this.approvedAt,
    this.rejectedAt,
    required this.createdAt,
    required this.updatedAt,
    this.owner,
    this.building,
    this.admin,
    this.requestedByCollector,
    this.totalSettledAmount,
  });

  factory CollectorAdvance.fromJson(Map<String, dynamic> json) =>
      _$CollectorAdvanceFromJson(json);
  Map<String, dynamic> toJson() => _$CollectorAdvanceToJson(this);
}
