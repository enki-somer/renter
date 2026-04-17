// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'collector_dashboard.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

CollectorDashboardStats _$CollectorDashboardStatsFromJson(
        Map<String, dynamic> json) =>
    CollectorDashboardStats(
      totalExpectedCollection:
          fromJsonDouble(json['total_expected_collection']),
      totalCollectedAmount: fromJsonDouble(json['total_collected_amount']),
      remainingAmount: fromJsonDouble(json['remaining_amount']),
      collectionCount: fromJsonIntDefault0(json['collection_count']),
    );

Map<String, dynamic> _$CollectorDashboardStatsToJson(
        CollectorDashboardStats instance) =>
    <String, dynamic>{
      'total_expected_collection': instance.totalExpectedCollection,
      'total_collected_amount': instance.totalCollectedAmount,
      'remaining_amount': instance.remainingAmount,
      'collection_count': instance.collectionCount,
    };

PaymentDetails _$PaymentDetailsFromJson(Map<String, dynamic> json) =>
    PaymentDetails(
      paidAmount: fromJsonDouble(json['paid_amount']),
      totalAmount: fromJsonDouble(json['total_amount']),
      balance: fromJsonDouble(json['balance']),
      amount: fromJsonDouble(json['amount']),
      carryoverAmount: fromJsonDouble(json['carryover_amount']),
      penaltyAmount: fromJsonDouble(json['penalty_amount']),
    );

Map<String, dynamic> _$PaymentDetailsToJson(PaymentDetails instance) =>
    <String, dynamic>{
      'paid_amount': instance.paidAmount,
      'total_amount': instance.totalAmount,
      'balance': instance.balance,
      'amount': instance.amount,
      'carryover_amount': instance.carryoverAmount,
      'penalty_amount': instance.penaltyAmount,
    };

AdvancePaymentInfo _$AdvancePaymentInfoFromJson(Map<String, dynamic> json) =>
    AdvancePaymentInfo(
      advancePeriodMonths: fromJsonInt(json['advance_period_months']),
      advanceStartMonth: fromJsonInt(json['advance_start_month']),
      advanceStartYear: fromJsonInt(json['advance_start_year']),
      originalPaymentDate: json['original_payment_date'] as String?,
    );

Map<String, dynamic> _$AdvancePaymentInfoToJson(AdvancePaymentInfo instance) =>
    <String, dynamic>{
      'advance_period_months': instance.advancePeriodMonths,
      'advance_start_month': instance.advanceStartMonth,
      'advance_start_year': instance.advanceStartYear,
      'original_payment_date': instance.originalPaymentDate,
    };

UnitWithRenter _$UnitWithRenterFromJson(Map<String, dynamic> json) =>
    UnitWithRenter(
      id: json['id'] as String? ?? '',
      floorId: json['floor_id'] as String? ?? '',
      buildingId: json['building_id'] as String? ?? '',
      unitNumber: json['unit_number'] as String? ?? '',
      unitDisplayName: json['unit_display_name'] as String?,
      unitType: json['unit_type'] as String? ?? 'apartment',
      unitTypeAr: json['unit_type_ar'] as String? ?? '',
      areaSqm: fromJsonDoubleOrNull(json['area_sqm']),
      bedrooms: fromJsonInt(json['bedrooms']),
      bathrooms: fromJsonInt(json['bathrooms']),
      description: json['description'] as String?,
      descriptionAr: json['description_ar'] as String?,
      createdAt: json['created_at'] as String? ?? '',
      updatedAt: json['updated_at'] as String? ?? '',
      buildingNameAr: json['building_name_ar'] as String?,
      floorNumber: fromJsonInt(json['floor_number']),
      renter: _renterFromJson(json['renter'] as Map<String, dynamic>?),
      lease: _leaseFromJson(json['lease'] as Map<String, dynamic>?),
      paymentStatus: json['payment_status'] as String?,
      paymentDetails: json['payment_details'] == null
          ? null
          : PaymentDetails.fromJson(
              json['payment_details'] as Map<String, dynamic>),
      hasUnpaidInsurance: json['has_unpaid_insurance'] as bool?,
      advancePaymentInfo: json['advance_payment_info'] == null
          ? null
          : AdvancePaymentInfo.fromJson(
              json['advance_payment_info'] as Map<String, dynamic>),
      isPromotional: json['is_promotional'] as bool?,
    );

Map<String, dynamic> _$UnitWithRenterToJson(UnitWithRenter instance) =>
    <String, dynamic>{
      'id': instance.id,
      'floor_id': instance.floorId,
      'building_id': instance.buildingId,
      'unit_number': instance.unitNumber,
      'unit_display_name': instance.unitDisplayName,
      'unit_type': instance.unitType,
      'unit_type_ar': instance.unitTypeAr,
      'area_sqm': instance.areaSqm,
      'bedrooms': instance.bedrooms,
      'bathrooms': instance.bathrooms,
      'description': instance.description,
      'description_ar': instance.descriptionAr,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
      'building_name_ar': instance.buildingNameAr,
      'floor_number': instance.floorNumber,
      'renter': _renterToJson(instance.renter),
      'lease': _leaseToJson(instance.lease),
      'payment_status': instance.paymentStatus,
      'payment_details': instance.paymentDetails,
      'has_unpaid_insurance': instance.hasUnpaidInsurance,
      'advance_payment_info': instance.advancePaymentInfo,
      'is_promotional': instance.isPromotional,
    };

CollectorDashboardResponse _$CollectorDashboardResponseFromJson(
        Map<String, dynamic> json) =>
    CollectorDashboardResponse(
      stats: CollectorDashboardStats.fromJson(
          json['stats'] as Map<String, dynamic>),
      units: (json['units'] as List<dynamic>)
          .map((e) => UnitWithRenter.fromJson(e as Map<String, dynamic>))
          .toList(),
    );

Map<String, dynamic> _$CollectorDashboardResponseToJson(
        CollectorDashboardResponse instance) =>
    <String, dynamic>{
      'stats': instance.stats,
      'units': instance.units,
    };
