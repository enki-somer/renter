// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'unit.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Unit _$UnitFromJson(Map<String, dynamic> json) => Unit(
      id: json['id'] as String? ?? '',
      floorId: json['floor_id'] as String? ?? '',
      buildingId: json['building_id'] as String? ?? '',
      unitNumber: json['unit_number'] as String? ?? '',
      unitDisplayName: json['unit_display_name'] as String?,
      unitType: json['unit_type'] as String? ?? 'apartment',
      unitTypeAr: json['unit_type_ar'] as String? ?? '',
      areaSqm: (json['area_sqm'] as num?)?.toDouble(),
      bedrooms: (json['bedrooms'] as num?)?.toInt(),
      bathrooms: (json['bathrooms'] as num?)?.toInt(),
      description: json['description'] as String?,
      descriptionAr: json['description_ar'] as String?,
      createdAt: json['created_at'] as String? ?? '',
      updatedAt: json['updated_at'] as String? ?? '',
    );

Map<String, dynamic> _$UnitToJson(Unit instance) => <String, dynamic>{
      'id': instance.id,
      'floor_id': instance.floorId,
      'building_id': instance.buildingId,
      'unit_number': instance.unitNumber,
      'unit_display_name': instance.unitDisplayName,
      'unit_type': instance.unitType,
      'unit_type_ar': instance.unitTypeAr,
      'area_sqm': instance.areaSqm,
      'bedrooms': instance.bedrooms,
      'bathrooms': instance.bathrooms,
      'description': instance.description,
      'description_ar': instance.descriptionAr,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
    };
