import 'package:json_annotation/json_annotation.dart';

part 'payment_receipt.g.dart';

@JsonSerializable()
class PaymentReceiptData {
  @JsonKey(defaultValue: '')
  final String leaseId;
  @JsonKey(defaultValue: 0.0)
  final double amount;
  final double? rentAmount;
  final double? rentAmountForPeriod;
  final double? servicesFee;
  final double? totalAmount;
  final double? totalDueForPeriod;
  @JsonKey(defaultValue: '')
  final String paymentMethod;
  @JsonKey(defaultValue: '')
  final String paymentMethodAr;
  @JsonKey(defaultValue: '')
  final String collectorId;
  @JsonKey(defaultValue: '')
  final String collectorName;
  final int? periodMonth;
  final int? periodYear;
  final String? paymentType;
  final String? paymentTypeAr;
  final int? prorataDays;
  final String? notes;
  @JsonKey(defaultValue: false)
  final bool isPromotional;
  final double? promotionalAmount;
  final double? regularAmount;
  final String? promotionInfo;
  final List<Map<String, dynamic>>? paymentDetails;

  PaymentReceiptData({
    required this.leaseId,
    required this.amount,
    this.rentAmount,
    this.rentAmountForPeriod,
    this.servicesFee,
    this.totalAmount,
    this.totalDueForPeriod,
    required this.paymentMethod,
    required this.paymentMethodAr,
    required this.collectorId,
    required this.collectorName,
    this.periodMonth,
    this.periodYear,
    this.paymentType,
    this.paymentTypeAr,
    this.prorataDays,
    this.notes,
    this.isPromotional = false,
    this.promotionalAmount,
    this.regularAmount,
    this.promotionInfo,
    this.paymentDetails,
  });

  factory PaymentReceiptData.fromJson(Map<String, dynamic> json) =>
      _$PaymentReceiptDataFromJson(json);
  Map<String, dynamic> toJson() => _$PaymentReceiptDataToJson(this);
}

@JsonSerializable()
class PaymentReceipt {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(defaultValue: '')
  final String paymentId;
  @JsonKey(defaultValue: '')
  final String receiptNumber;
  @JsonKey(defaultValue: 0.0)
  final double amount;
  @JsonKey(defaultValue: '')
  final String collectorName;
  @JsonKey(defaultValue: '')
  final String collectorNameAr;
  final PaymentReceiptData? receiptData;
  @JsonKey(defaultValue: '')
  final String issuedDate;
  final Map<String, dynamic>? unit;

  PaymentReceipt({
    required this.id,
    required this.paymentId,
    required this.receiptNumber,
    required this.amount,
    required this.collectorName,
    required this.collectorNameAr,
    this.receiptData,
    required this.issuedDate,
    this.unit,
  });

  factory PaymentReceipt.fromJson(Map<String, dynamic> json) =>
      _$PaymentReceiptFromJson(json);
  Map<String, dynamic> toJson() => _$PaymentReceiptToJson(this);
}
