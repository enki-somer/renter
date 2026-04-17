import 'package:json_annotation/json_annotation.dart';

part 'collector_complaint.g.dart';

/// Reopen follow-up: tenant notes, admin notes, previous_response_ar (rejected resolve), images.
class ComplaintFollowUp {
  final String? notesAr;
  final String? adminNotesAr;
  final String? previousResponseAr;
  final String? createdAt;
  final List<String> imageUrls;

  const ComplaintFollowUp({
    this.notesAr,
    this.adminNotesAr,
    this.previousResponseAr,
    this.createdAt,
    this.imageUrls = const [],
  });

  factory ComplaintFollowUp.fromJson(Map<String, dynamic> json) {
    final imageUrlsRaw = json['image_urls'];
    final List<String> urls = imageUrlsRaw is List
        ? imageUrlsRaw
            .map((e) => e is String ? e : (e is Map ? e['image_url'] as String? : null))
            .whereType<String>()
            .toList()
        : [];
    return ComplaintFollowUp(
      notesAr: json['notes_ar'] as String?,
      adminNotesAr: json['admin_notes_ar'] as String?,
      previousResponseAr: json['previous_response_ar'] as String?,
      createdAt: json['created_at']?.toString(),
      imageUrls: urls,
    );
  }
}

@JsonSerializable()
class CollectorComplaint {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(name: 'tenant_name', defaultValue: '')
  final String tenantName;
  @JsonKey(name: 'building_name', defaultValue: '')
  final String buildingName;
  @JsonKey(name: 'unit_number', defaultValue: '')
  final String unitNumber;
  @JsonKey(name: 'description_ar', defaultValue: '')
  final String descriptionAr;
  @JsonKey(name: 'image_url')
  final String? imageUrl;
  @JsonKey(name: 'image_urls')
  final List<String>? imageUrls;
  @JsonKey(name: 'response_ar')
  final String? responseAr;
  @JsonKey(defaultValue: 'pending')
  final String status;
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;
  @JsonKey(name: 'updated_at')
  final String? updatedAt;
  @JsonKey(name: 'tenant_approved_at')
  final String? tenantApprovedAt;
  @JsonKey(name: 'reopened_count', defaultValue: 0)
  final int reopenedCount;
  @JsonKey(includeFromJson: false, includeToJson: false)
  final List<ComplaintFollowUp>? followUps;

  CollectorComplaint({
    required this.id,
    required this.tenantName,
    required this.buildingName,
    required this.unitNumber,
    required this.descriptionAr,
    this.imageUrl,
    this.imageUrls,
    this.responseAr,
    required this.status,
    required this.createdAt,
    this.updatedAt,
    this.tenantApprovedAt,
    this.reopenedCount = 0,
    this.followUps,
  });

  List<String> get effectiveImageUrls =>
      (imageUrls != null && imageUrls!.isNotEmpty)
          ? imageUrls!
          : (imageUrl != null && imageUrl!.isNotEmpty ? [imageUrl!] : []);

  factory CollectorComplaint.fromJson(Map<String, dynamic> json) {
    final safeJson = Map<String, dynamic>.from(json);
    safeJson.remove('image_urls');
    safeJson.remove('complaint_images');
    safeJson.remove('follow_ups');
    final parsed = _$CollectorComplaintFromJson(safeJson);
    final mergedUrls = _parseImageUrls(json, parsed.imageUrl);
    final followUps = _parseFollowUps(json);
    return CollectorComplaint(
      id: parsed.id,
      tenantName: parsed.tenantName,
      buildingName: parsed.buildingName,
      unitNumber: parsed.unitNumber,
      descriptionAr: parsed.descriptionAr,
      imageUrl: parsed.imageUrl,
      imageUrls: mergedUrls,
      responseAr: parsed.responseAr,
      status: parsed.status,
      createdAt: parsed.createdAt,
      updatedAt: parsed.updatedAt,
      tenantApprovedAt: parsed.tenantApprovedAt,
      reopenedCount: parsed.reopenedCount,
      followUps: followUps,
    );
  }

  static List<ComplaintFollowUp>? _parseFollowUps(Map<String, dynamic> json) {
    final raw = json['follow_ups'];
    if (raw is! List || raw.isEmpty) return null;
    final list = <ComplaintFollowUp>[];
    for (final e in raw) {
      if (e is Map<String, dynamic>) {
        list.add(ComplaintFollowUp.fromJson(e));
      }
    }
    return list.isEmpty ? null : list;
  }

  /// Parse image_urls from API - handles List<String>, List<Map>, complaint_images, JSON string
  static List<String>? _parseImageUrls(Map<String, dynamic> json, String? primaryImageUrl) {
    final list = <String>[];

    // 1. image_urls as List
    final urls = json['image_urls'];
    if (urls is List && urls.isNotEmpty) {
      for (final e in urls) {
        if (e is String && e.isNotEmpty) {
          list.add(e);
        } else if (e is Map && e['image_url'] != null) {
          list.add(e['image_url'] as String);
        }
      }
    }

    // 2. complaint_images as List of {image_url}
    if (list.isEmpty) {
      final complaintImages = json['complaint_images'];
      if (complaintImages is List && complaintImages.isNotEmpty) {
        for (final e in complaintImages) {
          if (e is Map && e['image_url'] != null) {
            list.add(e['image_url'] as String);
          }
        }
      }
    }

    if (list.isNotEmpty) return list;
    if (primaryImageUrl != null && primaryImageUrl.isNotEmpty) return [primaryImageUrl];
    return null;
  }
  Map<String, dynamic> toJson() => _$CollectorComplaintToJson(this);
}
