// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'renter.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Renter _$RenterFromJson(Map<String, dynamic> json) => Renter(
      id: json['id'] as String? ?? '',
      name: json['name'] as String? ?? '',
      phone: json['phone'] as String?,
      email: json['email'] as String?,
      nationalId: json['national_id'] as String?,
      address: json['address'] as String?,
      addressAr: json['address_ar'] as String?,
      emergencyContactName: json['emergency_contact_name'] as String?,
      emergencyContactPhone: json['emergency_contact_phone'] as String?,
      notes: json['notes'] as String?,
      notesAr: json['notes_ar'] as String?,
      profilePicture: json['profile_picture'] as String?,
      profilePictureMimeType: json['profile_picture_mime_type'] as String?,
      userId: json['user_id'] as String?,
      createdAt: json['created_at'] as String? ?? '',
      updatedAt: json['updated_at'] as String? ?? '',
    );

Map<String, dynamic> _$RenterToJson(Renter instance) => <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'phone': instance.phone,
      'email': instance.email,
      'national_id': instance.nationalId,
      'address': instance.address,
      'address_ar': instance.addressAr,
      'emergency_contact_name': instance.emergencyContactName,
      'emergency_contact_phone': instance.emergencyContactPhone,
      'notes': instance.notes,
      'notes_ar': instance.notesAr,
      'profile_picture': instance.profilePicture,
      'profile_picture_mime_type': instance.profilePictureMimeType,
      'user_id': instance.userId,
      'created_at': instance.createdAt,
      'updated_at': instance.updatedAt,
    };
