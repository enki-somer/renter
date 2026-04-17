// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'notification.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Notification _$NotificationFromJson(Map<String, dynamic> json) => Notification(
      id: json['id'] as String? ?? '',
      type: json['type'] as String? ?? '',
      title: json['title'] as String? ?? '',
      titleAr: json['title_ar'] as String? ?? '',
      body: json['body'] as String? ?? '',
      bodyAr: json['body_ar'] as String? ?? '',
      data: json['data'] as Map<String, dynamic>?,
      readAt: json['read_at'] as String?,
      createdAt: json['created_at'] as String? ?? '',
    );

Map<String, dynamic> _$NotificationToJson(Notification instance) =>
    <String, dynamic>{
      'id': instance.id,
      'type': instance.type,
      'title': instance.title,
      'title_ar': instance.titleAr,
      'body': instance.body,
      'body_ar': instance.bodyAr,
      'data': instance.data,
      'read_at': instance.readAt,
      'created_at': instance.createdAt,
    };
