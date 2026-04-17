import 'package:json_annotation/json_annotation.dart';

part 'renter.g.dart';

@JsonSerializable()
class Renter {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(defaultValue: '')
  final String name;
  final String? phone;
  final String? email;
  @JsonKey(name: 'national_id')
  final String? nationalId;
  final String? address;
  @JsonKey(name: 'address_ar')
  final String? addressAr;
  @JsonKey(name: 'emergency_contact_name')
  final String? emergencyContactName;
  @JsonKey(name: 'emergency_contact_phone')
  final String? emergencyContactPhone;
  final String? notes;
  @JsonKey(name: 'notes_ar')
  final String? notesAr;
  @JsonKey(name: 'profile_picture')
  final String? profilePicture;
  @JsonKey(name: 'profile_picture_mime_type')
  final String? profilePictureMimeType;
  @JsonKey(name: 'user_id')
  final String? userId;
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;
  @JsonKey(name: 'updated_at', defaultValue: '')
  final String updatedAt;

  Renter({
    required this.id,
    required this.name,
    this.phone,
    this.email,
    this.nationalId,
    this.address,
    this.addressAr,
    this.emergencyContactName,
    this.emergencyContactPhone,
    this.notes,
    this.notesAr,
    this.profilePicture,
    this.profilePictureMimeType,
    this.userId,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Renter.fromJson(Map<String, dynamic> json) => _$RenterFromJson(json);
  Map<String, dynamic> toJson() => _$RenterToJson(this);
}




