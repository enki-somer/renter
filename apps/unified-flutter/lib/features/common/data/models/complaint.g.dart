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
      complaintDate: json['complaint_date'] as String? ?? '',
      status: json['status'] as String? ?? 'pending',
      response: json['response'] as String?,
      responseAr: json['response_ar'] as String?,
      resolvedAt: json['resolved_at'] as String?,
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
      'complaint_date': instance.complaintDate,
      'status': instance.status,
      'response': instance.response,
      'response_ar': instance.responseAr,
      'resolved_at': instance.resolvedAt,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
    };
