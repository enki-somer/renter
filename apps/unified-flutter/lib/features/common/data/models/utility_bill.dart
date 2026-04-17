import 'package:json_annotation/json_annotation.dart';

part 'utility_bill.g.dart';

// Custom converter for amount that handles both string and number
class _AmountConverter implements JsonConverter<double, dynamic> {
  const _AmountConverter();

  @override
  double fromJson(dynamic json) {
    if (json == null) return 0.0;
    if (json is num) return json.toDouble();
    if (json is String) {
      return double.tryParse(json) ?? 0.0;
    }
    return 0.0;
  }

  @override
  dynamic toJson(double object) => object;
}

@JsonSerializable()
class UtilityBill {
  @JsonKey(defaultValue: '')
  final String id;
  @JsonKey(name: 'recipient_id', defaultValue: '')
  final String recipientId;
  @JsonKey(name: 'bill_type', defaultValue: 'electric')
  final String billType; // 'electric' | 'water' | 'combined'
  @JsonKey(name: 'amount', defaultValue: 0.0)
  @_AmountConverter()
  final double amount;
  @JsonKey(name: 'note')
  final String? note;
  @JsonKey(name: 'note_ar')
  final String? noteAr;
  @JsonKey(name: 'bill_image_url')
  final String? imageUrl;
  @JsonKey(defaultValue: 'pending')
  final String status; // 'pending' | 'acknowledged' | 'paid'
  @JsonKey(name: 'tenant_response')
  final String? response;
  @JsonKey(name: 'tenant_response_ar')
  final String? responseAr;
  @JsonKey(name: 'acknowledged_at')
  final String? acknowledgedAt;
  @JsonKey(name: 'created_at', defaultValue: '')
  final String createdAt;
  @JsonKey(name: 'updated_at', defaultValue: '')
  final String updatedAt;

  UtilityBill({
    required this.id,
    required this.recipientId,
    required this.billType,
    required this.amount,
    this.note,
    this.noteAr,
    this.imageUrl,
    required this.status,
    this.response,
    this.responseAr,
    this.acknowledgedAt,
    required this.createdAt,
    required this.updatedAt,
  });

  factory UtilityBill.fromJson(Map<String, dynamic> json) => _$UtilityBillFromJson(json);
  Map<String, dynamic> toJson() => _$UtilityBillToJson(this);
}




