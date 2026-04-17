import 'package:json_annotation/json_annotation.dart';

part 'record_collection_request.g.dart';

@JsonSerializable()
class RecordCollectionRequest {
  @JsonKey(name: 'lease_id')
  final String leaseId;
  final double amount;
  @JsonKey(name: 'payment_method')
  final String paymentMethod; // 'cash' | 'bank_transfer' | 'check'
  @JsonKey(name: 'period_month')
  final int periodMonth;
  @JsonKey(name: 'period_year')
  final int periodYear;
  final String? notes;
  @JsonKey(name: 'is_advance_payment')
  final bool? isAdvancePayment;
  @JsonKey(name: 'advance_period_months')
  final int? advancePeriodMonths;
  @JsonKey(name: 'advance_start_month')
  final int? advanceStartMonth;
  @JsonKey(name: 'advance_start_year')
  final int? advanceStartYear;

  RecordCollectionRequest({
    required this.leaseId,
    required this.amount,
    required this.paymentMethod,
    required this.periodMonth,
    required this.periodYear,
    this.notes,
    this.isAdvancePayment,
    this.advancePeriodMonths,
    this.advanceStartMonth,
    this.advanceStartYear,
  });

  factory RecordCollectionRequest.fromJson(Map<String, dynamic> json) =>
      _$RecordCollectionRequestFromJson(json);
  Map<String, dynamic> toJson() => _$RecordCollectionRequestToJson(this);
}
