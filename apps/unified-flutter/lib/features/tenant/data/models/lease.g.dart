// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'lease.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Lease _$LeaseFromJson(Map<String, dynamic> json) => Lease(
      id: json['id'] as String? ?? '',
      buildingId: json['building_id'] as String? ?? '',
      unitId: json['unit_id'] as String? ?? '',
      renterId: json['renter_id'] as String? ?? '',
      rentAmount: (json['rent_amount'] as num?)?.toDouble() ?? 0.0,
      rentType: json['rent_type'] as String? ?? 'monthly',
      rentTypeAr: json['rent_type_ar'] as String? ?? '',
      securityDeposit: (json['security_deposit'] as num?)?.toDouble(),
      insuranceAmount: (json['insurance_amount'] as num?)?.toDouble(),
      servicesFee: (json['services_fee'] as num?)?.toDouble(),
      leaseStartDate: json['lease_start_date'] as String? ?? '',
      leaseEndDate: json['lease_end_date'] as String?,
      paymentDay: (json['payment_day'] as num?)?.toInt() ?? 1,
      status: json['status'] as String? ?? 'active',
      statusAr: json['status_ar'] as String? ?? '',
      contractFile: json['contract_file'] as String?,
      notes: json['notes'] as String?,
      notesAr: json['notes_ar'] as String?,
      createdAt: json['created_at'] as String? ?? '',
      updatedAt: json['updated_at'] as String? ?? '',
      renter: json['renter'] == null
          ? null
          : Renter.fromJson(json['renter'] as Map<String, dynamic>),
      unit: json['unit'] == null
          ? null
          : Unit.fromJson(json['unit'] as Map<String, dynamic>),
    );

Map<String, dynamic> _$LeaseToJson(Lease instance) => <String, dynamic>{
      'id': instance.id,
      'building_id': instance.buildingId,
      'unit_id': instance.unitId,
      'renter_id': instance.renterId,
      'rent_amount': instance.rentAmount,
      'rent_type': instance.rentType,
      'rent_type_ar': instance.rentTypeAr,
      'security_deposit': instance.securityDeposit,
      'insurance_amount': instance.insuranceAmount,
      'services_fee': instance.servicesFee,
      'lease_start_date': instance.leaseStartDate,
      'lease_end_date': instance.leaseEndDate,
      'payment_day': instance.paymentDay,
      'status': instance.status,
      'status_ar': instance.statusAr,
      'contract_file': instance.contractFile,
      'notes': instance.notes,
      'notes_ar': instance.notesAr,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
      'renter': instance.renter,
      'unit': instance.unit,
    };
