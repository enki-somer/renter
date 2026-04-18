import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/core/utils/permission_utils.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';

class BillUploadSheet extends ConsumerStatefulWidget {
  final VoidCallback onSuccess;
  final VoidCallback onClose;
  final Map<String, dynamic>? editingBill;

  const BillUploadSheet({
    super.key,
    required this.onSuccess,
    required this.onClose,
    this.editingBill,
  });

  @override
  ConsumerState<BillUploadSheet> createState() => _BillUploadSheetState();
}

class _BillUploadSheetState extends ConsumerState<BillUploadSheet> {
  final _noteController = TextEditingController();
  final _amountController = TextEditingController();
  String _billType = 'combined';
  File? _file;
  List<String> _selectedRecipientIds = [];
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    final b = widget.editingBill;
    if (b != null) {
      _noteController.text = (b['note'] ?? b['note_ar'] ?? '') as String;
      final amt = b['amount'];
      if (amt != null) {
        final val = amt is num ? amt.toDouble() : double.tryParse(amt.toString());
        _amountController.text = val != null ? formatAmount(val) : '';
      }
      _billType = b['bill_type'] ?? 'combined';
      final rec = b['recipients'] as List<dynamic>?;
      if (rec != null) {
        _selectedRecipientIds = rec
            .map((r) => (r is Map ? r['tenant_id'] ?? r['id'] : r).toString())
            .where((s) => s.isNotEmpty)
            .toList();
      }
    }
  }

  @override
  void dispose() {
    _noteController.dispose();
    _amountController.dispose();
    super.dispose();
  }

  void _showImageSourcePicker() {
    final t = Theme.of(context);
    showModalBottomSheet(
      context: context,
      backgroundColor: t.colorScheme.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(AppRadius.extraLarge)),
      ),
      builder: (ctx) => Directionality(
        textDirection: TextDirection.rtl,
        child: SafeArea(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ListTile(
                leading: const Icon(Icons.photo_library),
                title: const Text('اختر من المعرض'),
                onTap: () {
                  Navigator.pop(ctx);
                  _pickFromGallery();
                },
              ),
              ListTile(
                leading: const Icon(Icons.camera_alt),
                title: const Text('التصوير مباشرة'),
                onTap: () {
                  Navigator.pop(ctx);
                  _pickFromCamera();
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _pickFromGallery() async {
    final ok = await PermissionUtils.requestPhotosPermissionWithDialog(context);
    if (!ok || !mounted) return;
    final picker = ImagePicker();
    final x = await picker.pickImage(source: ImageSource.gallery);
    if (x != null && mounted) setState(() => _file = File(x.path));
  }

  Future<void> _pickFromCamera() async {
    final ok = await PermissionUtils.requestCameraPermissionWithDialog(context);
    if (!ok || !mounted) return;
    final picker = ImagePicker();
    final x = await picker.pickImage(source: ImageSource.camera);
    if (x != null && mounted) setState(() => _file = File(x.path));
  }

  Future<void> _submit() async {
    final amount = parseAmount(_amountController.text);
    final note = _noteController.text.trim();
    if (amount == null || amount <= 0) {
      setState(() => _error = 'أدخل المبلغ');
      return;
    }
    final repo = ref.read(collectorRepositoryProvider);
    final editing = widget.editingBill;
    if (editing != null && editing['id'] != null) {
      if (_file != null && _file!.existsSync()) {
        setState(() { _loading = true; _error = null; });
        try {
          await repo.updateBillWithImage(
            editing['id'] as String,
            filePath: _file!.path,
            note: note.isNotEmpty ? note : null,
            amount: amount,
            billType: _billType,
            recipientIds: _selectedRecipientIds.isNotEmpty
                ? _selectedRecipientIds
                : null,
          );
          ref.invalidate(collectorBillsProvider);
          widget.onSuccess();
          widget.onClose();
        } catch (e) {
          setState(() { _loading = false; _error = e is ApiException ? e.message : e.toString(); });
        }
      } else {
        setState(() { _loading = true; _error = null; });
        try {
          await repo.updateBill(editing['id'] as String,
              note: note.isNotEmpty ? note : null,
              amount: amount,
              billType: _billType);
          ref.invalidate(collectorBillsProvider);
          widget.onSuccess();
          widget.onClose();
        } catch (e) {
          setState(() { _loading = false; _error = e is ApiException ? e.message : e.toString(); });
        }
      }
      return;
    }
    if (_selectedRecipientIds.isEmpty) {
      setState(() => _error = 'اختر مستلم واحد على الأقل');
      return;
    }
    setState(() { _loading = true; _error = null; });
    try {
      await repo.uploadBill(
        amount: amount,
        recipientIds: _selectedRecipientIds,
        billType: _billType,
        note: note.isNotEmpty ? note : null,
        noteAr: null,
        filePath: _file != null && _file!.existsSync() ? _file!.path : null,
      );
      ref.invalidate(collectorBillsProvider);
      widget.onSuccess();
      widget.onClose();
    } catch (e) {
      setState(() { _loading = false; _error = e is ApiException ? e.message : e.toString(); });
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final recipientsAsync = ref.watch(collectorRecipientsProvider);

    return Container(
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: const BorderRadius.vertical(
          top: Radius.circular(AppRadius.extraLarge),
        ),
        boxShadow: AppElevation.shadow(5),
      ),
      child: DraggableScrollableSheet(
        initialChildSize: 0.75,
        minChildSize: 0.5,
        expand: false,
        builder: (context, scrollController) => Directionality(
          textDirection: TextDirection.rtl,
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.md),
            child: ListView(
              controller: scrollController,
              children: [
                const SizedBox(height: AppSpacing.sm),
                Center(
                  child: Container(
                    width: 32,
                    height: 4,
                    decoration: BoxDecoration(
                      color: theme.colorScheme.onSurfaceVariant.withValues(alpha: 0.4),
                      borderRadius: AppRadius.pillRadius,
                    ),
                  ),
                ),
                const SizedBox(height: AppSpacing.md),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      widget.editingBill != null ? 'تعديل فاتورة' : 'رفع فاتورة',
                      style: theme.textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    IconButton(
                      onPressed: () {
                        HapticFeedback.lightImpact();
                        widget.onClose();
                      },
                      icon: const Icon(Icons.close),
                      style: IconButton.styleFrom(
                        backgroundColor: theme.colorScheme.surfaceContainerHighest,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: AppSpacing.lg),
                Builder(
                  builder: (context) {
                    final buildingId = ref.watch(selectedBuildingIdProvider);
                    if (buildingId == null || buildingId.isEmpty) {
                      return _RecipientsMessage(
                        icon: Icons.business_outlined,
                        message: 'يرجى اختيار مبنى لعرض المستأجرين',
                        theme: theme,
                      );
                    }
                    return recipientsAsync.when(
                      data: (recipients) {
                        if (recipients.isEmpty) {
                          return _RecipientsMessage(
                            icon: Icons.people_outline,
                            message: 'لا يوجد مستأجرين في هذا المبنى',
                            theme: theme,
                          );
                        }
                        return _RecipientsDropdown(
                          recipients: recipients,
                          selectedIds: _selectedRecipientIds,
                          onChanged: (ids) => setState(() => _selectedRecipientIds = ids),
                          theme: theme,
                        );
                      },
                      loading: () => const SizedBox(
                        height: 56,
                        child: Center(child: CircularProgressIndicator()),
                      ),
                      error: (_, __) => const SizedBox.shrink(),
                    );
                  },
                ),
                const SizedBox(height: AppSpacing.md),
                TextField(
                  controller: _amountController,
                  keyboardType: const TextInputType.numberWithOptions(decimal: true),
                  inputFormatters: [ThousandsSeparatorInputFormatter()],
                  decoration: InputDecoration(
                    labelText: 'المبلغ',
                    border: OutlineInputBorder(
                      borderRadius: AppRadius.mediumRadius,
                    ),
                    filled: true,
                    fillColor: theme.colorScheme.surfaceContainerHighest,
                  ),
                ),
                const SizedBox(height: AppSpacing.md),
                DropdownButtonFormField<String>(
                  value: _billType,
                  decoration: InputDecoration(
                    labelText: 'نوع الفاتورة',
                    border: OutlineInputBorder(
                      borderRadius: AppRadius.mediumRadius,
                    ),
                    filled: true,
                    fillColor: theme.colorScheme.surfaceContainerHighest,
                  ),
                  items: const [
                    DropdownMenuItem(value: 'electric', child: Text('كهرباء')),
                    DropdownMenuItem(value: 'water', child: Text('مياه')),
                    DropdownMenuItem(value: 'combined', child: Text('مشتركة')),
                  ],
                  onChanged: (v) => setState(() => _billType = v ?? 'combined'),
                ),
                const SizedBox(height: AppSpacing.md),
                OutlinedButton.icon(
                  onPressed: _showImageSourcePicker,
                  icon: const Icon(Icons.add_photo_alternate),
                  label: Text(_file != null ? 'تم اختيار الصورة' : 'صورة الفاتورة (اختياري)'),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: AppSpacing.md),
                    shape: RoundedRectangleBorder(
                      borderRadius: AppRadius.mediumRadius,
                    ),
                  ),
                ),
                const SizedBox(height: AppSpacing.md),
                TextField(
                  controller: _noteController,
                  maxLines: 2,
                  decoration: InputDecoration(
                    labelText: 'ملاحظة',
                    border: OutlineInputBorder(
                      borderRadius: AppRadius.mediumRadius,
                    ),
                    filled: true,
                    fillColor: theme.colorScheme.surfaceContainerHighest,
                  ),
                ),
                if (_error != null) ...[
                  const SizedBox(height: AppSpacing.sm),
                  Text(
                    _error!,
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: theme.colorScheme.error,
                    ),
                  ),
                ],
                const SizedBox(height: AppSpacing.xl),
                SizedBox(
                  height: 52,
                  child: FilledButton(
                    onPressed: _loading ? null : _submit,
                    style: FilledButton.styleFrom(
                      shape: RoundedRectangleBorder(
                        borderRadius: AppRadius.mediumRadius,
                      ),
                    ),
                    child: _loading
                        ? const SizedBox(
                            height: 24,
                            width: 24,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        : Text(widget.editingBill != null ? 'حفظ' : 'رفع'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _RecipientsMessage extends StatelessWidget {
  final IconData icon;
  final String message;
  final ThemeData theme;

  const _RecipientsMessage({
    required this.icon,
    required this.message,
    required this.theme,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg, horizontal: AppSpacing.md),
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.5),
        borderRadius: AppRadius.mediumRadius,
        border: Border.all(color: theme.colorScheme.outline.withValues(alpha: 0.3)),
      ),
      child: Row(
        children: [
          Icon(icon, size: 24, color: theme.colorScheme.onSurfaceVariant),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: Text(
              message,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _RecipientsDropdown extends StatelessWidget {
  final List<Map<String, dynamic>> recipients;
  final List<String> selectedIds;
  final void Function(List<String>) onChanged;
  final ThemeData theme;

  const _RecipientsDropdown({
    required this.recipients,
    required this.selectedIds,
    required this.onChanged,
    required this.theme,
  });

  void _openPicker(BuildContext context) {
    List<String> temp = List.from(selectedIds);
    showModalBottomSheet(
      context: context,
      backgroundColor: theme.colorScheme.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(AppRadius.extraLarge)),
      ),
      builder: (ctx) => Directionality(
        textDirection: TextDirection.rtl,
        child: StatefulBuilder(
          builder: (context, setModalState) {
            return Padding(
              padding: const EdgeInsets.all(AppSpacing.md),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'المستلمون',
                        style: theme.textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      TextButton(
                        onPressed: () {
                          onChanged(List.from(temp));
                          Navigator.pop(ctx);
                        },
                        child: const Text('تم'),
                      ),
                    ],
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  ConstrainedBox(
                    constraints: BoxConstraints(
                      maxHeight: MediaQuery.of(ctx).size.height * 0.5,
                    ),
                    child: ListView.builder(
                      shrinkWrap: true,
                      itemCount: recipients.length,
                      itemBuilder: (context, i) {
                        final r = recipients[i];
                        final id = (r['id'] ?? r['tenant_id'] ?? '').toString();
                        final name = (r['name'] ?? r['tenant_name'] ?? id).toString();
                        final selected = temp.contains(id);
                        return CheckboxListTile(
                          value: selected,
                          title: Text(name),
                          contentPadding: EdgeInsets.zero,
                          onChanged: (v) {
                            setModalState(() {
                              if (v == true) {
                                temp.add(id);
                              } else {
                                temp.remove(id);
                              }
                            });
                          },
                        );
                      },
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final selectedNames = recipients
        .where((r) {
          final id = (r['id'] ?? r['tenant_id'] ?? '').toString();
          return selectedIds.contains(id);
        })
        .map((r) => (r['name'] ?? r['tenant_name'] ?? '').toString())
        .where((s) => s.isNotEmpty)
        .toList();
    final displayText = selectedNames.isEmpty
        ? 'اختر المستلمين'
        : selectedNames.length == 1
            ? selectedNames.first
            : '${selectedNames.length} مستلمون';

    return InkWell(
      onTap: () => _openPicker(context),
      borderRadius: AppRadius.mediumRadius,
      child: InputDecorator(
        decoration: InputDecoration(
          labelText: 'المستلمون',
          border: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
          ),
          filled: true,
          fillColor: theme.colorScheme.surfaceContainerHighest,
          suffixIcon: const Icon(Icons.arrow_drop_down),
        ),
        child: Text(
          displayText,
          style: theme.textTheme.bodyMedium?.copyWith(
            color: selectedNames.isEmpty
                ? theme.colorScheme.onSurfaceVariant.withValues(alpha: 0.6)
                : theme.colorScheme.onSurface,
          ),
        ),
      ),
    );
  }
}
