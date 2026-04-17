// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'tenant_payment_history.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

PaymentItem _$PaymentItemFromJson(Map<String, dynamic> json) => PaymentItem(
      id: json['id'] as String? ?? '',
      amount: (json['amount'] as num?)?.toDouble() ?? 0.0,
      paidAmount: (json['paidAmount'] as num?)?.toDouble() ?? 0.0,
      status: json['status'] as String? ?? 'pending',
      statusAr: json['statusAr'] as String? ?? '',
      paymentDate: json['paymentDate'] as String?,
      dueDate: json['dueDate'] as String? ?? '',
      receiptNumber: json['receiptNumber'] as String?,
      paymentMethod: json['paymentMethod'] as String?,
      receiptData: json['receiptData'] as Map<String, dynamic>?,
      receiptId: json['receiptId'] as String?,
    );

Map<String, dynamic> _$PaymentItemToJson(PaymentItem instance) =>
    <String, dynamic>{
      'id': instance.id,
      'amount': instance.amount,
      'paidAmount': instance.paidAmount,
      'status': instance.status,
      'statusAr': instance.statusAr,
      'paymentDate': instance.paymentDate,
      'dueDate': instance.dueDate,
      'receiptNumber': instance.receiptNumber,
      'paymentMethod': instance.paymentMethod,
      'receiptData': instance.receiptData,
      'receiptId': instance.receiptId,
    };

TenantPaymentHistory _$TenantPaymentHistoryFromJson(
        Map<String, dynamic> json) =>
    TenantPaymentHistory(
      month: (json['month'] as num?)?.toInt() ?? 1,
      year: (json['year'] as num?)?.toInt() ?? 2024,
      monthName: json['monthName'] as String? ?? '',
      monthNameAr: json['monthNameAr'] as String? ?? '',
      payments: (json['payments'] as List<dynamic>?)
              ?.map((e) => PaymentItem.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
      totalAmount: (json['totalAmount'] as num?)?.toDouble() ?? 0.0,
      totalPaid: (json['totalPaid'] as num?)?.toDouble() ?? 0.0,
    );

Map<String, dynamic> _$TenantPaymentHistoryToJson(
        TenantPaymentHistory instance) =>
    <String, dynamic>{
      'month': instance.month,
      'year': instance.year,
      'monthName': instance.monthName,
      'monthNameAr': instance.monthNameAr,
      'payments': instance.payments,
      'totalAmount': instance.totalAmount,
      'totalPaid': instance.totalPaid,
    };
