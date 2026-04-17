import 'package:json_annotation/json_annotation.dart';

part 'building_rule.g.dart';

@JsonSerializable()
class BuildingRule {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(defaultValue: '')
  final String buildingId;
  @JsonKey(defaultValue: 'other')
  final String section; // 'noise' | 'visitors' | 'parking' | 'pets' | 'procedures' | 'penalties' | 'payment_policy'
  final String? title;
  final String? titleAr;
  final String? content;
  final String? contentAr;
  @JsonKey(defaultValue: '')
  final String createdAt;
  @JsonKey(defaultValue: '')
  final String updatedAt;

  BuildingRule({
    required this.id,
    required this.buildingId,
    required this.section,
    this.title,
    this.titleAr,
    this.content,
    this.contentAr,
    required this.createdAt,
    required this.updatedAt,
  });

  factory BuildingRule.fromJson(Map<String, dynamic> json) => _$BuildingRuleFromJson(json);
  Map<String, dynamic> toJson() => _$BuildingRuleToJson(this);
}




