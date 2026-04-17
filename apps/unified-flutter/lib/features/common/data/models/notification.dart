import 'package:json_annotation/json_annotation.dart';

part 'notification.g.dart';

@JsonSerializable()
class Notification {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(defaultValue: '')
  final String type;
  @JsonKey(defaultValue: '')
  final String title;
  @JsonKey(name: 'title_ar', defaultValue: '')
  final String titleAr;
  @JsonKey(defaultValue: '')
  final String body;
  @JsonKey(name: 'body_ar', defaultValue: '')
  final String bodyAr;
  final Map<String, dynamic>? data;
  @JsonKey(name: 'read_at')
  final String? readAt;
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;

  Notification({
    required this.id,
    required this.type,
    required this.title,
    required this.titleAr,
    required this.body,
    required this.bodyAr,
    this.data,
    this.readAt,
    required this.createdAt,
  });

  factory Notification.fromJson(Map<String, dynamic> json) => _$NotificationFromJson(json);
  Map<String, dynamic> toJson() => _$NotificationToJson(this);
}

