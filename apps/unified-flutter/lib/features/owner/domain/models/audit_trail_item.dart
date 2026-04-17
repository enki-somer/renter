import 'package:almalakya_mobile/core/utils/json_parser.dart';

enum AuditTrailType {
  collection,
  adminCollection,
  expenseApproved,
  expenseRejected,
  leaseCancellationRefund,
}

class AuditTrailItem {
  final String id;
  final AuditTrailType type;
  final double amount;
  final String? description;
  final String? descriptionAr;
  final String? collectorName;
  final String? buildingName;
  final String? buildingNameAr;
  final String? unitNumber;
  final String? renterName;
  final String createdAt;
  final Map<String, dynamic>? metadata;

  AuditTrailItem({
    required this.id,
    required this.type,
    required this.amount,
    this.description,
    this.descriptionAr,
    this.collectorName,
    this.buildingName,
    this.buildingNameAr,
    this.unitNumber,
    this.renterName,
    required this.createdAt,
    this.metadata,
  });

  factory AuditTrailItem.fromJson(Map<String, dynamic> json) {
    return AuditTrailItem(
      id: json['id']?.toString() ?? '',
      type: _parseType(json['type']?.toString() ?? ''),
      amount: JsonParser.parseDoubleRequired(json['amount'], defaultValue: 0),
      description: json['description']?.toString(),
      descriptionAr: json['description_ar']?.toString(),
      collectorName: json['collector_name']?.toString(),
      buildingName: json['building_name']?.toString(),
      buildingNameAr: json['building_name_ar']?.toString(),
      unitNumber: json['unit_number']?.toString(),
      renterName: json['renter_name']?.toString(),
      createdAt: json['created_at']?.toString() ?? '',
      metadata: json['metadata'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'type': type.toString().split('.').last,
      'amount': amount,
      'description': description,
      'description_ar': descriptionAr,
      'collector_name': collectorName,
      'building_name': buildingName,
      'building_name_ar': buildingNameAr,
      'unit_number': unitNumber,
      'renter_name': renterName,
      'created_at': createdAt,
      'metadata': metadata,
    };
  }

  static AuditTrailType _parseType(String type) {
    switch (type) {
      case 'collection':
        return AuditTrailType.collection;
      case 'admin_collection':
        return AuditTrailType.adminCollection;
      case 'expense_approved':
        return AuditTrailType.expenseApproved;
      case 'expense_rejected':
        return AuditTrailType.expenseRejected;
      case 'lease_cancellation_refund':
        return AuditTrailType.leaseCancellationRefund;
      default:
        return AuditTrailType.collection;
    }
  }
}
