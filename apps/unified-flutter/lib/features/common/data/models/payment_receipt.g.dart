// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'payment_receipt.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

PaymentReceiptData _$PaymentReceiptDataFromJson(Map<String, dynamic> json) =>
    PaymentReceiptData(
      leaseId: json['lease_id'] as String? ?? '',
      amount: fromJsonDouble(json['amount']),
      rentAmount: fromJsonDoubleOrNull(json['rent_amount']),
      rentAmountForPeriod: fromJsonDoubleOrNull(json['rent_amount_for_period']),
      servicesFee: fromJsonDoubleOrNull(json['services_fee']),
      totalAmount: fromJsonDoubleOrNull(json['total_amount']),
      totalDueForPeriod: fromJsonDoubleOrNull(json['total_due_for_period']),
      paymentMethod: json['payment_method'] as String? ?? '',
      paymentMethodAr: json['payment_method_ar'] as String? ?? '',
      collectorId: json['collector_id'] as String? ?? '',
      collectorName: json['collector_name'] as String? ?? '',
      periodMonth: fromJsonInt(json['period_month']),
      periodYear: fromJsonInt(json['period_year']),
      paymentType: json['payment_type'] as String?,
      paymentTypeAr: json['payment_type_ar'] as String?,
      prorataDays: fromJsonInt(json['prorata_days']),
      notes: json['notes'] as String?,
      isPromotional: json['is_promotional'] as bool? ?? false,
      promotionalAmount: fromJsonDoubleOrNull(json['promotional_amount']),
      regularAmount: fromJsonDoubleOrNull(json['regular_amount']),
      promotionInfo: json['promotion_info'] as String?,
      paymentDetails: (json['payment_details'] as List<dynamic>?)
          ?.map((e) => e as Map<String, dynamic>)
          .toList(),
    );

Map<String, dynamic> _$PaymentReceiptDataToJson(PaymentReceiptData instance) =>
    <String, dynamic>{
      'lease_id': instance.leaseId,
      'amount': instance.amount,
      'rent_amount': instance.rentAmount,
      'rent_amount_for_period': instance.rentAmountForPeriod,
      'services_fee': instance.servicesFee,
      'total_amount': instance.totalAmount,
      'total_due_for_period': instance.totalDueForPeriod,
      'payment_method': instance.paymentMethod,
      'payment_method_ar': instance.paymentMethodAr,
      'collector_id': instance.collectorId,
      'collector_name': instance.collectorName,
      'period_month': instance.periodMonth,
      'period_year': instance.periodYear,
      'payment_type': instance.paymentType,
      'payment_type_ar': instance.paymentTypeAr,
      'prorata_days': instance.prorataDays,
      'notes': instance.notes,
      'is_promotional': instance.isPromotional,
      'promotional_amount': instance.promotionalAmount,
      'regular_amount': instance.regularAmount,
      'promotion_info': instance.promotionInfo,
      'payment_details': instance.paymentDetails,
    };

PaymentReceipt _$PaymentReceiptFromJson(Map<String, dynamic> json) =>
    PaymentReceipt(
      id: json['id'] as String? ?? '',
      paymentId: json['payment_id'] as String? ?? '',
      receiptNumber: json['receipt_number'] as String? ?? '',
      amount: fromJsonDouble(json['amount']),
      collectorName: json['collector_name'] as String? ?? '',
      collectorNameAr: json['collector_name_ar'] as String? ?? '',
      receiptData: json['receipt_data'] == null
          ? null
          : PaymentReceiptData.fromJson(
              json['receipt_data'] as Map<String, dynamic>),
      issuedDate: json['issued_date'] as String? ?? '',
      unit: json['unit'] as Map<String, dynamic>?,
    );

Map<String, dynamic> _$PaymentReceiptToJson(PaymentReceipt instance) =>
    <String, dynamic>{
      'id': instance.id,
      'payment_id': instance.paymentId,
      'receipt_number': instance.receiptNumber,
      'amount': instance.amount,
      'collector_name': instance.collectorName,
      'collector_name_ar': instance.collectorNameAr,
      'receipt_data': instance.receiptData,
      'issued_date': instance.issuedDate,
      'unit': instance.unit,
    };
