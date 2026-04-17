// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'expense_receipt.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

ExpenseReceipt _$ExpenseReceiptFromJson(Map<String, dynamic> json) =>
    ExpenseReceipt(
      id: json['id'] as String? ?? '',
      collectorId: json['collector_id'] as String? ?? '',
      buildingId: json['building_id'] as String? ?? '',
      amount: fromJsonDouble(json['amount']),
      description: json['description'] as String? ?? '',
      descriptionAr: json['description_ar'] as String?,
      receiptFileUrl: json['receipt_file_url'] as String?,
      status: json['status'] as String? ?? 'pending',
      createdAt: json['created_at'] as String? ?? '',
      reviewedAt: json['reviewed_at'] as String?,
      reviewNotes: json['review_notes'] as String?,
    );

Map<String, dynamic> _$ExpenseReceiptToJson(ExpenseReceipt instance) =>
    <String, dynamic>{
      'id': instance.id,
      'collector_id': instance.collectorId,
      'building_id': instance.buildingId,
      'amount': instance.amount,
      'description': instance.description,
      'description_ar': instance.descriptionAr,
      'receipt_file_url': instance.receiptFileUrl,
      'status': instance.status,
      'created_at': instance.createdAt,
      'reviewed_at': instance.reviewedAt,
      'review_notes': instance.reviewNotes,
    };
