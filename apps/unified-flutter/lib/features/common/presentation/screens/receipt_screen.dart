import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/services/receipt_print_service.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/common/data/models/payment_receipt.dart';
import 'package:almalakya_mobile/features/common/presentation/widgets/receipt_print_widget.dart';

/// Full-screen receipt route.
///
/// Open with [Navigator.push] so the shell scaffold (top bar / bottom nav)
/// is completely hidden:
///
/// ```dart
/// Navigator.push(
///   context,
///   MaterialPageRoute(
///     fullscreenDialog: true,
///     builder: (_) => ReceiptScreen(
///       leaseId: unit.lease!.id,
///       unitDisplay: '${unit.buildingNameAr} - ${unit.unitNumber}',
///       buildingNameAr: unit.buildingNameAr,
///       renterName: unit.renter?.name,
///       isPaid: unit.paymentStatus == 'paid' ||
///               unit.paymentStatus == 'paid_advance',
///     ),
///   ),
/// );
/// ```
class ReceiptScreen extends ConsumerWidget {
  final String leaseId;

  /// Displayed as "buildingName - unitNumber" in the sheet bar title area.
  final String unitDisplay;
  final String? buildingNameAr;
  final String? renterName;

  /// Pass `true` when [paymentStatus] is `'paid'` or `'paid_advance'`.
  /// Controls paid-seal visibility on screen and in the printed PDF.
  final bool isPaid;

  const ReceiptScreen({
    super.key,
    required this.leaseId,
    required this.unitDisplay,
    this.buildingNameAr,
    this.renterName,
    this.isPaid = false,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final receiptsAsync = ref.watch(collectorReceiptsProvider(leaseId));
    final unitNumber =
        unitDisplay.contains(' - ') ? unitDisplay.split(' - ').last : unitDisplay;

    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Directionality(
          textDirection: TextDirection.rtl,
          child: Column(
            children: [
              ReceiptSheetBar(
                onClose: () => Navigator.pop(context),
                onPrint: receiptsAsync.valueOrNull?.isNotEmpty == true
                    ? () => _print(context, receiptsAsync.value!.first, unitNumber)
                    : null,
              ),
              Expanded(
                child: receiptsAsync.when(
                  data: (receipts) {
                    if (receipts.isEmpty) {
                      return const Center(child: Text('لا توجد إيصالات'));
                    }
                    final latest = receipts.first;
                    return RefreshIndicator(
                      onRefresh: () => ref.refresh(collectorReceiptsProvider(leaseId).future),
                      child: SingleChildScrollView(
                        physics: const AlwaysScrollableScrollPhysics(),
                        padding: const EdgeInsets.fromLTRB(16, 0, 16, 48),
                        child: _ReceiptBody(
                          receipt: latest,
                          buildingNameAr:
                              buildingNameAr ?? unitDisplay.split(' - ').firstOrNull ?? '',
                          unitNumber: unitNumber,
                          renterName: renterName,
                          isPaid: isPaid,
                          onClose: () => Navigator.pop(context),
                        ),
                      ),
                    );
                  },
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (e, _) => Center(
                    child: Text(
                      e is ApiException ? e.message : e.toString(),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _print(
    BuildContext context,
    PaymentReceipt receipt,
    String unitNumber,
  ) async {
    final rd = receipt.receiptData;
    final receiptMap = <String, dynamic>{
      'id': receipt.id,
      'payment_id': receipt.paymentId,
      'receipt_number': receipt.receiptNumber,
      'amount': receipt.amount,
      'collector_name': receipt.collectorName,
      'collector_name_ar': receipt.collectorNameAr,
      'issued_date': receipt.issuedDate,
      'receipt_data': rd == null
          ? null
          : {
              'lease_id': rd.leaseId,
              'amount': rd.amount,
              'rent_amount': rd.rentAmount,
              'services_fee': rd.servicesFee,
              'total_amount': rd.totalAmount,
              'payment_method': rd.paymentMethod,
              'payment_method_ar': rd.paymentMethodAr,
              'collector_id': rd.collectorId,
              'collector_name': rd.collectorName,
              'period_month': rd.periodMonth,
              'period_year': rd.periodYear,
              'payment_type': rd.paymentType,
              'prorata_days': rd.prorataDays,
              'notes': rd.notes,
              'is_promotional': rd.isPromotional,
              'promotional_amount': rd.promotionalAmount,
              'regular_amount': rd.regularAmount,
              'promotion_info': rd.promotionInfo,
            },
    };

    final fromApi = receipt.unit?['renter']?['name'] ?? '';
    final name = (renterName ?? fromApi.toString()).trim();
    final unitMap = <String, dynamic>{
      'unit_number': unitNumber,
      'building_name_ar': buildingNameAr,
      'renter': {'name': name.isNotEmpty ? name : ''},
    };

    try {
      await ReceiptPrintService.printReceiptFromMaps(
        receipt: receiptMap,
        unit: unitMap,
        amount: receipt.amount,
        paymentMethodAr: rd?.paymentMethodAr.isNotEmpty == true
            ? rd!.paymentMethodAr
            : _resolveMethodAr(rd?.paymentMethod ?? 'cash'),
        isPaid: isPaid,
      );
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('فشل الطباعة: $e')),
        );
      }
    }
  }

  static String _resolveMethodAr(String method) {
    switch (method) {
      case 'cash':
        return 'نقدي';
      case 'bank_transfer':
        return 'تحويل';
      case 'check':
        return 'شيك';
      default:
        return method;
    }
  }
}

// ── Private receipt body ─────────────────────────────────────────────────────

class _ReceiptBody extends StatelessWidget {
  final PaymentReceipt receipt;
  final String buildingNameAr;
  final String unitNumber;
  final String? renterName;
  final bool isPaid;
  final VoidCallback onClose;

  const _ReceiptBody({
    required this.receipt,
    required this.buildingNameAr,
    required this.unitNumber,
    this.renterName,
    required this.isPaid,
    required this.onClose,
  });

  @override
  Widget build(BuildContext context) {
    final rd = receipt.receiptData;
    final receiptMap = <String, dynamic>{
      'id': receipt.id,
      'payment_id': receipt.paymentId,
      'receipt_number': receipt.receiptNumber,
      'amount': receipt.amount,
      'collector_name': receipt.collectorName,
      'collector_name_ar': receipt.collectorNameAr,
      'issued_date': receipt.issuedDate,
      'receipt_data': rd == null
          ? null
          : {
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
            },
    };

    final fromApi = receipt.unit?['renter']?['name'] ?? '';
    final name = (renterName ?? fromApi.toString()).trim();
    final unitMap = <String, dynamic>{
      'unit_number': unitNumber,
      'building_name_ar': buildingNameAr,
      'renter': {'name': name.isNotEmpty ? name : ''},
    };

    return ReceiptPrintWidget(
      receipt: receiptMap,
      unit: unitMap,
      amount: receipt.amount,
      paymentMethod: rd?.paymentMethod ?? 'cash',
      paymentMethodAr: rd?.paymentMethodAr,
      isPaid: isPaid,
      onClose: onClose,
    );
  }
}
