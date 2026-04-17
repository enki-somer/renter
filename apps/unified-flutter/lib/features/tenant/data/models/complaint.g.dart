// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'complaint.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Complaint _$ComplaintFromJson(Map<String, dynamic> json) => Complaint(
      id: json['id'] as String? ?? '',
      renterId: json['tenant_id'] as String? ?? '',
      buildingId: json['building_id'] as String?,
      complaintType: json['complaint_type'] as String? ?? 'other',
      description: json['description'] as String? ?? '',
      descriptionAr: json['description_ar'] as String?,
      imageUrl: json['image_url'] as String?,
      imageUrls: (json['image_urls'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      followUps: (json['follow_ups'] as List<dynamic>?)
          ?.map((e) => ComplaintFollowUp.fromJson(e as Map<String, dynamic>))
          .toList(),
      complaintDate: json['complaint_date'] as String? ?? '',
      status: json['status'] as String? ?? 'pending',
      response: json['response'] as String?,
      responseAr: json['response_ar'] as String?,
      resolvedAt: json['resolved_at'] as String?,
      tenantApprovedAt: json['tenant_approved_at'] as String?,
      reopenedCount: (json['reopened_count'] as num?)?.toInt() ?? 0,
      createdAt: json['created_at'] as String? ?? '',
      updatedAt: json['updated_at'] as String? ?? '',
    );

Map<String, dynamic> _$ComplaintToJson(Complaint instance) => <String, dynamic>{
      'id': instance.id,
      'tenant_id': instance.renterId,
      'building_id': instance.buildingId,
      'complaint_type': instance.complaintType,
      'description': instance.description,
      'description_ar': instance.descriptionAr,
      'image_url': instance.imageUrl,
      'image_urls': instance.imageUrls,
      'follow_ups': instance.followUps,
      'complaint_date': instance.complaintDate,
      'status': instance.status,
      'response': instance.response,
      'response_ar': instance.responseAr,
      'resolved_at': instance.resolvedAt,
      'tenant_approved_at': instance.tenantApprovedAt,
      'reopened_count': instance.reopenedCount,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
    };

ComplaintFollowUp _$ComplaintFollowUpFromJson(Map<String, dynamic> json) =>
    ComplaintFollowUp(
      notes: json['notes'] as String?,
      notesAr: json['notes_ar'] as String?,
      adminNotes: json['admin_notes'] as String?,
      adminNotesAr: json['admin_notes_ar'] as String?,
      previousResponseAr: json['previous_response_ar'] as String?,
      createdAt: json['created_at'] as String?,
      imageUrls: (json['image_urls'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
    );

Map<String, dynamic> _$ComplaintFollowUpToJson(ComplaintFollowUp instance) =>
    <String, dynamic>{
      'notes': instance.notes,
      'notes_ar': instance.notesAr,
      'admin_notes': instance.adminNotes,
      'admin_notes_ar': instance.adminNotesAr,
      'previous_response_ar': instance.previousResponseAr,
      'created_at': instance.createdAt,
      'image_urls': instance.imageUrls,
    };
