import 'dart:io';
import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:file_picker/file_picker.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';

const int _maxFileSizeBytes = 35 * 1024 * 1024;
const List<String> _allowedImageExtensions = ['jpg', 'jpeg', 'png'];
const List<String> _allowedPdfExtensions = ['pdf'];

class AdvanceCreateSheet extends ConsumerStatefulWidget {
  final VoidCallback onSuccess;
  final VoidCallback onClose;

  const AdvanceCreateSheet({
    super.key,
    required this.onSuccess,
    required this.onClose,
  });

  @override
  ConsumerState<AdvanceCreateSheet> createState() =>
      _AdvanceCreateSheetState();
}

class _AdvanceCreateSheetState extends ConsumerState<AdvanceCreateSheet> {
  final _amountController = TextEditingController();
  final _notesController = TextEditingController();
  final _scrollController = ScrollController();
  final _errorKey = GlobalKey();

  String? _selectedOwnerId;
  String? _selectedOwnerName;
  String? _selectedBuildingId;
  File? _file;
  String? _filePreviewPath;
  bool _loading = false;
  bool _loadingOwners = false;
  String? _error;
  List<_OwnerItem> _owners = [];

  @override
  void initState() {
    super.initState();
    _amountController.addListener(() => setState(() {}));
    _notesController.addListener(() => setState(() {}));
    _fetchOwners();
  }

  Future<void> _fetchOwners() async {
    setState(() => _loadingOwners = true);
    try {
      final response =
          await ApiClient().get(ApiEndpoints.collectorOwners);
      final raw = response.data;
      List<dynamic> list = [];
      if (raw is Map && raw['data'] is List) {
        list = raw['data'] as List;
      } else if (raw is List) {
        list = raw;
      }
      final items = list
          .map((e) {
            if (e is! Map) return null;
            final id = e['id']?.toString() ?? '';
            final name = e['name']?.toString() ?? id;
            final bId = e['building_id']?.toString() ?? '';
            final bName = e['building_name']?.toString() ?? '';
            if (id.isEmpty) return null;
            return _OwnerItem(
                ownerId: id,
                ownerName: name,
                buildingId: bId,
                buildingName: bName);
          })
          .whereType<_OwnerItem>()
          .toList();
      if (mounted) setState(() => _owners = items);
    } catch (_) {
      // owners list remains empty; user will see appropriate message
    } finally {
      if (mounted) setState(() => _loadingOwners = false);
    }
  }

  @override
  void dispose() {
    _amountController.dispose();
    _notesController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _scrollToError() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_errorKey.currentContext != null && mounted) {
        Scrollable.ensureVisible(
          _errorKey.currentContext!,
          duration: AppMotion.normal,
          curve: AppMotion.emphasized,
          alignment: 0.5,
        );
      }
    });
  }

  Future<bool> _requestPermissions() async {
    final camera = await Permission.camera.status;
    final photos = await Permission.photos.status;
    final storage = await Permission.storage.status;
    if (!camera.isGranted) {
      final r = await Permission.camera.request();
      if (!r.isGranted && !r.isPermanentlyDenied) return false;
    }
    if (!photos.isGranted && !storage.isGranted) {
      final pr = await Permission.photos.request();
      if (!pr.isGranted) {
        final sr = await Permission.storage.request();
        if (!sr.isGranted && !sr.isPermanentlyDenied) return false;
      }
    }
    return true;
  }

  void _showSourcePicker() async {
    final hasPermission = await _requestPermissions();
    if (!hasPermission && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content:
                Text('يجب منح صلاحية الكاميرا والمعرض للمتابعة')),
      );
      return;
    }
    if (!mounted) return;
    showModalBottomSheet(
      context: context,
      useRootNavigator: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Directionality(
        textDirection: TextDirection.rtl,
        child: SafeArea(
          child: Container(
            decoration: BoxDecoration(
              color: Theme.of(ctx).colorScheme.surface,
              borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(AppRadius.medium)),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                ListTile(
                  leading: const Icon(Icons.camera_alt, size: 22),
                  title: const Text('التقط صورة'),
                  dense: true,
                  onTap: () {
                    Navigator.pop(ctx);
                    _pickFromCamera();
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.photo_library, size: 22),
                  title: const Text('اختر من المعرض'),
                  dense: true,
                  onTap: () {
                    Navigator.pop(ctx);
                    _pickFromGallery();
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.insert_drive_file, size: 22),
                  title: const Text('اختر ملف (صورة أو PDF)'),
                  dense: true,
                  onTap: () {
                    Navigator.pop(ctx);
                    _pickFile();
                  },
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _pickFromCamera() async {
    final x = await ImagePicker().pickImage(source: ImageSource.camera);
    if (x != null && mounted) {
      final f = File(x.path);
      if (f.lengthSync() > _maxFileSizeBytes) {
        _showError('حجم الملف يتجاوز الحد المسموح به (35 ميجابايت)');
        return;
      }
      setState(() {
        _file = f;
        _filePreviewPath = x.path;
        _error = null;
      });
      HapticFeedback.selectionClick();
    }
  }

  Future<void> _pickFromGallery() async {
    final x = await ImagePicker().pickImage(source: ImageSource.gallery);
    if (x != null && mounted) {
      final f = File(x.path);
      if (f.lengthSync() > _maxFileSizeBytes) {
        _showError('حجم الملف يتجاوز الحد المسموح به (35 ميجابايت)');
        return;
      }
      setState(() {
        _file = f;
        _filePreviewPath = x.path;
        _error = null;
      });
      HapticFeedback.selectionClick();
    }
  }

  Future<void> _pickFile() async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: [
        ..._allowedImageExtensions,
        ..._allowedPdfExtensions
      ],
    );
    if (result != null && result.files.single.path != null && mounted) {
      final path = result.files.single.path!;
      final f = File(path);
      if (f.lengthSync() > _maxFileSizeBytes) {
        _showError('حجم الملف يتجاوز الحد المسموح به (35 ميجابايت)');
        return;
      }
      final ext = path.split('.').last.toLowerCase();
      setState(() {
        _file = f;
        _filePreviewPath =
            _allowedPdfExtensions.contains(ext) ? null : path;
        _error = null;
      });
      HapticFeedback.selectionClick();
    }
  }

  void _showError(String msg) {
    if (mounted) {
      setState(() => _error = msg);
      _scrollToError();
    }
  }

  void _clearFile() {
    setState(() {
      _file = null;
      _filePreviewPath = null;
    });
  }

  Future<void> _submit() async {
    FocusScope.of(context).unfocus();
    final amount = parseAmount(_amountController.text);
    final notes = _notesController.text.trim();

    if (_selectedOwnerId == null || _selectedOwnerId!.isEmpty) {
      _showError('يرجى اختيار المالك');
      return;
    }
    if (amount == null || amount <= 0) {
      _showError('يرجى إدخال مبلغ صحيح');
      return;
    }

    setState(() {
      _error = null;
      _loading = true;
    });

    try {
      final repo = ref.read(collectorRepositoryProvider);
      await repo.createAdvance(
        ownerId: _selectedOwnerId!,
        amount: amount,
        buildingId: _selectedBuildingId,
        notes: notes.isEmpty ? null : notes,
        receiptFilePath: _file?.path,
      );
      if (mounted) {
        widget.onSuccess();
        widget.onClose();
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _loading = false;
          _error = e is ApiException ? e.message : e.toString();
        });
        _scrollToError();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
              content: Text(e is ApiException
                  ? e.message
                  : 'فشل في تقديم طلب السلفة')),
        );
      }
    }
  }

  void _showOwnerPicker() {
    if (_owners.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('لا يوجد ملاك مرتبطون بمبانيك')),
      );
      return;
    }

    showModalBottomSheet(
      context: context,
      useRootNavigator: true,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Directionality(
        textDirection: TextDirection.rtl,
        child: DraggableScrollableSheet(
          initialChildSize: 0.5,
          maxChildSize: 0.85,
          minChildSize: 0.3,
          expand: false,
          builder: (_, scrollCtrl) => Container(
            decoration: BoxDecoration(
              color: Theme.of(ctx).colorScheme.surface,
              borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(AppRadius.medium)),
            ),
            child: Column(
              children: [
                Padding(
                  padding: const EdgeInsets.symmetric(
                      horizontal: AppSpacing.md,
                      vertical: AppSpacing.sm),
                  child: Text(
                    'اختر المالك',
                    style: Theme.of(ctx)
                        .textTheme
                        .titleMedium
                        ?.copyWith(fontWeight: FontWeight.bold),
                  ),
                ),
                const Divider(height: 1),
                Expanded(
                  child: ListView.builder(
                    controller: scrollCtrl,
                    itemCount: _owners.length,
                    itemBuilder: (_, i) {
                      final item = _owners[i];
                      final selected =
                          _selectedOwnerId == item.ownerId &&
                              _selectedBuildingId == item.buildingId;
                      return ListTile(
                        leading: Icon(
                          Icons.person_outline_rounded,
                          color: selected
                              ? Theme.of(ctx).colorScheme.primary
                              : null,
                        ),
                        title: Text(item.ownerName),
                        subtitle: item.buildingName.isNotEmpty
                            ? Text(item.buildingName)
                            : null,
                        selected: selected,
                        onTap: () {
                          setState(() {
                            _selectedOwnerId = item.ownerId;
                            _selectedOwnerName = item.ownerName;
                            _selectedBuildingId = item.buildingId.isNotEmpty
                                ? item.buildingId
                                : null;
                          });
                          Navigator.pop(ctx);
                        },
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isSubmitEnabled = _selectedOwnerId != null &&
        _amountController.text.isNotEmpty &&
        !_loading;

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: DraggableScrollableSheet(
        initialChildSize: 0.75,
        maxChildSize: 0.95,
        minChildSize: 0.5,
        expand: false,
        builder: (_, scrollController) => Container(
          decoration: BoxDecoration(
            color: theme.colorScheme.surface,
            borderRadius: const BorderRadius.vertical(
                top: Radius.circular(AppRadius.large)),
          ),
          child: SingleChildScrollView(
            controller: scrollController,
            padding: EdgeInsets.only(
              left: AppSpacing.md,
              right: AppSpacing.md,
              top: AppSpacing.md,
              bottom: MediaQuery.of(context).viewInsets.bottom +
                  AppSpacing.xl,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Handle bar
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    margin: const EdgeInsets.only(bottom: AppSpacing.md),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.outline.withValues(alpha: 0.4),
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),

                // Title
                Text(
                  'طلب سلفة جديدة',
                  style: theme.textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'سيتم إرسال الطلب للمراجعة والموافقة من قبل الإدارة',
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurface.withValues(alpha: 0.6),
                  ),
                ),
                const SizedBox(height: AppSpacing.lg),

                // Error banner
                if (_error != null)
                  Padding(
                    key: _errorKey,
                    padding: const EdgeInsets.only(bottom: AppSpacing.md),
                    child: Container(
                      padding: const EdgeInsets.all(AppSpacing.sm),
                      decoration: BoxDecoration(
                        color: theme.colorScheme.errorContainer,
                        borderRadius: AppRadius.mediumRadius,
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.error_outline,
                              color: theme.colorScheme.error, size: 18),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              _error!,
                              style: TextStyle(
                                  color: theme.colorScheme.error,
                                  fontSize: 13),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),

                // Owner picker
                GestureDetector(
                  onTap: _loadingOwners ? null : _showOwnerPicker,
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: AppSpacing.md, vertical: AppSpacing.sm),
                    decoration: BoxDecoration(
                      border: Border.all(
                          color: theme.colorScheme.outline.withValues(
                              alpha: 0.4)),
                      borderRadius: AppRadius.mediumRadius,
                    ),
                        child: Row(
                      children: [
                        if (_loadingOwners)
                          SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: theme.colorScheme.primary),
                          )
                        else
                          Icon(Icons.person_outline_rounded,
                              color: _selectedOwnerId != null
                                  ? theme.colorScheme.primary
                                  : theme.colorScheme.onSurface
                                      .withValues(alpha: 0.4),
                              size: 20),
                        const SizedBox(width: AppSpacing.sm),
                        Expanded(
                          child: Text(
                            _loadingOwners
                                ? 'جاري تحميل الملاك...'
                                : _selectedOwnerName != null
                                    ? _selectedOwnerName!
                                    : 'اختر المالك *',
                            style: theme.textTheme.bodyMedium?.copyWith(
                              color: _selectedOwnerId != null
                                  ? theme.colorScheme.onSurface
                                  : theme.colorScheme.onSurface
                                      .withValues(alpha: 0.4),
                            ),
                          ),
                        ),
                        if (!_loadingOwners)
                          Icon(Icons.arrow_drop_down_rounded,
                              color: theme.colorScheme.onSurface
                                  .withValues(alpha: 0.5)),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: AppSpacing.md),

                // Amount field
                TextField(
                  controller: _amountController,
                  keyboardType:
                      const TextInputType.numberWithOptions(decimal: true),
                  inputFormatters: [
                    FilteringTextInputFormatter.allow(
                        RegExp(r'^\d*\.?\d*$')),
                  ],
                  decoration: InputDecoration(
                    labelText: 'المبلغ (دينار) *',
                    prefixIcon: const Icon(
                        Icons.attach_money_rounded,
                        size: 20),
                    border: OutlineInputBorder(
                      borderRadius: AppRadius.mediumRadius,
                    ),
                  ),
                ),
                const SizedBox(height: AppSpacing.md),

                // Notes field
                TextField(
                  controller: _notesController,
                  maxLines: 3,
                  decoration: InputDecoration(
                    labelText: 'ملاحظات (اختياري)',
                    prefixIcon: const Icon(Icons.notes_rounded, size: 20),
                    border: OutlineInputBorder(
                      borderRadius: AppRadius.mediumRadius,
                    ),
                  ),
                ),
                const SizedBox(height: AppSpacing.md),

                // Receipt photo (optional)
                if (_file == null)
                  OutlinedButton.icon(
                    onPressed: _showSourcePicker,
                    icon: const Icon(Icons.attach_file_rounded, size: 18),
                    label: const Text('إرفاق صورة الإيصال (اختياري)'),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.md,
                          vertical: AppSpacing.sm),
                      shape: RoundedRectangleBorder(
                          borderRadius: AppRadius.mediumRadius),
                    ),
                  )
                else
                  Stack(
                    children: [
                      Container(
                        height: 160,
                        decoration: BoxDecoration(
                          borderRadius: AppRadius.mediumRadius,
                          border: Border.all(
                              color: theme.colorScheme.outline
                                  .withValues(alpha: 0.3)),
                        ),
                        child: ClipRRect(
                          borderRadius: AppRadius.mediumRadius,
                          child: _filePreviewPath != null
                              ? Image.file(File(_filePreviewPath!),
                                  fit: BoxFit.cover,
                                  width: double.infinity)
                              : Center(
                                  child: Column(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(Icons.insert_drive_file_rounded,
                                          size: 40,
                                          color: theme.colorScheme.primary),
                                      const SizedBox(height: 8),
                                      Text('PDF مرفق',
                                          style: theme.textTheme.bodySmall),
                                    ],
                                  ),
                                ),
                        ),
                      ),
                      Positioned(
                        top: 6,
                        left: 6,
                        child: GestureDetector(
                          onTap: _clearFile,
                          child: Container(
                            decoration: BoxDecoration(
                              color: Colors.black54,
                              borderRadius: BorderRadius.circular(20),
                            ),
                            padding: const EdgeInsets.all(4),
                            child: const Icon(Icons.close_rounded,
                                color: Colors.white, size: 18),
                          ),
                        ),
                      ),
                    ],
                  ),

                const SizedBox(height: AppSpacing.xl),

                // Submit button
                FilledButton(
                  onPressed: isSubmitEnabled ? _submit : null,
                  style: FilledButton.styleFrom(
                    padding: const EdgeInsets.symmetric(
                        vertical: AppSpacing.md),
                    shape: RoundedRectangleBorder(
                        borderRadius: AppRadius.mediumRadius),
                  ),
                  child: _loading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white),
                        )
                      : const Text(
                          'إرسال الطلب للموافقة',
                          style: TextStyle(fontSize: 16),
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

class _OwnerItem {
  final String ownerId;
  final String ownerName;
  final String buildingId;
  final String buildingName;

  const _OwnerItem({
    required this.ownerId,
    required this.ownerName,
    required this.buildingId,
    required this.buildingName,
  });
}
