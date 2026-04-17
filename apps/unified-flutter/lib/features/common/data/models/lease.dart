import 'package:almalakya_mobile/core/utils/json_number_parser.dart';
import 'package:json_annotation/json_annotation.dart';
import 'renter.dart';
import 'unit.dart';

part 'lease.g.dart';

@JsonSerializable()
class Lease {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(name: 'building_id', defaultValue: '')
  final String buildingId;
  @JsonKey(name: 'unit_id', defaultValue: '')
  final String unitId;
  @JsonKey(name: 'renter_id', defaultValue: '')
  final String renterId;
  @JsonKey(name: 'rent_amount', fromJson: fromJsonDouble)
  final double rentAmount;
  @JsonKey(name: 'rent_type', defaultValue: 'monthly')
  final String rentType; // 'monthly' | 'annual'
  @JsonKey(name: 'rent_type_ar', defaultValue: '')
  final String rentTypeAr;
  @JsonKey(name: 'security_deposit', fromJson: fromJsonDoubleOrNull)
  final double? securityDeposit;
  @JsonKey(name: 'insurance_amount', fromJson: fromJsonDoubleOrNull)
  final double? insuranceAmount;
  @JsonKey(name: 'services_fee', fromJson: fromJsonDoubleOrNull)
  final double? servicesFee;
  @JsonKey(name: 'lease_start_date', defaultValue: '')
  final String leaseStartDate;
  @JsonKey(name: 'lease_end_date')
  final String? leaseEndDate;
  @JsonKey(name: 'payment_day', fromJson: fromJsonIntDefault0)
  final int paymentDay;
  @JsonKey(defaultValue: 'active')
  final String status; // 'active' | 'expired' | 'terminated'
  @JsonKey(name: 'status_ar', defaultValue: '')
  final String statusAr;
  @JsonKey(name: 'contract_file')
  final String? contractFile;
  final String? notes;
  @JsonKey(name: 'notes_ar')
  final String? notesAr;
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;
  @JsonKey(name: 'updated_at', defaultValue: '')
  final String updatedAt;
  final Renter? renter;
  final Unit? unit;

  Lease({
    required this.id,
    required this.buildingId,
    required this.unitId,
    required this.renterId,
    required this.rentAmount,
    required this.rentType,
    required this.rentTypeAr,
    this.securityDeposit,
    this.insuranceAmount,
    this.servicesFee,
    required this.leaseStartDate,
    this.leaseEndDate,
    required this.paymentDay,
    required this.status,
    required this.statusAr,
    this.contractFile,
    this.notes,
    this.notesAr,
    required this.createdAt,
    required this.updatedAt,
    this.renter,
    this.unit,
  });

  factory Lease.fromJson(Map<String, dynamic> json) => _$LeaseFromJson(json);
  Map<String, dynamic> toJson() => _$LeaseToJson(this);
}




