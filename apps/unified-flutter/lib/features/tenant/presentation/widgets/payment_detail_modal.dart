import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'dart:ui' as ui show TextDirection;
import 'dart:io';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';
import 'package:almalakya_mobile/core/constants/receipt_design_constants.dart';
import 'package:almalakya_mobile/core/services/receipt_print_service.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/receipt_print_widget.dart';

class PaymentDetailModal extends ConsumerStatefulWidget {
  final String paymentId;
  final String? receiptId;
  final String? paymentStatus;
  final double? amount;
  final String? dueDate;
  final Map<String, dynamic>? receiptData;
  final VoidCallback onClose;

  const PaymentDetailModal({
    super.key,
    required this.paymentId,
    this.receiptId,
    this.paymentStatus,
    this.amount,
    this.dueDate,
    this.receiptData,
    required this.onClose,
  });

  @override
  ConsumerState<PaymentDetailModal> createState() => _PaymentDetailModalState();
}

class _PaymentDetailModalState extends ConsumerState<PaymentDetailModal> {
  final GlobalKey _printKey = GlobalKey();

  Future<void> _handlePrint() async {
    try {
      HapticUtils.buttonPress();
      await ReceiptPrintService.printReceipt(_printKey);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('خطأ في طباعة الإيصال: ${e.toString()}'),
          ),
        );
      }
    }
  }

  Future<void> _handleSaveAsPDF() async {
    try {
      HapticUtils.buttonPress();
      final filePath = await ReceiptPrintService.saveReceiptAsPDF(
        _printKey,
        receiptId: widget.receiptId,
      );
      
      if (mounted) {
        final isIOS = Platform.isIOS;
        if (isIOS) {
          // iOS native alert dialog
          showCupertinoDialog(
            context: context,
            builder: (context) => CupertinoAlertDialog(
              title: const Text('تم الحفظ'),
              content: const Text('تم حفظ الإيصال كـ PDF بنجاح'),
              actions: [
                CupertinoDialogAction(
                  isDefaultAction: true,
                  onPressed: () => Navigator.of(context).pop(),
                  child: const Text('حسناً'),
                ),
              ],
            ),
          );
        } else {
          // Android snackbar
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: const Text('تم حفظ الإيصال كـ PDF بنجاح'),
              action: SnackBarAction(
                label: 'فتح',
                onPressed: () {
                  // Could launch file viewer if needed
                },
              ),
            ),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        final isIOS = Platform.isIOS;
        if (isIOS) {
          // iOS native error dialog
          showCupertinoDialog(
            context: context,
            builder: (context) => CupertinoAlertDialog(
              title: const Text('خطأ'),
              content: Text('فشل حفظ الإيصال: ${e.toString()}'),
              actions: [
                CupertinoDialogAction(
                  isDefaultAction: true,
                  onPressed: () => Navigator.of(context).pop(),
                  child: const Text('حسناً'),
                ),
              ],
            ),
          );
        } else {
          // Android snackbar
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('خطأ في حفظ الإيصال: ${e.toString()}'),
              backgroundColor: Colors.red,
            ),
          );
        }
      }
    }
  }

  bool _isPendingPayment() {
    final status = widget.paymentStatus;
    return status == 'pending' || status == 'overdue' || status == 'partial_overdue';
  }

  String _formatAmount(double amount) {
    return amount.toStringAsFixed(0).replaceAllMapped(
          RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
          (Match m) => '${m[1]},',
        );
  }

  String _formatDate(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '';
    try {
      final date = DateTime.parse(dateStr);
      final day = date.day;
      final month = DateFormatter.arabicMonths[date.month - 1];
      final year = date.year;
      return '$day $month $year';
    } catch (e) {
      return dateStr;
    }
  }

  Map<String, dynamic> _getStatusConfig() {
    switch (widget.paymentStatus) {
      case 'overdue':
        return {
          'label': 'متأخر',
          'bgColor': AppColors.errorLight,
          'textColor': AppColors.error,
          'iconColor': AppColors.error,
          'icon': Icons.warning_rounded,
        };
      case 'partial_overdue':
        return {
          'label': 'جزئي متأخر',
          'bgColor': AppColors.warningLight,
          'textColor': AppColors.warning,
          'iconColor': AppColors.warning,
          'icon': Icons.schedule_rounded,
        };
      default:
        return {
          'label': 'معلق',
          'bgColor': AppColors.infoLight,
          'textColor': AppColors.info,
          'iconColor': AppColors.info,
          'icon': Icons.pending_rounded,
        };
    }
  }

  Widget _buildPendingPaymentState() {
    final theme = Theme.of(context);
    final isIOS = Platform.isIOS;
    final statusConfig = _getStatusConfig();
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );

    return SingleChildScrollView(
      padding: EdgeInsets.only(
        top: AppSpacing.lg,
        left: AppSpacing.md,
        right: AppSpacing.md,
        bottom: safeArea.bottom + AppSpacing.lg,
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          AppSpacing.vXxl,
          // Animated Icon
          TweenAnimationBuilder<double>(
            tween: Tween(begin: 0.0, end: 1.0),
            duration: AppAnimations.slow,
            curve: AppAnimations.spring,
            builder: (context, value, child) {
              // Clamp value to prevent spring curve overshoot from exceeding opacity bounds
              final clampedValue = value.clamp(0.0, 1.0);
              return Transform.scale(
                scale: 0.8 + (clampedValue * 0.2),
                child: Opacity(
                  opacity: clampedValue,
                  child: child,
                ),
              );
            },
            child: Container(
              width: 120,
              height: 120,
              decoration: BoxDecoration(
                gradient: AppColors.cardGradient(
                  statusConfig['iconColor'] as Color,
                  opacity: 0.15,
                ),
                shape: BoxShape.circle,
                boxShadow: AppShadows.medium(context),
              ),
              child: Icon(
                statusConfig['icon'] as IconData,
                size: 60,
                color: statusConfig['iconColor'] as Color,
              ),
            ),
          ),
          AppSpacing.vLg,
          // Status badge
          Container(
            padding: EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.sm,
            ),
            decoration: BoxDecoration(
              gradient: AppColors.cardGradient(
                statusConfig['iconColor'] as Color,
                opacity: 0.15,
              ),
              borderRadius: AppRadius.badgeRadius(),
            ),
            child: Text(
              statusConfig['label'] as String,
              style: AppTypography.bodyStyle(
                color: statusConfig['textColor'] as Color,
                weight: AppTypography.bold,
              ),
            ),
          ),
          AppSpacing.vLg,
          // Title
          Text(
            'الدفعة لم يتم تحصيلها بعد',
            style: AppTypography.title2Style(
              color: AppColors.text(context),
              weight: AppTypography.bold,
            ),
            textAlign: TextAlign.center,
          ),
          AppSpacing.vMd,
          // Description
          Padding(
            padding: EdgeInsets.symmetric(horizontal: AppSpacing.lg),
            child: Text(
              'سيتم إنشاء إيصال الدفع تلقائياً بعد إتمام عملية التحصيل من قبل المحصل',
              style: AppTypography.bodyStyle(
                color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
              ),
              textAlign: TextAlign.center,
            ),
          ),
          AppSpacing.vXxl,
          // Payment details card
          Container(
            margin: EdgeInsets.symmetric(horizontal: AppSpacing.md),
            padding: AppSpacing.cardPadding(isIOS),
            decoration: BoxDecoration(
              color: AppColors.surface(context),
              borderRadius: AppRadius.cardRadius(isIOS),
              border: isIOS
                  ? Border.all(
                      color: theme.dividerColor.withOpacity(0.1),
                      width: 1,
                    )
                  : null,
              boxShadow: AppShadows.small(context),
            ),
            child: Column(
              children: [
                if (widget.amount != null) ...[
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'المبلغ المستحق',
                        style: AppTypography.bodyStyle(
                          color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                        ),
                      ),
                      Text(
                        '${_formatAmount(widget.amount!)} د.ع',
                        style: AppTypography.title3Style(
                          color: AppColors.text(context),
                          weight: AppTypography.bold,
                        ),
                      ),
                    ],
                  ),
                  AppSpacing.vMd,
                ],
                if (widget.dueDate != null && widget.dueDate!.isNotEmpty) ...[
                  Divider(
                    height: 1,
                    color: theme.dividerColor.withOpacity(0.1),
                  ),
                  AppSpacing.vMd,
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'تاريخ الاستحقاق',
                        style: AppTypography.bodyStyle(
                          color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                        ),
                      ),
                      Text(
                        _formatDate(widget.dueDate),
                        style: AppTypography.bodyStyle(
                          color: AppColors.text(context),
                          weight: AppTypography.semiBold,
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
          AppSpacing.vXxl,
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isIOS = Platform.isIOS;
    final isPending = _isPendingPayment();
    
    final receiptAsync = isPending
        ? null
        : ref.watch(
            paymentReceiptProvider(
              PaymentReceiptParams(
                paymentId: widget.paymentId,
                receiptId: widget.receiptId,
              ),
            ),
          );
    
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Container(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.of(context).size.height * 0.9,
        ),
        decoration: BoxDecoration(
          color: AppColors.surface(context),
          borderRadius: AppRadius.sheetRadius(),
          boxShadow: AppShadows.large(context),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Handle bar - positioned at top with proper spacing
            Padding(
              padding: EdgeInsets.only(top: AppSpacing.md),
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.2),
                  borderRadius: AppRadius.xsAll,
                ),
              ),
            ),
            
            // Header - fixed height, no safeArea.top to prevent crash
            Container(
              padding: EdgeInsets.symmetric(
                horizontal: AppSpacing.md,
                vertical: AppSpacing.md,
              ),
              decoration: BoxDecoration(
                border: Border(
                  bottom: BorderSide(
                    color: theme.dividerColor.withOpacity(0.1),
                    width: 1,
                  ),
                ),
              ),
              child: Row(
                children: [
                  // Title - Expanded to take available space
                  Expanded(
                    child: Text(
                      isPending ? 'تفاصيل الدفعة' : 'إيصال التحصيل',
                      style: AppTypography.title3Style(
                        color: AppColors.text(context),
                        weight: AppTypography.bold,
                      ),
                    ),
                  ),
                  // Print button (only for paid payments)
                  if (!isPending) ...[
                    SizedBox(
                      width: 44,
                      height: 44,
                      child: Material(
                        color: Colors.transparent,
                        child: InkWell(
                          onTap: _handlePrint,
                          borderRadius: AppRadius.smAll,
                          child: Icon(
                            Icons.print,
                            size: 22,
                            color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.7),
                          ),
                        ),
                      ),
                    ),
                    AppSpacing.hSm,
                    // Save as PDF button (iOS only)
                    if (Platform.isIOS)
                      SizedBox(
                        width: 44,
                        height: 44,
                        child: Material(
                          color: Colors.transparent,
                          child: InkWell(
                            onTap: _handleSaveAsPDF,
                            borderRadius: AppRadius.smAll,
                            child: Icon(
                              Icons.picture_as_pdf,
                              size: 22,
                              color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.7),
                            ),
                          ),
                        ),
                      ),
                    if (Platform.isIOS) AppSpacing.hSm,
                  ],
                  // Close button - properly clickable with touch target
                  SizedBox(
                    width: 44,
                    height: 44,
                    child: Material(
                      color: Colors.transparent,
                      child: InkWell(
                        onTap: () {
                          HapticUtils.modalDismiss();
                          widget.onClose();
                        },
                        borderRadius: AppRadius.smAll,
                        child: Icon(
                          Icons.close,
                          size: 22,
                          color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.7),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            
            // Content Area
            Flexible(
              child: isPending
                  ? _buildPendingPaymentState()
                  : receiptAsync!.when(
                data: (receiptData) {
                  final receipt = receiptData;
                  final unit = receipt['unit'] as Map<String, dynamic>? ?? {};
                  
                  // Safely parse amount - handle both num and String types
                  double amount = 0.0;
                  final amountValue = receipt['amount'];
                  if (amountValue != null) {
                    if (amountValue is num) {
                      amount = amountValue.toDouble();
                    } else if (amountValue is String) {
                      amount = double.tryParse(amountValue) ?? 0.0;
                    }
                  }
                  
                  final receiptDataMap = receipt['receipt_data'] as Map<String, dynamic>?;
                  final paymentMethod = receiptDataMap?['payment_method_ar'] as String? ??
                      receiptDataMap?['payment_method'] as String? ??
                      'نقدي';

                  return SingleChildScrollView(
                    padding: EdgeInsets.only(
                      top: AppSpacing.lg,
                      left: AppSpacing.md,
                      right: AppSpacing.md,
                      bottom: safeArea.bottom + AppSpacing.lg,
                    ),
                    child: RepaintBoundary(
                      key: _printKey,
                      child: ReceiptPrintWidget(
                        receipt: receipt,
                        unit: unit,
                        amount: amount,
                        paymentMethod: paymentMethod,
                        onClose: widget.onClose,
                      ),
                    ),
                  );
                },
                loading: () => Container(
                  color: AppColors.surface(context),
                  padding: EdgeInsets.all(AppSpacing.xl),
                  child: Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const CircularProgressIndicator(),
                        AppSpacing.vMd,
                        Text(
                          'جاري تحميل الإيصال...',
                          style: AppTypography.bodyStyle(
                            color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.6),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                error: (error, stack) => Container(
                  color: AppColors.surface(context),
                  padding: EdgeInsets.all(AppSpacing.xl),
                  child: Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          width: 80,
                          height: 80,
                          decoration: BoxDecoration(
                            gradient: AppColors.cardGradient(
                              AppColors.error,
                              opacity: 0.1,
                            ),
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            Icons.error_outline,
                            size: 48,
                            color: AppColors.error.withOpacity(0.7),
                          ),
                        ),
                        AppSpacing.vMd,
                        Text(
                          'فشل في تحميل الإيصال',
                          style: AppTypography.title3Style(
                            color: AppColors.text(context),
                            weight: AppTypography.semiBold,
                          ),
                          textAlign: TextAlign.center,
                        ),
                        AppSpacing.vSm,
                        Padding(
                          padding: EdgeInsets.symmetric(horizontal: AppSpacing.xl),
                          child: Text(
                            error.toString(),
                            style: AppTypography.caption1Style(
                              color: (AppColors.text(context) ?? AppColors.gray).withOpacity(0.5),
                            ),
                            textAlign: TextAlign.center,
                            maxLines: 3,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        AppSpacing.vLg,
                        ElevatedButton(
                          onPressed: () {
                            HapticUtils.buttonPress();
                            ref.invalidate(
                              paymentReceiptProvider(
                                PaymentReceiptParams(
                                  paymentId: widget.paymentId,
                                  receiptId: widget.receiptId,
                                ),
                              ),
                            );
                          },
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.indigo,
                            padding: EdgeInsets.symmetric(
                              horizontal: AppSpacing.lg,
                              vertical: AppSpacing.md,
                            ),
                            shape: RoundedRectangleBorder(
                              borderRadius: AppRadius.buttonRadius(isIOS),
                            ),
                            elevation: 0,
                          ),
                          child: Text(
                            'إعادة المحاولة',
                            style: AppTypography.bodyStyle(
                              color: AppColors.white,
                              weight: AppTypography.semiBold,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
