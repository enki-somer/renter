import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/common/data/models/payment_receipt.dart';
import 'package:almalakya_mobile/features/common/presentation/widgets/receipt_print_widget.dart';

class ReceiptsModalSheet extends ConsumerWidget {
  final String leaseId;
  final String unitDisplay;
  final String? buildingNameAr;
  final String? renterName;
  final VoidCallback onClose;

  const ReceiptsModalSheet({
    super.key,
    required this.leaseId,
    required this.unitDisplay,
    this.buildingNameAr,
    this.renterName,
    required this.onClose,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final receiptsAsync = ref.watch(collectorReceiptsProvider(leaseId));
    final unitNumber = unitDisplay.contains(' - ') ? unitDisplay.split(' - ').last : unitDisplay;

    return DraggableScrollableSheet(
      initialChildSize: 1.0,
      minChildSize: 0.5,
      maxChildSize: 1.0,
      expand: true,
      builder: (context, scrollController) => SafeArea(
        child: Directionality(
          textDirection: TextDirection.rtl,
          child: Column(
            children: [
              ReceiptSheetBar(
                onClose: onClose,
                onPrint: () {},
              ),
              Expanded(
              child: receiptsAsync.when(
                data: (receipts) {
                  if (receipts.isEmpty) {
                    return const Center(child: Text('لا توجد إيصالات'));
                  }
                  final latest = receipts.first;
                  return SingleChildScrollView(
                    controller: scrollController,
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 48),
                    child: _ReceiptView(
                      receipt: latest,
                      buildingNameAr: buildingNameAr ?? unitDisplay.split(' - ').firstOrNull ?? '',
                      unitNumber: unitNumber,
                      renterName: renterName,
                      onClose: onClose,
                    ),
                  );
                },
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (e, _) => Center(child: Text(e is ApiException ? e.message : e.toString())),
              ),
            ),
          ],
        ),
        ),
      ),
    );
  }
}

class _ReceiptView extends StatelessWidget {
  final PaymentReceipt receipt;
  final String buildingNameAr;
  final String unitNumber;
  final String? renterName;
  final VoidCallback onClose;

  const _ReceiptView({
    required this.receipt,
    required this.buildingNameAr,
    required this.unitNumber,
    this.renterName,
    required this.onClose,
  });

  @override
  Widget build(BuildContext context) {
    final rd = receipt.receiptData;
    final receiptDataMap = rd != null
        ? <String, dynamic>{
            'lease_id': rd.leaseId,
            'amount': rd.amount,
            'rent_amount': rd.rentAmount,
            'rent_amount_for_period': rd.rentAmountForPeriod,
            'services_fee': rd.servicesFee,
            'total_amount': rd.totalAmount,
            'total_due_for_period': rd.totalDueForPeriod,
            'payment_method': rd.paymentMethod,
            'payment_method_ar': rd.paymentMethodAr,
            'collector_id': rd.collectorId,
            'collector_name': rd.collectorName,
            'period_month': rd.periodMonth,
            'period_year': rd.periodYear,
            'payment_type': rd.paymentType,
            'payment_type_ar': rd.paymentTypeAr,
            'prorata_days': rd.prorataDays,
            'notes': rd.notes,
            'is_promotional': rd.isPromotional,
            'promotional_amount': rd.promotionalAmount,
            'regular_amount': rd.regularAmount,
            'promotion_info': rd.promotionInfo,
          }
        : null;
    final receiptMap = <String, dynamic>{
      'id': receipt.id,
      'payment_id': receipt.paymentId,
      'receipt_number': receipt.receiptNumber,
      'amount': receipt.amount,
      'collector_name': receipt.collectorName,
      'collector_name_ar': receipt.collectorNameAr,
      'receipt_data': receiptDataMap,
      'issued_date': receipt.issuedDate,
    };
    final fromApi = receipt.unit?['renter']?['name'] ?? '';
    final name = (renterName ?? fromApi).toString().trim();
    final unitMap = <String, dynamic>{
      'unit_number': unitNumber,
      'building_name_ar': buildingNameAr,
      'renter': {'name': name.isNotEmpty ? name : ''},
    };
    return ReceiptPrintWidget(
      receipt: receiptMap,
      unit: unitMap,
      amount: receipt.amount,
      paymentMethod: receipt.receiptData?.paymentMethod ?? 'cash',
      paymentMethodAr: receipt.receiptData?.paymentMethodAr,
      onClose: onClose,
    );
  }
}
