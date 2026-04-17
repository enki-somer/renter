// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'record_collection_request.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

RecordCollectionRequest _$RecordCollectionRequestFromJson(
        Map<String, dynamic> json) =>
    RecordCollectionRequest(
      leaseId: json['lease_id'] as String,
      amount: (json['amount'] as num).toDouble(),
      paymentMethod: json['payment_method'] as String,
      periodMonth: (json['period_month'] as num).toInt(),
      periodYear: (json['period_year'] as num).toInt(),
      notes: json['notes'] as String?,
      isAdvancePayment: json['is_advance_payment'] as bool?,
      advancePeriodMonths: (json['advance_period_months'] as num?)?.toInt(),
      advanceStartMonth: (json['advance_start_month'] as num?)?.toInt(),
      advanceStartYear: (json['advance_start_year'] as num?)?.toInt(),
    );

Map<String, dynamic> _$RecordCollectionRequestToJson(
        RecordCollectionRequest instance) =>
    <String, dynamic>{
      'lease_id': instance.leaseId,
      'amount': instance.amount,
      'payment_method': instance.paymentMethod,
      'period_month': instance.periodMonth,
      'period_year': instance.periodYear,
      'notes': instance.notes,
      'is_advance_payment': instance.isAdvancePayment,
      'advance_period_months': instance.advancePeriodMonths,
      'advance_start_month': instance.advanceStartMonth,
      'advance_start_year': instance.advanceStartYear,
    };
