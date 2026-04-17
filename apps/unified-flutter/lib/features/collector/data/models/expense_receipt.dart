import 'package:almalakya_mobile/core/utils/json_number_parser.dart';
import 'package:json_annotation/json_annotation.dart';

part 'expense_receipt.g.dart';

@JsonSerializable()
class ExpenseReceipt {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(name: 'collector_id', defaultValue: '')
  final String collectorId;
  @JsonKey(name: 'building_id', defaultValue: '')
  final String buildingId;
  @JsonKey(fromJson: fromJsonDouble)
  final double amount;
  @JsonKey(defaultValue: '')
  final String description;
  @JsonKey(name: 'description_ar')
  final String? descriptionAr;
  @JsonKey(name: 'receipt_file_url')
  final String? receiptFileUrl;
  @JsonKey(defaultValue: 'pending')
  final String status; // 'pending' | 'approved' | 'rejected'
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;
  @JsonKey(name: 'reviewed_at')
  final String? reviewedAt;
  @JsonKey(name: 'review_notes')
  final String? reviewNotes;

  ExpenseReceipt({
    required this.id,
    required this.collectorId,
    required this.buildingId,
    required this.amount,
    required this.description,
    this.descriptionAr,
    this.receiptFileUrl,
    required this.status,
    required this.createdAt,
    this.reviewedAt,
    this.reviewNotes,
  });

  factory ExpenseReceipt.fromJson(Map<String, dynamic> json) =>
      _$ExpenseReceiptFromJson(json);
  Map<String, dynamic> toJson() => _$ExpenseReceiptToJson(this);
}
