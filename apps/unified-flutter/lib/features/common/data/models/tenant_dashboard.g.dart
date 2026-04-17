// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'tenant_dashboard.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

CurrentPayment _$CurrentPaymentFromJson(Map<String, dynamic> json) =>
    CurrentPayment(
      id: json['id'] as String? ?? '',
      amount: (json['amount'] as num?)?.toDouble() ?? 0.0,
      dueDate: json['due_date'] as String? ?? '',
      status: json['status'] as String? ?? 'pending',
      statusAr: json['status_ar'] as String? ?? '',
      daysRemaining: (json['days_remaining'] as num?)?.toInt() ?? 0,
    );

Map<String, dynamic> _$CurrentPaymentToJson(CurrentPayment instance) =>
    <String, dynamic>{
      'id': instance.id,
      'amount': instance.amount,
      'due_date': instance.dueDate,
      'status': instance.status,
      'status_ar': instance.statusAr,
      'days_remaining': instance.daysRemaining,
    };

TenantDashboard _$TenantDashboardFromJson(Map<String, dynamic> json) =>
    TenantDashboard(
      renter: Renter.fromJson(json['renter'] as Map<String, dynamic>),
      lease: json['lease'] == null
          ? null
          : Lease.fromJson(json['lease'] as Map<String, dynamic>),
      unit: json['unit'] == null
          ? null
          : Unit.fromJson(json['unit'] as Map<String, dynamic>),
      building: json['building'] == null
          ? null
          : Building.fromJson(json['building'] as Map<String, dynamic>),
      currentPayment: json['current_payment'] == null
          ? null
          : CurrentPayment.fromJson(
              json['current_payment'] as Map<String, dynamic>),
      nextPaymentDueDate: json['next_payment_due_date'] as String?,
      daysUntilNextPayment: (json['days_until_next_payment'] as num?)?.toInt(),
    );

Map<String, dynamic> _$TenantDashboardToJson(TenantDashboard instance) =>
    <String, dynamic>{
      'renter': instance.renter,
      'lease': instance.lease,
      'unit': instance.unit,
      'building': instance.building,
      'current_payment': instance.currentPayment,
      'next_payment_due_date': instance.nextPaymentDueDate,
      'days_until_next_payment': instance.daysUntilNextPayment,
    };
