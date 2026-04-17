import 'package:almalakya_mobile/features/tenant/data/models/complaint.dart';

/// Owner list row: full [Complaint] for detail parity plus joined display fields.
class OwnerComplaintItem {
  final Complaint complaint;
  final String? buildingName;
  final String? unitNumber;
  final String? unitDisplayName;
  final String? tenantName;

  OwnerComplaintItem({
    required this.complaint,
    this.buildingName,
    this.unitNumber,
    this.unitDisplayName,
    this.tenantName,
  });

  String get unitLabel {
    final d = unitDisplayName?.trim();
    if (d != null && d.isNotEmpty) return d;
    final u = unitNumber?.trim();
    if (u != null && u.isNotEmpty) return u;
    return '—';
  }

  factory OwnerComplaintItem.fromJson(Map<String, dynamic> json) {
    final m = Map<String, dynamic>.from(json);
    m['description'] = (m['description'] as String?) ?? '';
    final complaintDate = m['complaint_date'];
    if (complaintDate == null ||
        (complaintDate is String && complaintDate.trim().isEmpty)) {
      m['complaint_date'] = m['created_at']?.toString() ?? '';
    }
    m['created_at'] = m['created_at']?.toString() ?? '';
    m['updated_at'] = m['updated_at']?.toString() ?? '';
    m['tenant_id'] = (m['tenant_id'] as String?) ?? '';
    m['complaint_type'] = (m['complaint_type'] as String?) ?? 'other';

    final followUps = m['follow_ups'];
    if (followUps is List) {
      m['follow_ups'] = followUps.map((e) {
        if (e is! Map) return e;
        final fu = Map<String, dynamic>.from(e);
        final ca = fu['created_at'];
        fu['created_at'] = ca is DateTime ? ca.toIso8601String() : ca?.toString();
        return fu;
      }).toList();
    }

    final complaint = Complaint.fromJson(m);
    return OwnerComplaintItem(
      complaint: complaint,
      buildingName: m['building_name'] as String?,
      unitNumber: m['unit_number'] as String?,
      unitDisplayName: m['unit_display_name'] as String?,
      tenantName: m['tenant_name'] as String?,
    );
  }
}
