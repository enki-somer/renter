import 'package:almalakya_mobile/core/utils/json_number_parser.dart';
import 'package:json_annotation/json_annotation.dart';

part 'payment_receipt.g.dart';

@JsonSerializable()
class PaymentReceiptData {
  @JsonKey(name: 'lease_id', defaultValue: '')
  final String leaseId;
  @JsonKey(fromJson: fromJsonDouble)
  final double amount;
  @JsonKey(name: 'rent_amount', fromJson: fromJsonDoubleOrNull)
  final double? rentAmount;
  @JsonKey(name: 'rent_amount_for_period', fromJson: fromJsonDoubleOrNull)
  final double? rentAmountForPeriod;
  @JsonKey(name: 'services_fee', fromJson: fromJsonDoubleOrNull)
  final double? servicesFee;
  @JsonKey(name: 'total_amount', fromJson: fromJsonDoubleOrNull)
  final double? totalAmount;
  @JsonKey(name: 'total_due_for_period', fromJson: fromJsonDoubleOrNull)
  final double? totalDueForPeriod;
  @JsonKey(name: 'payment_method', defaultValue: '')
  final String paymentMethod;
  @JsonKey(name: 'payment_method_ar', defaultValue: '')
  final String paymentMethodAr;
  @JsonKey(name: 'collector_id', defaultValue: '')
  final String collectorId;
  @JsonKey(name: 'collector_name', defaultValue: '')
  final String collectorName;
  @JsonKey(name: 'period_month', fromJson: fromJsonInt)
  final int? periodMonth;
  @JsonKey(name: 'period_year', fromJson: fromJsonInt)
  final int? periodYear;
  @JsonKey(name: 'payment_type')
  final String? paymentType;
  @JsonKey(name: 'payment_type_ar')
  final String? paymentTypeAr;
  @JsonKey(name: 'prorata_days', fromJson: fromJsonInt)
  final int? prorataDays;
  final String? notes;
  @JsonKey(name: 'is_promotional', defaultValue: false)
  final bool isPromotional;
  @JsonKey(name: 'promotional_amount', fromJson: fromJsonDoubleOrNull)
  final double? promotionalAmount;
  @JsonKey(name: 'regular_amount', fromJson: fromJsonDoubleOrNull)
  final double? regularAmount;
  @JsonKey(name: 'promotion_info')
  final String? promotionInfo;
  @JsonKey(name: 'payment_details')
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
  @JsonKey(name: 'payment_id', defaultValue: '')
  final String paymentId;
  @JsonKey(name: 'receipt_number', defaultValue: '')
  final String receiptNumber;
  @JsonKey(fromJson: fromJsonDouble)
  final double amount;
  @JsonKey(name: 'collector_name', defaultValue: '')
  final String collectorName;
  @JsonKey(name: 'collector_name_ar', defaultValue: '')
  final String collectorNameAr;
  @JsonKey(name: 'receipt_data')
  final PaymentReceiptData? receiptData;
  @JsonKey(name: 'issued_date', defaultValue: '')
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
