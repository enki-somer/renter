import 'package:almalakya_mobile/core/utils/json_parser.dart';

class OwnerUnit {
  final String id;
  final String unitNumber;
  final String? unitDisplayName;
  final String unitType;
  final String unitTypeAr;
  final double? areaSqm;
  final int? bedrooms;
  final int? bathrooms;
  final int floorNumber;
  final Renter? renter;
  final Lease? lease;

  OwnerUnit({
    required this.id,
    required this.unitNumber,
    this.unitDisplayName,
    required this.unitType,
    required this.unitTypeAr,
    this.areaSqm,
    this.bedrooms,
    this.bathrooms,
    required this.floorNumber,
    this.renter,
    this.lease,
  });

  factory OwnerUnit.fromJson(Map<String, dynamic> json) {
    return OwnerUnit(
      id: json['id']?.toString() ?? '',
      unitNumber: json['unit_number']?.toString() ?? '',
      unitDisplayName: json['unit_display_name']?.toString(),
      unitType: json['unit_type']?.toString() ?? '',
      unitTypeAr: json['unit_type_ar']?.toString() ?? '',
      areaSqm: JsonParser.parseDouble(json['area_sqm']),
      bedrooms: json['bedrooms'],
      bathrooms: json['bathrooms'],
      floorNumber: json['floor_number'] ?? 0,
      renter: json['renter'] != null ? Renter.fromJson(json['renter']) : null,
      lease: json['lease'] != null ? Lease.fromJson(json['lease']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'unit_number': unitNumber,
      'unit_display_name': unitDisplayName,
      'unit_type': unitType,
      'unit_type_ar': unitTypeAr,
      'area_sqm': areaSqm,
      'bedrooms': bedrooms,
      'bathrooms': bathrooms,
      'floor_number': floorNumber,
      'renter': renter?.toJson(),
      'lease': lease?.toJson(),
    };
  }
}

class Renter {
  final String id;
  final String name;
  final String? phone;
  final String? email;
  final String? profilePicture;
  final String? profilePictureMimeType;

  Renter({
    required this.id,
    required this.name,
    this.phone,
    this.email,
    this.profilePicture,
    this.profilePictureMimeType,
  });

  factory Renter.fromJson(Map<String, dynamic> json) {
    return Renter(
      id: json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      phone: json['phone']?.toString(),
      email: json['email']?.toString(),
      profilePicture: json['profile_picture']?.toString(),
      profilePictureMimeType: json['profile_picture_mime_type']?.toString(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'phone': phone,
      'email': email,
      'profile_picture': profilePicture,
      'profile_picture_mime_type': profilePictureMimeType,
    };
  }
}

class Lease {
  final String id;
  final double rentAmount;
  final String rentType;
  final String rentTypeAr;
  final String status;
  final String leaseStartDate;
  final String? leaseEndDate;
  final int paymentDay;
  final String? contractFile;
  final double? servicesFee;
  final String? paymentType;
  final double? promotionalRentAmount;
  final int? promotionalPeriodMonths;
  final double? regularRentAmount;

  Lease({
    required this.id,
    required this.rentAmount,
    required this.rentType,
    required this.rentTypeAr,
    required this.status,
    required this.leaseStartDate,
    this.leaseEndDate,
    required this.paymentDay,
    this.contractFile,
    this.servicesFee,
    this.paymentType,
    this.promotionalRentAmount,
    this.promotionalPeriodMonths,
    this.regularRentAmount,
  });

  factory Lease.fromJson(Map<String, dynamic> json) {
    return Lease(
      id: json['id']?.toString() ?? '',
      rentAmount: JsonParser.parseDoubleRequired(json['rent_amount'], defaultValue: 0),
      rentType: json['rent_type']?.toString() ?? '',
      rentTypeAr: json['rent_type_ar']?.toString() ?? '',
      status: json['status']?.toString() ?? '',
      leaseStartDate: json['lease_start_date']?.toString() ?? '',
      leaseEndDate: json['lease_end_date']?.toString(),
      paymentDay: json['payment_day'] ?? 1,
      contractFile: json['contract_file']?.toString(),
      servicesFee: JsonParser.parseDouble(json['services_fee']),
      paymentType: json['payment_type']?.toString(),
      promotionalRentAmount: JsonParser.parseDouble(json['promotional_rent_amount']),
      promotionalPeriodMonths: json['promotional_period_months'] != null ? int.tryParse(json['promotional_period_months'].toString()) : null,
      regularRentAmount: JsonParser.parseDouble(json['regular_rent_amount']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'rent_amount': rentAmount,
      'rent_type': rentType,
      'rent_type_ar': rentTypeAr,
      'status': status,
      'lease_start_date': leaseStartDate,
      'lease_end_date': leaseEndDate,
      'payment_day': paymentDay,
      'contract_file': contractFile,
      'services_fee': servicesFee,
      'payment_type': paymentType,
      'promotional_rent_amount': promotionalRentAmount,
      'promotional_period_months': promotionalPeriodMonths,
      'regular_rent_amount': regularRentAmount,
    };
  }
}
