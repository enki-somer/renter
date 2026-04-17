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
  @JsonKey(name: 'image_urls')
  final List<String>? imageUrls;
  @JsonKey(name: 'follow_ups')
  final List<ComplaintFollowUp>? followUps;
  @JsonKey(name: 'complaint_date', defaultValue: '')
  final String complaintDate;
  @JsonKey(defaultValue: 'pending')
  final String status; // 'pending' | 'in_progress' | 'resolved' | 'rejected'
  final String? response;
  @JsonKey(name: 'response_ar')
  final String? responseAr;
  @JsonKey(name: 'resolved_at')
  final String? resolvedAt;
  @JsonKey(name: 'tenant_approved_at')
  final String? tenantApprovedAt;
  @JsonKey(name: 'reopened_count', defaultValue: 0)
  final int reopenedCount;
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
    this.imageUrls,
    this.followUps,
    required this.complaintDate,
    required this.status,
    this.response,
    this.responseAr,
    this.resolvedAt,
    this.tenantApprovedAt,
    this.reopenedCount = 0,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Complaint.fromJson(Map<String, dynamic> json) => _$ComplaintFromJson(json);
  Map<String, dynamic> toJson() => _$ComplaintToJson(this);
}

@JsonSerializable()
class ComplaintFollowUp {
  final String? notes;
  @JsonKey(name: 'notes_ar')
  final String? notesAr;
  @JsonKey(name: 'admin_notes')
  final String? adminNotes;
  @JsonKey(name: 'admin_notes_ar')
  final String? adminNotesAr;
  @JsonKey(name: 'previous_response_ar')
  final String? previousResponseAr;
  @JsonKey(name: 'created_at')
  final String? createdAt;
  @JsonKey(name: 'image_urls')
  final List<String>? imageUrls;

  ComplaintFollowUp({
    this.notes,
    this.notesAr,
    this.adminNotes,
    this.adminNotesAr,
    this.previousResponseAr,
    this.createdAt,
    this.imageUrls,
  });

  factory ComplaintFollowUp.fromJson(Map<String, dynamic> json) => _$ComplaintFollowUpFromJson(json);
  Map<String, dynamic> toJson() => _$ComplaintFollowUpToJson(this);
}




