// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'building.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Building _$BuildingFromJson(Map<String, dynamic> json) => Building(
      id: json['id'] as String? ?? '',
      name: json['name'] as String?,
      nameAr: json['name_ar'] as String? ?? '',
      address: json['address'] as String?,
      addressAr: json['address_ar'] as String?,
      totalFloors: (json['total_floors'] as num?)?.toInt() ?? 0,
      totalAreaSqm: (json['total_area_sqm'] as num?)?.toDouble(),
      description: json['description'] as String?,
      descriptionAr: json['description_ar'] as String?,
      createdAt: json['created_at'] as String? ?? '',
      updatedAt: json['updated_at'] as String? ?? '',
    );

Map<String, dynamic> _$BuildingToJson(Building instance) => <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'name_ar': instance.nameAr,
      'address': instance.address,
      'address_ar': instance.addressAr,
      'total_floors': instance.totalFloors,
      'total_area_sqm': instance.totalAreaSqm,
      'description': instance.description,
      'description_ar': instance.descriptionAr,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
    };
