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
  @JsonKey(name: 'total_floors', defaultValue: 0)
  final int totalFloors;
  @JsonKey(name: 'total_area_sqm')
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

  factory Building.fromJson(Map<String, dynamic> json) {
    // Use generated method first
    final building = _$BuildingFromJson(json);
    
    // Handle null/empty name_ar explicitly - fallback to English name if Arabic is empty
    final nameArValue = json['name_ar'];
    final nameValue = json['name'];
    
    String nameAr = '';
    if (nameArValue != null && nameArValue.toString().trim().isNotEmpty) {
      nameAr = nameArValue.toString();
    } else if (nameValue != null && nameValue.toString().trim().isNotEmpty) {
      // Fallback to English name if Arabic is empty
      nameAr = nameValue.toString();
    }
    
    // Return new instance with corrected nameAr
    return Building(
      id: building.id,
      name: building.name,
      nameAr: nameAr,
      address: building.address,
      addressAr: building.addressAr,
      totalFloors: building.totalFloors,
      totalAreaSqm: building.totalAreaSqm,
      description: building.description,
      descriptionAr: building.descriptionAr,
      createdAt: building.createdAt,
      updatedAt: building.updatedAt,
    );
  }
  
  Map<String, dynamic> toJson() => _$BuildingToJson(this);
}




