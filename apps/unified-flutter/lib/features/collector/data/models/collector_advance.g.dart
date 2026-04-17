// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'collector_advance.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

AdvanceUserRef _$AdvanceUserRefFromJson(Map<String, dynamic> json) =>
    AdvanceUserRef(
      id: json['id'] as String? ?? '',
      name: json['name'] as String?,
    );

Map<String, dynamic> _$AdvanceUserRefToJson(AdvanceUserRef instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
    };

AdvanceBuildingRef _$AdvanceBuildingRefFromJson(Map<String, dynamic> json) =>
    AdvanceBuildingRef(
      id: json['id'] as String? ?? '',
      nameAr: json['name_ar'] as String?,
    );

Map<String, dynamic> _$AdvanceBuildingRefToJson(AdvanceBuildingRef instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name_ar': instance.nameAr,
    };

CollectorAdvance _$CollectorAdvanceFromJson(Map<String, dynamic> json) =>
    CollectorAdvance(
      id: json['id'] as String? ?? '',
      ownerId: json['owner_id'] as String? ?? '',
      buildingId: json['building_id'] as String?,
      adminId: json['admin_id'] as String?,
      transactionType: json['transaction_type'] as String? ?? 'loan',
      amount: fromJsonDouble(json['amount']),
      remainingBalance: fromJsonDouble(json['remaining_balance']),
      status: json['status'] as String? ?? 'awaiting_approval',
      autoDeduct: json['auto_deduct'] as bool? ?? true,
      transactionDate: json['transaction_date'] as String? ?? '',
      notes: json['notes'] as String?,
      notesAr: json['notes_ar'] as String?,
      receiptUrl: json['receipt_url'] as String?,
      requestedByCollectorId: json['requested_by_collector_id'] as String?,
      approvedByAdminId: json['approved_by_admin_id'] as String?,
      rejectionReason: json['rejection_reason'] as String?,
      approvedAt: json['approved_at'] as String?,
      rejectedAt: json['rejected_at'] as String?,
      createdAt: json['created_at'] as String? ?? '',
      updatedAt: json['updated_at'] as String? ?? '',
      owner: json['owner'] == null
          ? null
          : AdvanceUserRef.fromJson(json['owner'] as Map<String, dynamic>),
      building: json['building'] == null
          ? null
          : AdvanceBuildingRef.fromJson(
              json['building'] as Map<String, dynamic>),
      admin: json['admin'] == null
          ? null
          : AdvanceUserRef.fromJson(json['admin'] as Map<String, dynamic>),
      requestedByCollector: json['requested_by_collector'] == null
          ? null
          : AdvanceUserRef.fromJson(
              json['requested_by_collector'] as Map<String, dynamic>),
      totalSettledAmount: fromJsonDoubleOrNull(json['total_settled_amount']),
    );

Map<String, dynamic> _$CollectorAdvanceToJson(CollectorAdvance instance) =>
    <String, dynamic>{
      'id': instance.id,
      'owner_id': instance.ownerId,
      'building_id': instance.buildingId,
      'admin_id': instance.adminId,
      'transaction_type': instance.transactionType,
      'amount': instance.amount,
      'remaining_balance': instance.remainingBalance,
      'status': instance.status,
      'auto_deduct': instance.autoDeduct,
      'transaction_date': instance.transactionDate,
      'notes': instance.notes,
      'notes_ar': instance.notesAr,
      'receipt_url': instance.receiptUrl,
      'requested_by_collector_id': instance.requestedByCollectorId,
      'approved_by_admin_id': instance.approvedByAdminId,
      'rejection_reason': instance.rejectionReason,
      'approved_at': instance.approvedAt,
      'rejected_at': instance.rejectedAt,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
      'owner': instance.owner,
      'building': instance.building,
      'admin': instance.admin,
      'requested_by_collector': instance.requestedByCollector,
      'total_settled_amount': instance.totalSettledAmount,
    };
