import 'package:flutter/material.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';
import 'package:almalakya_mobile/core/constants/receipt_design_constants.dart';
import 'package:almalakya_mobile/core/services/receipt_print_service.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import '../widgets/receipts/collection_receipt_widget.dart';
import '../widgets/receipts/expense_receipt_widget.dart';
import '../widgets/receipts/insurance_deposit_receipt_widget.dart';
import '../widgets/receipts/lease_cancellation_receipt_widget.dart';
import '../../domain/models/owner_receipt.dart';
import '../../domain/models/lease_cancellation_refund_item.dart';

class ReceiptViewScreen extends StatefulWidget {
  final String receiptType; // 'collection', 'expense', 'insurance_deposit', 'lease_cancellation'
  final OwnerReceipt? receipt; // For collection and expense receipts
  final Map<String, dynamic>? insuranceDeposit; // For insurance deposit receipts
  final LeaseCancellationRefundItem? leaseCancellationRefund;

  const ReceiptViewScreen({
    super.key,
    required this.receiptType,
    this.receipt,
    this.insuranceDeposit,
    this.leaseCancellationRefund,
  });

  @override
  State<ReceiptViewScreen> createState() => _ReceiptViewScreenState();
}

class _ReceiptViewScreenState extends State<ReceiptViewScreen> {
  final GlobalKey _receiptKey = GlobalKey();
  bool _isProcessing = false;

  Future<void> _handleShare() async {
    if (_isProcessing) return;
    setState(() => _isProcessing = true);
    try {
      await ReceiptPrintService.shareReceiptAsPDF(_receiptKey);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('فشل في مشاركة الإيصال: $e'),
            backgroundColor: AppColors.accentExpense,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isProcessing = false);
      }
    }
  }

  Future<void> _handlePrint() async {
    if (_isProcessing) return;
    setState(() => _isProcessing = true);
    try {
      await ReceiptPrintService.printReceipt(_receiptKey);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('فشل في طباعة الإيصال: $e'),
            backgroundColor: AppColors.accentExpense,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isProcessing = false);
      }
    }
  }

  Future<void> _handleSavePDF() async {
    if (_isProcessing) return;
    setState(() => _isProcessing = true);
    try {
      final fileName = widget.receiptType == 'collection'
          ? 'receipt_${widget.receipt?.receiptNumber ?? DateTime.now().millisecondsSinceEpoch}'
          : widget.receiptType == 'expense'
              ? 'expense_${widget.receipt?.id ?? DateTime.now().millisecondsSinceEpoch}'
              : widget.receiptType == 'lease_cancellation'
                  ? 'lease_cancel_${widget.leaseCancellationRefund?.receiptNumber ?? widget.leaseCancellationRefund?.id ?? DateTime.now().millisecondsSinceEpoch}'
                  : 'insurance_deposit_${widget.insuranceDeposit?['id'] ?? DateTime.now().millisecondsSinceEpoch}';
      final filePath = await ReceiptPrintService.saveReceiptAsPDF(
        _receiptKey,
        fileName: fileName,
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('تم حفظ الإيصال كـ PDF: $filePath'),
            backgroundColor: AppColors.accentEmerald,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('فشل في حفظ الإيصال: $e'),
            backgroundColor: AppColors.accentExpense,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isProcessing = false);
      }
    }
  }

  String _getTitle() {
    switch (widget.receiptType) {
      case 'collection':
        return 'إيصال التحصيل';
      case 'expense':
        return 'إيصال المصروف';
      case 'insurance_deposit':
        return 'إيصال إيداع التأمين';
      case 'lease_cancellation':
        return 'إيصال فسخ عقد';
      default:
        return 'الإيصال';
    }
  }

  Widget _buildReceiptContent() {
    switch (widget.receiptType) {
      case 'collection':
        if (widget.receipt == null) {
          return const Center(child: Text('لا توجد بيانات الإيصال'));
        }
        return CollectionReceiptWidget(
          receipt: widget.receipt!,
          repaintKey: _receiptKey,
        );
      case 'expense':
        if (widget.receipt == null) {
          return const Center(child: Text('لا توجد بيانات الإيصال'));
        }
        return ExpenseReceiptWidget(
          receipt: widget.receipt!,
          repaintKey: _receiptKey,
        );
      case 'insurance_deposit':
        if (widget.insuranceDeposit == null) {
          return const Center(child: Text('لا توجد بيانات الإيداع'));
        }
        return InsuranceDepositReceiptWidget(
          deposit: InsuranceDepositData.fromJson(widget.insuranceDeposit!),
          repaintKey: _receiptKey,
        );
      case 'lease_cancellation':
        if (widget.leaseCancellationRefund == null) {
          return const Center(child: Text('لا توجد بيانات الإيصال'));
        }
        return LeaseCancellationReceiptWidget(
          item: widget.leaseCancellationRefund!,
          repaintKey: _receiptKey,
        );
      default:
        return const Center(child: Text('نوع الإيصال غير معروف'));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: ReceiptDesignConstants.backdropColor,
      body: SafeArea(
        child: Container(
          constraints: BoxConstraints(
            maxWidth: ReceiptDesignConstants.modalMaxWidth,
            maxHeight: MediaQuery.of(context).size.height *
                ReceiptDesignConstants.modalMaxHeightPercent,
          ),
          margin: const EdgeInsets.all(ReceiptDesignConstants.spacing4),
          decoration: BoxDecoration(
            color: ReceiptDesignConstants.colorWhite,
            borderRadius: BorderRadius.circular(ReceiptDesignConstants.borderRadius12),
          ),
          child: Column(
            children: [
              // Header with action buttons
              Container(
                padding: EdgeInsets.all(ReceiptDesignConstants.paddingMobile),
                decoration: const BoxDecoration(
                  border: Border(
                    bottom: BorderSide(
                      width: ReceiptDesignConstants.borderWidth1,
                      color: ReceiptDesignConstants.colorGray300,
                    ),
                  ),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      _getTitle(),
                      style: ReceiptDesignConstants.getTextStyle(
                        fontSize: ReceiptDesignConstants.fontSizeH1Mobile,
                        fontWeight: ReceiptDesignConstants.fontWeightSemibold,
                      ),
                    ),
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        // Share button
                        IconButton(
                          onPressed: _isProcessing ? null : _handleShare,
                          icon: const AppIconWidget(
                            AppIcon.share,
                            color: ReceiptDesignConstants.colorGray600,
                          ),
                          tooltip: 'مشاركة',
                          iconSize: ReceiptDesignConstants.fontSize20,
                        ),
                        // Print button
                        IconButton(
                          onPressed: _isProcessing ? null : _handlePrint,
                          icon: const AppIconWidget(
                            AppIcon.print,
                            color: ReceiptDesignConstants.colorGray600,
                          ),
                          tooltip: 'طباعة',
                          iconSize: ReceiptDesignConstants.fontSize20,
                        ),
                        // Save PDF button
                        IconButton(
                          onPressed: _isProcessing ? null : _handleSavePDF,
                          icon: const AppIconWidget(
                            AppIcon.pictureAsPdf,
                            color: ReceiptDesignConstants.colorGray600,
                          ),
                          tooltip: 'حفظ كـ PDF',
                          iconSize: ReceiptDesignConstants.fontSize20,
                        ),
                        // Close button
                        IconButton(
                          onPressed: () => Navigator.of(context).pop(),
                          icon: const AppIconWidget(
                            AppIcon.close,
                            color: ReceiptDesignConstants.colorGray600,
                          ),
                          tooltip: 'إغلاق',
                          iconSize: ReceiptDesignConstants.fontSize20,
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              // Receipt content
              Expanded(
                child: SingleChildScrollView(
                  padding: EdgeInsets.all(ReceiptDesignConstants.paddingMobile),
                  child: _buildReceiptContent(),
                ),
              ),

              // Processing indicator
              if (_isProcessing)
                Container(
                  padding: const EdgeInsets.all(ReceiptDesignConstants.spacing2),
                  child: const LinearProgressIndicator(),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
