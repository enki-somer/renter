import 'package:almalakya_mobile/core/utils/json_parser.dart';

class LeaseCancellationRefundItem {
  final String id;
  final String leaseId;
  final String buildingId;
  final String? unitId;
  final String? renterId;
  final String cancellationDate;
  final int? daysUsed;
  final int? daysRemaining;
  final int? totalPeriodDays;
  final double periodRentAmount;
  final double periodServicesFee;
  final double periodInsuranceAmount;
  final double rentRefundAmount;
  final double servicesRefundAmount;
  final double insuranceRefundAmount;
  final double totalRefundAmount;
  final bool advanceSettlementsReversed;
  final double reversedSettlementTotal;
  final String? renterName;
  final String? unitNumber;
  final String? buildingNameAr;
  final String? notes;
  final String? notesAr;
  final String createdAt;
  final String? receiptId;
  final String? receiptNumber;
  final String? receiptIssuedAt;
  final Map<String, dynamic>? receiptData;
  final double ownerShareDeducted;
  final double sharePercentage;

  LeaseCancellationRefundItem({
    required this.id,
    required this.leaseId,
    required this.buildingId,
    this.unitId,
    this.renterId,
    required this.cancellationDate,
    this.daysUsed,
    this.daysRemaining,
    this.totalPeriodDays,
    required this.periodRentAmount,
    required this.periodServicesFee,
    required this.periodInsuranceAmount,
    required this.rentRefundAmount,
    required this.servicesRefundAmount,
    required this.insuranceRefundAmount,
    required this.totalRefundAmount,
    required this.advanceSettlementsReversed,
    required this.reversedSettlementTotal,
    this.renterName,
    this.unitNumber,
    this.buildingNameAr,
    this.notes,
    this.notesAr,
    required this.createdAt,
    this.receiptId,
    this.receiptNumber,
    this.receiptIssuedAt,
    this.receiptData,
    required this.ownerShareDeducted,
    required this.sharePercentage,
  });

  factory LeaseCancellationRefundItem.fromJson(Map<String, dynamic> json) {
    Map<String, dynamic>? rd;
    final raw = json['receipt_data'];
    if (raw is Map<String, dynamic>) {
      rd = raw;
    }

    return LeaseCancellationRefundItem(
      id: json['id']?.toString() ?? '',
      leaseId: json['lease_id']?.toString() ?? '',
      buildingId: json['building_id']?.toString() ?? '',
      unitId: json['unit_id']?.toString(),
      renterId: json['renter_id']?.toString(),
      cancellationDate: json['cancellation_date']?.toString() ?? '',
      daysUsed: _parseInt(json['days_used']),
      daysRemaining: _parseInt(json['days_remaining']),
      totalPeriodDays: _parseInt(json['total_period_days']),
      periodRentAmount: JsonParser.parseDoubleRequired(json['period_rent_amount']),
      periodServicesFee: JsonParser.parseDoubleRequired(json['period_services_fee']),
      periodInsuranceAmount:
          JsonParser.parseDoubleRequired(json['period_insurance_amount']),
      rentRefundAmount: JsonParser.parseDoubleRequired(json['rent_refund_amount']),
      servicesRefundAmount:
          JsonParser.parseDoubleRequired(json['services_refund_amount']),
      insuranceRefundAmount:
          JsonParser.parseDoubleRequired(json['insurance_refund_amount']),
      totalRefundAmount: JsonParser.parseDoubleRequired(json['total_refund_amount']),
      advanceSettlementsReversed:
          json['advance_settlements_reversed'] == true,
      reversedSettlementTotal:
          JsonParser.parseDoubleRequired(json['reversed_settlement_total']),
      renterName: json['renter_name']?.toString(),
      unitNumber: json['unit_number']?.toString(),
      buildingNameAr: json['building_name_ar']?.toString(),
      notes: json['notes']?.toString(),
      notesAr: json['notes_ar']?.toString(),
      createdAt: json['created_at']?.toString() ?? '',
      receiptId: json['receipt_id']?.toString(),
      receiptNumber: json['receipt_number']?.toString(),
      receiptIssuedAt: json['receipt_issued_at']?.toString(),
      receiptData: rd,
      ownerShareDeducted:
          JsonParser.parseDoubleRequired(json['owner_share_deducted']),
      sharePercentage: JsonParser.parseDoubleRequired(json['share_percentage']),
    );
  }

  static int? _parseInt(dynamic v) {
    if (v == null) return null;
    if (v is int) return v;
    return int.tryParse(v.toString());
  }
}
