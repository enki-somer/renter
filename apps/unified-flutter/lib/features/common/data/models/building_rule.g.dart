// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'building_rule.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

BuildingRule _$BuildingRuleFromJson(Map<String, dynamic> json) => BuildingRule(
      id: json['id'] as String? ?? '',
      buildingId: json['buildingId'] as String? ?? '',
      section: json['section'] as String? ?? 'other',
      title: json['title'] as String?,
      titleAr: json['titleAr'] as String?,
      content: json['content'] as String?,
      contentAr: json['contentAr'] as String?,
      createdAt: json['createdAt'] as String? ?? '',
      updatedAt: json['updatedAt'] as String? ?? '',
    );

Map<String, dynamic> _$BuildingRuleToJson(BuildingRule instance) =>
    <String, dynamic>{
      'id': instance.id,
      'buildingId': instance.buildingId,
      'section': instance.section,
      'title': instance.title,
      'titleAr': instance.titleAr,
      'content': instance.content,
      'contentAr': instance.contentAr,
      'createdAt': instance.createdAt,
      'updatedAt': instance.updatedAt,
    };
