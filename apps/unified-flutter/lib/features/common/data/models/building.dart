import 'package:almalakya_mobile/core/utils/json_number_parser.dart';
import 'package:json_annotation/json_annotation.dart';

part 'building.g.dart';

@JsonSerializable()
class Building {
  @JsonKey(defaultValue: '')
  final String id;
  final String? name;
  @JsonKey(name: 'name_ar', defaultValue: '')
  final String nameAr;
  final String? address;
  @JsonKey(name: 'address_ar')
  final String? addressAr;
  @JsonKey(name: 'total_floors', fromJson: fromJsonIntDefault0)
  final int totalFloors;
  @JsonKey(name: 'total_area_sqm', fromJson: fromJsonDoubleOrNull)
  final double? totalAreaSqm;
  final String? description;
  @JsonKey(name: 'description_ar')
  final String? descriptionAr;
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;
  @JsonKey(name: 'updated_at', defaultValue: '')
  final String updatedAt;

  Building({
    required this.id,
    this.name,
    required this.nameAr,
    this.address,
    this.addressAr,
    required this.totalFloors,
    this.totalAreaSqm,
    this.description,
    this.descriptionAr,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Building.fromJson(Map<String, dynamic> json) => _$BuildingFromJson(json);
  Map<String, dynamic> toJson() => _$BuildingToJson(this);
}




