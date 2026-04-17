import 'package:json_annotation/json_annotation.dart';

part 'tenant_payment_history.g.dart';

@JsonSerializable()
class PaymentItem {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(defaultValue: 0.0)
  final double amount;
  @JsonKey(defaultValue: 0.0)
  final double paidAmount;
  @JsonKey(defaultValue: 'pending')
  final String status;
  @JsonKey(defaultValue: '')
  final String statusAr;
  final String? paymentDate;
  @JsonKey(defaultValue: '')
  final String dueDate;
  final String? receiptNumber;
  final String? paymentMethod;
  final Map<String, dynamic>? receiptData;
  final String? receiptId;

  PaymentItem({
    required this.id,
    required this.amount,
    required this.paidAmount,
    required this.status,
    required this.statusAr,
    this.paymentDate,
    required this.dueDate,
    this.receiptNumber,
    this.paymentMethod,
    this.receiptData,
    this.receiptId,
  });

  factory PaymentItem.fromJson(Map<String, dynamic> json) => _$PaymentItemFromJson(json);
  Map<String, dynamic> toJson() => _$PaymentItemToJson(this);
}

@JsonSerializable()
class TenantPaymentHistory {
  @JsonKey(defaultValue: 1)
  final int month;
  @JsonKey(defaultValue: 2024)
  final int year;
  @JsonKey(defaultValue: '')
  final String monthName;
  @JsonKey(defaultValue: '')
  final String monthNameAr;
  @JsonKey(defaultValue: <PaymentItem>[])
  final List<PaymentItem> payments;
  @JsonKey(defaultValue: 0.0)
  final double totalAmount;
  @JsonKey(defaultValue: 0.0)
  final double totalPaid;

  TenantPaymentHistory({
    required this.month,
    required this.year,
    required this.monthName,
    required this.monthNameAr,
    required this.payments,
    required this.totalAmount,
    required this.totalPaid,
  });

  factory TenantPaymentHistory.fromJson(Map<String, dynamic> json) => _$TenantPaymentHistoryFromJson(json);
  Map<String, dynamic> toJson() => _$TenantPaymentHistoryToJson(this);
}




