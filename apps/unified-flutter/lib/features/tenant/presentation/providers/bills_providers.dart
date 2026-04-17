import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/features/tenant/data/repositories/bills_repository.dart';
import 'package:almalakya_mobile/features/tenant/data/models/utility_bill.dart';

// Repository provider
final billsRepositoryProvider = Provider<BillsRepository>((ref) {
  return BillsRepository();
});

// Bills provider
final billsProvider = FutureProvider<List<UtilityBill>>((ref) async {
  final repository = ref.read(billsRepositoryProvider);
  return repository.getBills();
});

// Acknowledge bill provider
final acknowledgeBillProvider = FutureProvider.family<UtilityBill, AcknowledgeBillParams>((ref, params) async {
  final repository = ref.read(billsRepositoryProvider);
  return repository.acknowledgeBill(
    billId: params.billId,
    recipientId: params.recipientId,
    response: params.response,
    responseAr: params.responseAr,
  );
});

class AcknowledgeBillParams {
  final String billId;
  final String recipientId;
  final String? response;
  final String? responseAr;

  AcknowledgeBillParams({
    required this.billId,
    required this.recipientId,
    this.response,
    this.responseAr,
  });
}
