import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';
import 'dart:io';
import 'package:path_provider/path_provider.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/contract_providers.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/contract_html_viewer.dart';

class ContractScreen extends ConsumerStatefulWidget {
  final String leaseId;

  const ContractScreen({
    super.key,
    required this.leaseId,
  });

  @override
  ConsumerState<ContractScreen> createState() => _ContractScreenState();
}

class _ContractScreenState extends ConsumerState<ContractScreen> {
  String? _selectedVersion;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );

    final contractParams = ContractHTMLParams(
      leaseId: widget.leaseId,
      version: _selectedVersion,
    );

    final contractAsync = ref.watch(contractHTMLProvider(contractParams));

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('عقد الإيجار'),
          actions: [
            // Version selector
            PopupMenuButton<String>(
              icon: const Icon(Icons.more_vert),
              onSelected: (value) {
                setState(() {
                  _selectedVersion = value == 'all' ? null : value;
                });
              },
              itemBuilder: (context) => [
                const PopupMenuItem(
                  value: 'all',
                  child: Text('النسخة الحالية'),
                ),
                const PopupMenuItem(
                  value: 'filled',
                  child: Text('النسخة الأصلية'),
                ),
                const PopupMenuItem(
                  value: 'edited',
                  child: Text('النسخة المحررة'),
                ),
              ],
            ),
            // Download PDF button
            IconButton(
              icon: const Icon(Icons.download),
              onPressed: () => _downloadPDF(context),
              tooltip: 'تحميل PDF',
            ),
            // Share button
            IconButton(
              icon: const Icon(Icons.share),
              onPressed: () => _shareContract(context),
              tooltip: 'مشاركة',
            ),
          ],
        ),
        body: contractAsync.when(
          data: (html) => RefreshIndicator(
            onRefresh: () async {
              ref.invalidate(contractHTMLProvider(contractParams));
            },
            child: SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: EdgeInsets.only(bottom: safeArea.bottom + AppSpacing.lg),
              child: ContractHTMLViewer(htmlContent: html),
            ),
          ),
          loading: () => Padding(
            padding: EdgeInsets.only(bottom: safeArea.bottom + AppSpacing.lg),
            child: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const CircularProgressIndicator(),
                  const SizedBox(height: 16),
                  Text(
                    'جاري تحميل العقد...',
                    style: TextStyle(
                      fontSize: 16,
                      color: theme.textTheme.bodyMedium?.color,
                    ),
                  ),
                ],
              ),
            ),
          ),
          error: (error, stack) => Padding(
            padding: EdgeInsets.only(bottom: safeArea.bottom + AppSpacing.lg),
            child: Center(
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.error_outline,
                      size: 64,
                      color: theme.colorScheme.error,
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'حدث خطأ',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        color: theme.textTheme.titleLarge?.color,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      error.toString(),
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 14,
                        color: theme.textTheme.bodySmall?.color,
                      ),
                    ),
                    const SizedBox(height: 24),
                    Platform.isIOS
                        ? CupertinoButton.filled(
                            onPressed: () {
                              ref.invalidate(contractHTMLProvider(contractParams));
                            },
                            child: const Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(Icons.refresh, size: 18),
                                SizedBox(width: 8),
                                Text('إعادة المحاولة'),
                              ],
                            ),
                          )
                        : ElevatedButton.icon(
                            onPressed: () {
                              ref.invalidate(contractHTMLProvider(contractParams));
                            },
                            icon: const Icon(Icons.refresh),
                            label: const Text('إعادة المحاولة'),
                          ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _downloadPDF(BuildContext context) async {
    final isIOS = Platform.isIOS;
    
    try {
      if (!isIOS) {
        final scaffoldMessenger = ScaffoldMessenger.of(context);
        scaffoldMessenger.showSnackBar(
          const SnackBar(
            content: Text('جاري تحميل PDF...'),
            duration: Duration(seconds: 2),
          ),
        );
      }

      final repository = ref.read(contractRepositoryProvider);
      final pdfBytes = await repository.downloadContractPDF(widget.leaseId);

      // Get downloads directory
      final directory = await getApplicationDocumentsDirectory();
      final file = File('${directory.path}/contract-${widget.leaseId}.pdf');
      await file.writeAsBytes(pdfBytes);

      if (context.mounted) {
        if (isIOS) {
          // iOS native alert dialog
          showCupertinoDialog(
            context: context,
            builder: (context) => CupertinoAlertDialog(
              title: const Text('تم الحفظ'),
              content: const Text('تم حفظ العقد كـ PDF بنجاح في تطبيق الملفات'),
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
              content: Text('تم الحفظ في: ${file.path}'),
              action: SnackBarAction(
                label: 'فتح',
                onPressed: () async {
                  final uri = Uri.file(file.path);
                  if (await canLaunchUrl(uri)) {
                    await launchUrl(uri);
                  }
                },
              ),
            ),
          );
        }
      }
    } catch (e) {
      if (context.mounted) {
        if (isIOS) {
          // iOS native error dialog
          showCupertinoDialog(
            context: context,
            builder: (context) => CupertinoAlertDialog(
              title: const Text('خطأ'),
              content: Text('فشل التحميل: ${e.toString()}'),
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
              content: Text('فشل التحميل: ${e.toString()}'),
              backgroundColor: Colors.red,
            ),
          );
        }
      }
    }
  }

  Future<void> _shareContract(BuildContext context) async {
    final isIOS = Platform.isIOS;
    
    try {
      if (!isIOS) {
        final scaffoldMessenger = ScaffoldMessenger.of(context);
        scaffoldMessenger.showSnackBar(
          const SnackBar(
            content: Text('جاري تحضير العقد للمشاركة...'),
            duration: Duration(seconds: 2),
          ),
        );
      }

      final repository = ref.read(contractRepositoryProvider);
      final pdfBytes = await repository.downloadContractPDF(widget.leaseId);

      // Save to temp directory
      final directory = await getTemporaryDirectory();
      final file = File('${directory.path}/contract-${widget.leaseId}.pdf');
      await file.writeAsBytes(pdfBytes);

      await Share.shareXFiles(
        [XFile(file.path)],
        text: 'عقد الإيجار',
      );
    } catch (e) {
      if (context.mounted) {
        if (isIOS) {
          // iOS native error dialog
          showCupertinoDialog(
            context: context,
            builder: (context) => CupertinoAlertDialog(
              title: const Text('خطأ'),
              content: Text('فشل المشاركة: ${e.toString()}'),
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
              content: Text('فشل المشاركة: ${e.toString()}'),
              backgroundColor: Colors.red,
            ),
          );
        }
      }
    }
  }
}
