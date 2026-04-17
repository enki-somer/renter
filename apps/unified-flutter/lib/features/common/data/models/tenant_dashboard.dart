import 'package:json_annotation/json_annotation.dart';
import 'renter.dart';
import 'lease.dart';
import 'unit.dart';
import 'building.dart';

part 'tenant_dashboard.g.dart';

@JsonSerializable()
class CurrentPayment {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(defaultValue: 0.0)
  final double amount;
  @JsonKey(name: 'due_date', defaultValue: '')
  final String dueDate;
  @JsonKey(defaultValue: 'pending')
  final String status;
  @JsonKey(name: 'status_ar', defaultValue: '')
  final String statusAr;
  @JsonKey(name: 'days_remaining', defaultValue: 0)
  final int daysRemaining;

  CurrentPayment({
    required this.id,
    required this.amount,
    required this.dueDate,
    required this.status,
    required this.statusAr,
    required this.daysRemaining,
  });

  factory CurrentPayment.fromJson(Map<String, dynamic> json) => _$CurrentPaymentFromJson(json);
  Map<String, dynamic> toJson() => _$CurrentPaymentToJson(this);
}

@JsonSerializable()
class TenantDashboard {
  final Renter renter;
  final Lease? lease;
  final Unit? unit;
  final Building? building;
  @JsonKey(name: 'current_payment')
  final CurrentPayment? currentPayment;
  @JsonKey(name: 'next_payment_due_date')
  final String? nextPaymentDueDate;
  @JsonKey(name: 'days_until_next_payment')
  final int? daysUntilNextPayment;

  TenantDashboard({
    required this.renter,
    this.lease,
    this.unit,
    this.building,
    this.currentPayment,
    this.nextPaymentDueDate,
    this.daysUntilNextPayment,
  });

  factory TenantDashboard.fromJson(Map<String, dynamic> json) => _$TenantDashboardFromJson(json);
  Map<String, dynamic> toJson() => _$TenantDashboardToJson(this);
}




