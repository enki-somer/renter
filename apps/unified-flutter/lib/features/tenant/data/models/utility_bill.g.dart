// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'utility_bill.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

UtilityBill _$UtilityBillFromJson(Map<String, dynamic> json) => UtilityBill(
      id: json['id'] as String? ?? '',
      recipientId: json['recipient_id'] as String? ?? '',
      billType: json['bill_type'] as String? ?? 'electric',
      amount: json['amount'] == null
          ? 0.0
          : const _AmountConverter().fromJson(json['amount']),
      note: json['note'] as String?,
      noteAr: json['note_ar'] as String?,
      imageUrl: json['bill_image_url'] as String?,
      status: json['status'] as String? ?? 'pending',
      response: json['tenant_response'] as String?,
      responseAr: json['tenant_response_ar'] as String?,
      acknowledgedAt: json['acknowledged_at'] as String?,
      createdAt: json['created_at'] as String? ?? '',
      updatedAt: json['updated_at'] as String? ?? '',
    );

Map<String, dynamic> _$UtilityBillToJson(UtilityBill instance) =>
    <String, dynamic>{
      'id': instance.id,
      'recipient_id': instance.recipientId,
      'bill_type': instance.billType,
      'amount': const _AmountConverter().toJson(instance.amount),
      'note': instance.note,
      'note_ar': instance.noteAr,
      'bill_image_url': instance.imageUrl,
      'status': instance.status,
      'tenant_response': instance.response,
      'tenant_response_ar': instance.responseAr,
      'acknowledged_at': instance.acknowledgedAt,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
    };
