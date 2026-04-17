import 'package:almalakya_mobile/core/utils/json_number_parser.dart';
import 'package:json_annotation/json_annotation.dart';

part 'unit.g.dart';

@JsonSerializable()
class Unit {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(name: 'floor_id', defaultValue: '')
  final String floorId;
  @JsonKey(name: 'building_id', defaultValue: '')
  final String buildingId;
  @JsonKey(name: 'unit_number', defaultValue: '')
  final String unitNumber;
  @JsonKey(name: 'unit_display_name')
  final String? unitDisplayName;
  @JsonKey(name: 'unit_type', defaultValue: 'apartment')
  final String unitType; // 'apartment' | 'shop' | 'office'
  @JsonKey(name: 'unit_type_ar', defaultValue: '')
  final String unitTypeAr;
  @JsonKey(name: 'area_sqm', fromJson: fromJsonDoubleOrNull)
  final double? areaSqm;
  @JsonKey(fromJson: fromJsonInt)
  final int? bedrooms;
  @JsonKey(fromJson: fromJsonInt)
  final int? bathrooms;
  final String? description;
  @JsonKey(name: 'description_ar')
  final String? descriptionAr;
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;
  @JsonKey(name: 'updated_at', defaultValue: '')
  final String updatedAt;

  Unit({
    required this.id,
    required this.floorId,
    required this.buildingId,
    required this.unitNumber,
    this.unitDisplayName,
    required this.unitType,
    required this.unitTypeAr,
    this.areaSqm,
    this.bedrooms,
    this.bathrooms,
    this.description,
    this.descriptionAr,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Unit.fromJson(Map<String, dynamic> json) => _$UnitFromJson(json);
  Map<String, dynamic> toJson() => _$UnitToJson(this);
}




