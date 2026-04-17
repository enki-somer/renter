import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/core/config/app_config.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/features/tenant/data/models/utility_bill.dart';

class BillsRemoteDataSource {
  final ApiClient _apiClient = ApiClient();

  // Get tenant bills
  Future<List<UtilityBill>> getBills() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.tenantBills);
      final data = response.data;

      if (data is Map && data[AppConfig.dataKey] != null) {
        final List<dynamic> items = data[AppConfig.dataKey] as List<dynamic>;
        return items.map((json) {
          final billJson = json as Map<String, dynamic>;
          
          // Extract recipient_id from recipients array (first recipient for this tenant)
          String recipientId = '';
          if (billJson['recipients'] != null && billJson['recipients'] is List) {
            final recipients = billJson['recipients'] as List;
            if (recipients.isNotEmpty && recipients[0] is Map) {
              recipientId = recipients[0]['id']?.toString() ?? '';
            }
          }
          
          // Add recipient_id to the bill JSON for parsing
          final billWithRecipientId = Map<String, dynamic>.from(billJson);
          billWithRecipientId['recipient_id'] = recipientId;
          
          return UtilityBill.fromJson(billWithRecipientId);
        }).toList();
      }
      return [];
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }

  // Acknowledge bill
  Future<UtilityBill> acknowledgeBill({
    required String billId,
    required String recipientId,
    String? response,
    String? responseAr,
  }) async {
    try {
      final responseData = await _apiClient.patch(
        ApiEndpoints.acknowledgeBill(billId),
        data: {
          'recipient_id': recipientId,
          if (response != null) 'response': response,
          if (responseAr != null) 'response_ar': responseAr,
        },
      );

      final data = responseData.data;
      if (data is Map && data[AppConfig.dataKey] != null) {
        return UtilityBill.fromJson(
            data[AppConfig.dataKey] as Map<String, dynamic>);
      }
      throw ApiException('Invalid response format');
    } catch (e) {
      if (e is ApiException) {
        rethrow;
      }
      throw ApiException.fromDioError(e);
    }
  }
}
