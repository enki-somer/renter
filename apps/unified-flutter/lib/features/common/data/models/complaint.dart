import 'package:json_annotation/json_annotation.dart';

part 'complaint.g.dart';

@JsonSerializable()
class Complaint {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(name: 'tenant_id', defaultValue: '')
  final String renterId;
  @JsonKey(name: 'building_id')
  final String? buildingId;
  @JsonKey(name: 'complaint_type', defaultValue: 'other')
  final String complaintType; // 'maintenance' | 'noise' | 'financial' | 'other'
  @JsonKey(defaultValue: '')
  final String description;
  @JsonKey(name: 'description_ar')
  final String? descriptionAr;
  @JsonKey(name: 'image_url')
  final String? imageUrl;
  @JsonKey(name: 'complaint_date', defaultValue: '')
  final String complaintDate;
  @JsonKey(defaultValue: 'pending')
  final String status; // 'pending' | 'in_progress' | 'resolved' | 'rejected'
  final String? response;
  @JsonKey(name: 'response_ar')
  final String? responseAr;
  @JsonKey(name: 'resolved_at')
  final String? resolvedAt;
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;
  @JsonKey(name: 'updated_at', defaultValue: '')
  final String updatedAt;

  Complaint({
    required this.id,
    required this.renterId,
    this.buildingId,
    required this.complaintType,
    required this.description,
    this.descriptionAr,
    this.imageUrl,
    required this.complaintDate,
    required this.status,
    this.response,
    this.responseAr,
    this.resolvedAt,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Complaint.fromJson(Map<String, dynamic> json) => _$ComplaintFromJson(json);
  Map<String, dynamic> toJson() => _$ComplaintToJson(this);
}




