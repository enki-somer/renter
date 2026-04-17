import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_dashboard.dart';
import 'package:almalakya_mobile/features/collector/data/models/record_collection_request.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/common/presentation/widgets/receipt_print_widget.dart';
import 'package:almalakya_mobile/core/constants/receipt_design_constants.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/core/design_system/components/design_snackbar.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';

class CollectionModalSheet extends ConsumerStatefulWidget {
  final UnitWithRenter unit;
  final int month;
  final int year;
  final VoidCallback onSuccess;
  final VoidCallback onClose;
  final double? initialAmount;

  const CollectionModalSheet({
    super.key,
    required this.unit,
    required this.month,
    required this.year,
    required this.onSuccess,
    required this.onClose,
    this.initialAmount,
  });

  @override
  ConsumerState<CollectionModalSheet> createState() =>
      _CollectionModalSheetState();
}

class _CollectionModalSheetState extends ConsumerState<CollectionModalSheet> {
  final _amountController = TextEditingController();
  static const _paymentMethod = 'cash';
  final _notesController = TextEditingController();
  bool _loading = false;
  String? _error;
  dynamic _recordResult;
  bool _showReceipt = false;

  @override
  void initState() {
    super.initState();
    final due = widget.initialAmount ??
        widget.unit.paymentDetails?.balance ??
        (widget.unit.lease != null
            ? (widget.unit.lease!.rentAmount +
                (widget.unit.lease!.servicesFee ?? 0))
            : 0.0);
    _amountController.text = due > 0 ? formatAmount(due) : '';
  }

  @override
  void dispose() {
    _amountController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final amount = parseAmount(_amountController.text);
    final leaseId = widget.unit.lease?.id;
    if (amount == null || amount <= 0 || leaseId == null || leaseId.isEmpty) {
      setState(() => _error = 'أدخل المبلغ وصحح البيانات');
      return;
    }
    setState(() => _error = null);
    final formattedAmount = formatAmount(amount);
    final unitNumber = widget.unit.unitNumber;
    final confirmed = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (dialogContext) => Dialog(
        shape: RoundedRectangleBorder(
          borderRadius: AppRadius.extraLargeRadius,
        ),
        elevation: AppElevation.level4,
        child: Directionality(
          textDirection: TextDirection.rtl,
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'تأكيد التحصيل',
                  style: Theme.of(dialogContext).textTheme.titleLarge,
                ),
                const SizedBox(height: AppSpacing.md),
                Text(
                  'الوحدة $unitNumber - $formattedAmount د.ع - نقدي',
                  style: Theme.of(dialogContext).textTheme.bodyLarge,
                ),
                const SizedBox(height: AppSpacing.xl),
                Row(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    GhostButton(
                      label: 'إلغاء',
                      onPressed: () => Navigator.of(dialogContext).pop(false),
                    ),
                    const SizedBox(width: AppSpacing.sm),
                    PrimaryButton(
                      label: 'تأكيد',
                      leading: const Icon(Icons.check_rounded),
                      onPressed: () => Navigator.of(dialogContext).pop(true),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
    if (confirmed != true || !mounted) return;
    await _submitAfterConfirm(leaseId: leaseId, amount: amount);
  }

  Future<void> _submitAfterConfirm({
    required String leaseId,
    required double amount,
  }) async {
    setState(() => _loading = true);
    try {
      final repo = ref.read(collectorRepositoryProvider);
      final result = await repo.recordCollection(RecordCollectionRequest(
        leaseId: leaseId,
        amount: amount,
        paymentMethod: _paymentMethod,
        periodMonth: widget.month,
        periodYear: widget.year,
        notes: _notesController.text.isEmpty ? null : _notesController.text,
      ));
      if (mounted) {
        setState(() {
          _loading = false;
          _recordResult = result;
          _showReceipt = false;
        });
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted) _showSuccessDialog();
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _loading = false);
        final String displayMessage;
        if (e is ApiException) {
          if (e.statusCode == 401) {
            displayMessage = 'انتهت الجلسة أو لم يتم تسجيل الدخول. يرجى تسجيل الدخول مرة أخرى.';
          } else {
            final data = e.data;
            if (data is Map) {
              if (data['message_ar'] != null) {
                displayMessage = data['message_ar'].toString();
              } else if (data['message'] != null) {
                displayMessage = data['message'].toString();
              } else {
                displayMessage = e.message;
              }
            } else {
              displayMessage = e.message;
            }
          }
        } else {
          displayMessage = 'فشل التحصيل. حاول مرة أخرى.';
        }
        _error = displayMessage;
        DesignSnackbar.show(context, displayMessage, isError: true);
      }
    }
  }

  void _showSuccessDialog() {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final successColor = isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
    final amount = _recordResult?.receipt?.amount;
    final subtitle = amount != null
        ? 'الوحدة ${widget.unit.unitNumber} - ${formatAmount(amount)} د.ع'
        : 'الوحدة ${widget.unit.unitNumber}';

    showDialog<String>(
      context: context,
      barrierDismissible: false,
      builder: (dialogContext) => Dialog(
        shape: RoundedRectangleBorder(
          borderRadius: AppRadius.extraLargeRadius,
        ),
        elevation: AppElevation.level4,
        child: Directionality(
          textDirection: TextDirection.rtl,
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.xl),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Container(
                  padding: const EdgeInsets.all(AppSpacing.lg),
                  decoration: BoxDecoration(
                    color: successColor.withOpacity(0.12),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(
                    Icons.check_circle_rounded,
                    size: 64,
                    color: successColor,
                  ),
                )
                    .animate()
                    .scale(
                      begin: const Offset(0.8, 0.8),
                      end: const Offset(1, 1),
                      duration: AppMotion.normal,
                      curve: AppMotion.curve,
                    )
                    .fadeIn(duration: AppMotion.normal, curve: AppMotion.curve),
                const SizedBox(height: AppSpacing.lg),
                Text(
                  'تم التحصيل بنجاح',
                  style: theme.textTheme.titleLarge,
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: AppSpacing.sm),
                Text(
                  subtitle,
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: theme.textTheme.bodySmall?.color ?? DesignColors.lightTextSecondary,
                  ),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: AppSpacing.xl),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    GhostButton(
                      label: 'تم',
                      onPressed: () => Navigator.of(dialogContext).pop('done'),
                    ),
                    const SizedBox(width: AppSpacing.md),
                    PrimaryButton(
                      label: 'عرض الإيصال',
                      leading: const Icon(Icons.receipt_long_rounded),
                      onPressed: () => Navigator.of(dialogContext).pop('receipt'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    ).then((value) {
      if (!mounted) return;
      if (value == 'receipt') setState(() => _showReceipt = true);
      else if (value == 'done') widget.onSuccess();
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final dangerColor = isDark ? DesignColors.darkDanger : DesignColors.lightDanger;

    if (_recordResult != null && _showReceipt) {
      final receipt = _recordResult.receipt;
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
      final unitMap = <String, dynamic>{
        'unit_number': widget.unit.unitNumber,
        'building_name_ar': widget.unit.buildingNameAr,
        'lease': widget.unit.lease?.toJson(),
        'renter': {'name': widget.unit.renter?.name ?? ''},
      };
      return DraggableScrollableSheet(
        initialChildSize: 0.9,
        expand: false,
        builder: (context, scrollController) => Directionality(
          textDirection: TextDirection.rtl,
          child: Column(
            children: [
              ReceiptSheetBar(
                onClose: () {
                  widget.onSuccess();
                },
                onPrint: () {},
              ),
              Expanded(
                child: SingleChildScrollView(
                  controller: scrollController,
                  padding: const EdgeInsets.fromLTRB(
                    ReceiptDesignConstants.spacing4,
                    ReceiptDesignConstants.spacing4,
                    ReceiptDesignConstants.spacing4,
                    ReceiptDesignConstants.spacing4 + 40,
                  ),
                  child: ReceiptPrintWidget(
                    receipt: receiptMap,
                    unit: unitMap,
                    amount: receipt.amount,
                    paymentMethod: receipt.receiptData?.paymentMethod ?? _paymentMethod,
                    paymentMethodAr: receipt.receiptData?.paymentMethodAr,
                    onClose: () {
                      widget.onSuccess();
                    },
                  ),
                ),
              ),
            ],
        ),
      ),
    );
    }

    if (_recordResult != null && !_showReceipt) {
      return DraggableScrollableSheet(
        initialChildSize: 0.15,
        minChildSize: 0.1,
        expand: false,
        builder: (context, scrollController) => const SizedBox.shrink(),
      );
    }

    final due = widget.initialAmount ??
        widget.unit.paymentDetails?.balance ??
        (widget.unit.lease != null
            ? (widget.unit.lease!.rentAmount + (widget.unit.lease!.servicesFee ?? 0))
            : 0.0);
    final renterName = widget.unit.renter?.name ?? '-';

    return DraggableScrollableSheet(
      initialChildSize: 0.92,
      expand: false,
      builder: (context, scrollController) => Directionality(
        textDirection: TextDirection.rtl,
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.lg),
          child: ListView(
            controller: scrollController,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'تحصيل - ${widget.unit.unitNumber}',
                    style: theme.textTheme.titleLarge,
                  ),
                  IconButton(
                    onPressed: widget.onClose,
                    icon: const Icon(Icons.close),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.md),
              Container(
                padding: const EdgeInsets.all(AppSpacing.md),
                decoration: BoxDecoration(
                  color: dangerColor.withOpacity(0.06),
                  borderRadius: AppRadius.largeRadius,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      renterName,
                      style: theme.textTheme.titleMedium,
                    ),
                    const SizedBox(height: AppSpacing.xs),
                    Text(
                      'طابق ${widget.unit.floorNumber ?? '-'} - ${widget.unit.unitNumber}',
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    Text(
                      '${formatAmount(due)} د.ع',
                      style: AppTypography.numericDisplay(color: dangerColor),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: AppSpacing.lg),
              Text(
                'طريقة الدفع',
                style: theme.textTheme.titleSmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
              const SizedBox(height: AppSpacing.sm),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
                decoration: BoxDecoration(
                  gradient: AppGradients.primaryGradient,
                  borderRadius: AppRadius.pillRadius,
                  boxShadow: AppElevation.coloredShadow(
                    isDark ? DesignColors.darkAccent : DesignColors.lightAccent,
                    level: 1,
                  ),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.payments_outlined, color: DesignColors.lightOnAccent, size: 20),
                    const SizedBox(width: AppSpacing.sm),
                    Text(
                      'نقدي',
                      style: AppTypography.button(color: DesignColors.lightOnAccent),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: AppSpacing.lg),
              TextField(
                controller: _amountController,
                keyboardType: const TextInputType.numberWithOptions(decimal: false),
                inputFormatters: [ThousandsSeparatorInputFormatter()],
                decoration: InputDecoration(
                  labelText: 'المبلغ',
                  prefixText: 'IQD ',
                  prefixStyle: AppTypography.caption(color: theme.colorScheme.onSurfaceVariant),
                  border: OutlineInputBorder(
                    borderRadius: AppRadius.mediumRadius,
                  ),
                ),
              ),
              const SizedBox(height: AppSpacing.md),
              TextField(
                controller: _notesController,
                maxLines: 2,
                decoration: InputDecoration(
                  labelText: 'ملاحظات (اختياري)',
                  border: OutlineInputBorder(
                    borderRadius: AppRadius.mediumRadius,
                  ),
                ),
              ),
              if (_error != null) ...[
                const SizedBox(height: AppSpacing.sm),
                Text(
                  _error!,
                  style: AppTypography.inputError(color: dangerColor),
                ),
              ],
              const SizedBox(height: AppSpacing.lg),
              Container(
                decoration: BoxDecoration(
                  borderRadius: AppRadius.mediumRadius,
                  boxShadow: AppElevation.coloredShadow(
                    isDark ? DesignColors.darkAccent : DesignColors.lightAccent,
                    level: 2,
                  ),
                ),
                child: PrimaryButton(
                  label: 'تأكيد التحصيل',
                  leading: const Icon(Icons.check_circle_outline_rounded),
                  size: PrimaryButtonSize.large,
                  isLoading: _loading,
                  onPressed: _loading ? null : _submit,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
