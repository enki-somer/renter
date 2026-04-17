import 'dart:convert';
import 'package:almalakya_mobile/core/utils/json_parser.dart';

class ReceiptData {
  final int? periodMonth;
  final int? periodYear;
  final String? paymentType;
  final String? paymentTypeAr;
  final int? prorataDays;
  final String? notes;
  final double? rentAmount;
  final double? servicesFee;
  final double? totalAmount;
  final bool? isPromotional;
  final double? promotionalAmount;
  final double? regularAmount;
  final String? promotionInfo;

  ReceiptData({
    this.periodMonth,
    this.periodYear,
    this.paymentType,
    this.paymentTypeAr,
    this.prorataDays,
    this.notes,
    this.rentAmount,
    this.servicesFee,
    this.totalAmount,
    this.isPromotional,
    this.promotionalAmount,
    this.regularAmount,
    this.promotionInfo,
  });

  factory ReceiptData.fromJson(Map<String, dynamic>? json) {
    if (json == null) return ReceiptData();
    return ReceiptData(
      periodMonth: json['period_month'] != null ? int.tryParse(json['period_month'].toString()) : null,
      periodYear: json['period_year'] != null ? int.tryParse(json['period_year'].toString()) : null,
      paymentType: json['payment_type']?.toString(),
      paymentTypeAr: json['payment_type_ar']?.toString(),
      prorataDays: json['prorata_days'] != null ? int.tryParse(json['prorata_days'].toString()) : null,
      notes: json['notes']?.toString(),
      rentAmount: JsonParser.parseDouble(json['rent_amount']),
      servicesFee: JsonParser.parseDouble(json['services_fee']),
      totalAmount: JsonParser.parseDouble(json['total_amount']),
      isPromotional: json['is_promotional'] == true || json['is_promotional'] == 'true',
      promotionalAmount: JsonParser.parseDouble(json['promotional_amount']),
      regularAmount: JsonParser.parseDouble(json['regular_amount']),
      promotionInfo: json['promotion_info']?.toString(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      if (periodMonth != null) 'period_month': periodMonth,
      if (periodYear != null) 'period_year': periodYear,
      if (paymentType != null) 'payment_type': paymentType,
      if (paymentTypeAr != null) 'payment_type_ar': paymentTypeAr,
      if (prorataDays != null) 'prorata_days': prorataDays,
      if (notes != null) 'notes': notes,
      if (rentAmount != null) 'rent_amount': rentAmount,
      if (servicesFee != null) 'services_fee': servicesFee,
      if (totalAmount != null) 'total_amount': totalAmount,
      if (isPromotional != null) 'is_promotional': isPromotional,
      if (promotionalAmount != null) 'promotional_amount': promotionalAmount,
      if (regularAmount != null) 'regular_amount': regularAmount,
      if (promotionInfo != null) 'promotion_info': promotionInfo,
    };
  }
}

class OwnerReceipt {
  final String id;
  final String receiptNumber;
  final double amount;
  final String issuedDate;
  final String? buildingNameAr;
  final String? unitNumber;
  final String? renterName;
  final String receiptType; // 'collection' or 'expense'
  final String? description;
  final String? descriptionAr;
  final String? collectorName;
  final String? collectorNameAr;
  final String? paymentMethod;
  final String? paymentMethodAr;
  final String? paymentType;
  final String? paymentTypeAr;
  final ReceiptData? receiptData;
  final String? status; // For expense receipts: 'pending', 'approved', 'rejected'
  final String? receiptFileUrl; // For expense receipts
  final String? reviewNotes; // For expense receipts
  final String? collectorPhone; // For expense receipts
  final String? reviewedAt; // For expense receipts
  final double? ownerShare; // For expense receipts
  final double? sharePercentage; // For expense receipts
  final double? paidAmount;
  final bool? isWaiver;
  final bool? isDocumentationOnly;

  OwnerReceipt({
    required this.id,
    required this.receiptNumber,
    required this.amount,
    required this.issuedDate,
    this.buildingNameAr,
    this.unitNumber,
    this.renterName,
    required this.receiptType,
    this.description,
    this.descriptionAr,
    this.collectorName,
    this.collectorNameAr,
    this.paymentMethod,
    this.paymentMethodAr,
    this.paymentType,
    this.paymentTypeAr,
    this.receiptData,
    this.status,
    this.receiptFileUrl,
    this.reviewNotes,
    this.collectorPhone,
    this.reviewedAt,
    this.ownerShare,
    this.sharePercentage,
    this.paidAmount,
    this.isWaiver,
    this.isDocumentationOnly,
  });

  factory OwnerReceipt.fromJson(Map<String, dynamic> json) {
    return OwnerReceipt(
      id: json['id']?.toString() ?? '',
      receiptNumber: json['receipt_number']?.toString() ?? '',
      amount: JsonParser.parseDoubleRequired(json['amount'], defaultValue: 0),
      issuedDate: json['issued_date']?.toString() ?? '',
      buildingNameAr: json['building_name_ar']?.toString(),
      unitNumber: json['unit_number']?.toString(),
      renterName: json['renter_name']?.toString(),
      receiptType: json['receipt_type']?.toString() ?? 'collection',
      description: json['description']?.toString(),
      descriptionAr: json['description_ar']?.toString(),
      collectorName: json['collector_name']?.toString(),
      collectorNameAr: json['collector_name_ar']?.toString(),
      paymentMethod: json['payment_method']?.toString(),
      paymentMethodAr: json['payment_method_ar']?.toString(),
      paymentType: json['payment_type']?.toString(),
      paymentTypeAr: json['payment_type_ar']?.toString(),
      receiptData: json['receipt_data'] != null
          ? (json['receipt_data'] is Map
              ? ReceiptData.fromJson(json['receipt_data'] as Map<String, dynamic>)
              : json['receipt_data'] is String
                  ? ReceiptData.fromJson(
                      json['receipt_data'] != null && json['receipt_data'].toString().isNotEmpty
                          ? (jsonDecode(json['receipt_data'] as String) as Map<String, dynamic>)
                          : null)
                  : null)
          : null,
      status: json['status']?.toString(),
      receiptFileUrl: json['receipt_file_url']?.toString(),
      reviewNotes: json['review_notes']?.toString(),
      collectorPhone: json['collector_phone']?.toString(),
      reviewedAt: json['reviewed_at']?.toString(),
      ownerShare: JsonParser.parseDouble(json['owner_share']),
      sharePercentage: JsonParser.parseDouble(json['share_percentage']),
      paidAmount: JsonParser.parseDouble(json['paid_amount']),
      isWaiver: json['is_waiver'] == true,
      isDocumentationOnly: json['is_documentation_only'] == true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'receipt_number': receiptNumber,
      'amount': amount,
      'issued_date': issuedDate,
      'building_name_ar': buildingNameAr,
      'unit_number': unitNumber,
      'renter_name': renterName,
      'receipt_type': receiptType,
      'description': description,
      'description_ar': descriptionAr,
      if (collectorName != null) 'collector_name': collectorName,
      if (collectorNameAr != null) 'collector_name_ar': collectorNameAr,
      if (paymentMethod != null) 'payment_method': paymentMethod,
      if (paymentMethodAr != null) 'payment_method_ar': paymentMethodAr,
      if (paymentType != null) 'payment_type': paymentType,
      if (paymentTypeAr != null) 'payment_type_ar': paymentTypeAr,
      if (receiptData != null) 'receipt_data': receiptData!.toJson(),
      if (status != null) 'status': status,
      if (receiptFileUrl != null) 'receipt_file_url': receiptFileUrl,
      if (reviewNotes != null) 'review_notes': reviewNotes,
      if (collectorPhone != null) 'collector_phone': collectorPhone,
      if (reviewedAt != null) 'reviewed_at': reviewedAt,
      if (ownerShare != null) 'owner_share': ownerShare,
      if (sharePercentage != null) 'share_percentage': sharePercentage,
      if (paidAmount != null) 'paid_amount': paidAmount,
      if (isWaiver != null) 'is_waiver': isWaiver,
      if (isDocumentationOnly != null) 'is_documentation_only': isDocumentationOnly,
    };
  }
}
