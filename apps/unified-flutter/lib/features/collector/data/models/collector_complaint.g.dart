// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'collector_complaint.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

CollectorComplaint _$CollectorComplaintFromJson(Map<String, dynamic> json) =>
    CollectorComplaint(
      id: json['id'] as String? ?? '',
      tenantName: json['tenant_name'] as String? ?? '',
      buildingName: json['building_name'] as String? ?? '',
      unitNumber: json['unit_number'] as String? ?? '',
      descriptionAr: json['description_ar'] as String? ?? '',
      imageUrl: json['image_url'] as String?,
      imageUrls: (json['image_urls'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      responseAr: json['response_ar'] as String?,
      status: json['status'] as String? ?? 'pending',
      createdAt: json['created_at'] as String? ?? '',
      updatedAt: json['updated_at'] as String?,
      tenantApprovedAt: json['tenant_approved_at'] as String?,
      reopenedCount: (json['reopened_count'] as num?)?.toInt() ?? 0,
      followUps: null,
    );

Map<String, dynamic> _$CollectorComplaintToJson(CollectorComplaint instance) =>
    <String, dynamic>{
      'id': instance.id,
      'tenant_name': instance.tenantName,
      'building_name': instance.buildingName,
      'unit_number': instance.unitNumber,
      'description_ar': instance.descriptionAr,
      'image_url': instance.imageUrl,
      'image_urls': instance.imageUrls,
      'response_ar': instance.responseAr,
      'status': instance.status,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
      'tenant_approved_at': instance.tenantApprovedAt,
      'reopened_count': instance.reopenedCount,
    };
