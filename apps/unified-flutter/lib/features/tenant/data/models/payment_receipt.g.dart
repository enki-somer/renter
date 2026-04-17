// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'payment_receipt.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

PaymentReceiptData _$PaymentReceiptDataFromJson(Map<String, dynamic> json) =>
    PaymentReceiptData(
      leaseId: json['leaseId'] as String? ?? '',
      amount: (json['amount'] as num?)?.toDouble() ?? 0.0,
      rentAmount: (json['rentAmount'] as num?)?.toDouble(),
      rentAmountForPeriod: (json['rentAmountForPeriod'] as num?)?.toDouble(),
      servicesFee: (json['servicesFee'] as num?)?.toDouble(),
      totalAmount: (json['totalAmount'] as num?)?.toDouble(),
      totalDueForPeriod: (json['totalDueForPeriod'] as num?)?.toDouble(),
      paymentMethod: json['paymentMethod'] as String? ?? '',
      paymentMethodAr: json['paymentMethodAr'] as String? ?? '',
      collectorId: json['collectorId'] as String? ?? '',
      collectorName: json['collectorName'] as String? ?? '',
      periodMonth: (json['periodMonth'] as num?)?.toInt(),
      periodYear: (json['periodYear'] as num?)?.toInt(),
      paymentType: json['paymentType'] as String?,
      paymentTypeAr: json['paymentTypeAr'] as String?,
      prorataDays: (json['prorataDays'] as num?)?.toInt(),
      notes: json['notes'] as String?,
      isPromotional: json['isPromotional'] as bool? ?? false,
      promotionalAmount: (json['promotionalAmount'] as num?)?.toDouble(),
      regularAmount: (json['regularAmount'] as num?)?.toDouble(),
      promotionInfo: json['promotionInfo'] as String?,
      paymentDetails: (json['paymentDetails'] as List<dynamic>?)
          ?.map((e) => e as Map<String, dynamic>)
          .toList(),
    );

Map<String, dynamic> _$PaymentReceiptDataToJson(PaymentReceiptData instance) =>
    <String, dynamic>{
      'leaseId': instance.leaseId,
      'amount': instance.amount,
      'rentAmount': instance.rentAmount,
      'rentAmountForPeriod': instance.rentAmountForPeriod,
      'servicesFee': instance.servicesFee,
      'totalAmount': instance.totalAmount,
      'totalDueForPeriod': instance.totalDueForPeriod,
      'paymentMethod': instance.paymentMethod,
      'paymentMethodAr': instance.paymentMethodAr,
      'collectorId': instance.collectorId,
      'collectorName': instance.collectorName,
      'periodMonth': instance.periodMonth,
      'periodYear': instance.periodYear,
      'paymentType': instance.paymentType,
      'paymentTypeAr': instance.paymentTypeAr,
      'prorataDays': instance.prorataDays,
      'notes': instance.notes,
      'isPromotional': instance.isPromotional,
      'promotionalAmount': instance.promotionalAmount,
      'regularAmount': instance.regularAmount,
      'promotionInfo': instance.promotionInfo,
      'paymentDetails': instance.paymentDetails,
    };

PaymentReceipt _$PaymentReceiptFromJson(Map<String, dynamic> json) =>
    PaymentReceipt(
      id: json['id'] as String? ?? '',
      paymentId: json['paymentId'] as String? ?? '',
      receiptNumber: json['receiptNumber'] as String? ?? '',
      amount: (json['amount'] as num?)?.toDouble() ?? 0.0,
      collectorName: json['collectorName'] as String? ?? '',
      collectorNameAr: json['collectorNameAr'] as String? ?? '',
      receiptData: json['receiptData'] == null
          ? null
          : PaymentReceiptData.fromJson(
              json['receiptData'] as Map<String, dynamic>),
      issuedDate: json['issuedDate'] as String? ?? '',
      unit: json['unit'] as Map<String, dynamic>?,
    );

Map<String, dynamic> _$PaymentReceiptToJson(PaymentReceipt instance) =>
    <String, dynamic>{
      'id': instance.id,
      'paymentId': instance.paymentId,
      'receiptNumber': instance.receiptNumber,
      'amount': instance.amount,
      'collectorName': instance.collectorName,
      'collectorNameAr': instance.collectorNameAr,
      'receiptData': instance.receiptData,
      'issuedDate': instance.issuedDate,
      'unit': instance.unit,
    };
