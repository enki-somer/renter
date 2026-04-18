import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:io';
import 'dart:convert';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/permission_utils.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';

class ProfileImagePicker extends ConsumerStatefulWidget {
  final String? currentImage;
  final String name;
  final bool isUploading;

  const ProfileImagePicker({
    super.key,
    this.currentImage,
    required this.name,
    this.isUploading = false,
  });

  @override
  ConsumerState<ProfileImagePicker> createState() => _ProfileImagePickerState();
}

class _ProfileImagePickerState extends ConsumerState<ProfileImagePicker> {
  final ImagePicker _imagePicker = ImagePicker();
  File? _previewImage;
  bool _isUploading = false;

  String _getInitials() {
    final parts = widget.name.split(' ');
    if (parts.isEmpty) return '';
    if (parts.length == 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  String? _getDisplayImage() {
    if (_previewImage != null) return _previewImage!.path;
    return ImageUrlUtils.getImageUrl(widget.currentImage);
  }

  Future<void> _pickImage(ImageSource source) async {
    if (source == ImageSource.camera) {
      final ok = await PermissionUtils.requestCameraPermissionWithDialog(context);
      if (!ok) return;
    } else {
      final ok = await PermissionUtils.requestPhotosPermissionWithDialog(context);
      if (!ok) return;
    }
    try {
      HapticFeedback.mediumImpact();

      final pickedFile = await _imagePicker.pickImage(
        source: source,
        maxWidth: 1920,
        maxHeight: 1920,
        imageQuality: 85,
      );

      if (pickedFile == null) return;

      final file = File(pickedFile.path);
      if (!mounted) return;
      setState(() {
        _previewImage = file;
      });

      HapticFeedback.selectionClick();

      // Upload image
      setState(() {
        _isUploading = true;
      });

      try {
        final updateParams = UpdateProfileParams(profilePicture: _previewImage);
        if (updateParams.profilePicture == null) return;
        await ref.read(updateProfileProvider(updateParams).future);

        // Refresh dashboard to get updated image URL
        ref.invalidate(dashboardProvider);

        if (mounted) {
          setState(() {
            _previewImage = null; // Clear preview after successful upload
            _isUploading = false;
          });
          HapticFeedback.mediumImpact();
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('تم تحديث الصورة الشخصية بنجاح'),
              duration: Duration(seconds: 2),
            ),
          );
        }
      } catch (error) {
        if (mounted) {
          setState(() {
            _previewImage = null;
            _isUploading = false;
          });
          HapticFeedback.heavyImpact();
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('فشل تحديث الصورة: ${error.toString()}'),
              backgroundColor: Colors.red,
            ),
          );
        }
      }
    } catch (error) {
      HapticFeedback.heavyImpact();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('حدث خطأ: ${error.toString()}'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  void _showImageSourcePicker() {
    HapticFeedback.selectionClick();
    final theme = Theme.of(context);
    final isIOS = MobileUIUtils.isIOS;

    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (context) => Container(
        decoration: BoxDecoration(
          color: theme.scaffoldBackgroundColor,
          borderRadius: BorderRadius.only(
            topLeft: Radius.circular(isIOS ? 24 : 20),
            topRight: Radius.circular(isIOS ? 20 : 20),
          ),
        ),
        padding: EdgeInsets.only(
          top: isIOS ? 12 : 8,
          bottom: MediaQuery.of(context).padding.bottom + 16,
          left: 16,
          right: 16,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Handle bar (iOS)
            if (isIOS)
              Container(
                width: 40,
                height: 4,
                margin: const EdgeInsets.only(bottom: 16),
                decoration: BoxDecoration(
                  color: Colors.grey[400],
                  borderRadius: BorderRadius.circular(2),
                ),
              ),

            Text(
              'اختر مصدر الصورة',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w600,
                color: theme.textTheme.bodyLarge?.color,
              ),
            ),
            const SizedBox(height: 16),

            // Camera option
            _buildSourceOption(
              context,
              icon: Icons.camera_alt,
              label: 'التقاط صورة',
              subtitle: 'استخدم الكاميرا',
              onTap: () {
                Navigator.pop(context);
                _pickImage(ImageSource.camera);
              },
            ),
            const SizedBox(height: 12),

            // Gallery option
            _buildSourceOption(
              context,
              icon: Icons.photo_library,
              label: 'اختر من المعرض',
              subtitle: 'حدد صورة موجودة',
              onTap: () {
                Navigator.pop(context);
                _pickImage(ImageSource.gallery);
              },
            ),
            const SizedBox(height: 12),

            // Cancel button
            TextButton(
              onPressed: () {
                HapticFeedback.lightImpact();
                Navigator.pop(context);
              },
              style: TextButton.styleFrom(
                foregroundColor: Colors.red,
                padding: const EdgeInsets.symmetric(
                  vertical: 16,
                  horizontal: 24,
                ),
              ),
              child: const Text(
                'إلغاء',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = MobileUIUtils.isIOS;
    final theme = Theme.of(context);
    final avatarSize = isIOS ? 120.0 : 112.0;

    final displayImage = _getDisplayImage();

    return Stack(
          children: [
            // Avatar
            Container(
              width: avatarSize,
              height: avatarSize,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                boxShadow: MobileUIUtils.getElevation(2),
                border: isIOS
                    ? Border.all(
                        color: theme.dividerColor.withOpacity(0.2),
                        width: 2,
                      )
                    : null,
              ),
              child: ClipOval(
                child: displayImage != null && _previewImage == null
                    ? _buildImageWidget(displayImage, theme, avatarSize)
                    : _previewImage != null
                        ? Image.file(
                            _previewImage!,
                            fit: BoxFit.cover,
                          )
                        : _buildInitialsAvatar(theme, avatarSize),
              ),
            ),

            // Uploading overlay
            if (_isUploading || (widget.isUploading && _previewImage != null))
              Positioned.fill(
                child: Container(
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: Colors.black.withOpacity(0.6),
                  ),
                  child: const Center(
                    child: SizedBox(
                      width: 24,
                      height: 24,
                      child: CircularProgressIndicator(
                        strokeWidth: 3,
                        valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                      ),
                    ),
                  ),
                ),
              ),

            // Camera button
            if (!_isUploading && !widget.isUploading && _previewImage == null)
              Positioned(
                bottom: 0,
                right: 0,
                child: GestureDetector(
                  onTap: _showImageSourcePicker,
                  child: Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: theme.primaryColor,
                      boxShadow: MobileUIUtils.getElevation(3),
                      border: Border.all(
                        color: theme.scaffoldBackgroundColor,
                        width: 3,
                      ),
                    ),
                    child: Icon(
                      Icons.camera_alt,
                      color: Colors.white,
                      size: 20,
                    ),
                  ),
              ),
            ),
          ],
        );
  }

  Widget _buildImageWidget(String imageUrl, ThemeData theme, double size) {
    // Handle data URIs (base64 encoded images)
    if (imageUrl.startsWith('data:')) {
      try {
        // Extract base64 data from data URI
        final base64String = imageUrl.split(',')[1];
        final imageBytes = base64Decode(base64String);
        return Image.memory(
          imageBytes,
          fit: BoxFit.cover,
          errorBuilder: (context, error, stackTrace) {
            debugPrint('Failed to decode base64 image: $error');
            return _buildInitialsAvatar(theme, size);
          },
        );
      } catch (e) {
        debugPrint('Error parsing data URI: $e');
        return _buildInitialsAvatar(theme, size);
      }
    }

    // Handle network URLs
    return FutureBuilder<Map<String, String>>(
      future: ImageUrlUtils.getImageHeaders(),
      builder: (context, headersSnapshot) {
        return CachedNetworkImage(
          imageUrl: imageUrl,
          httpHeaders: headersSnapshot.data ?? {},
          fit: BoxFit.cover,
          placeholder: (context, url) => Container(
            color: theme.primaryColor.withOpacity(0.1),
            child: Center(
              child: CircularProgressIndicator(
                strokeWidth: 2,
                valueColor: AlwaysStoppedAnimation<Color>(
                  theme.primaryColor,
                ),
              ),
            ),
          ),
          errorWidget: (context, url, error) {
            debugPrint('Failed to load profile image: $url, error: $error');
            return _buildInitialsAvatar(theme, size);
          },
        );
      },
    );
  }

  Widget _buildInitialsAvatar(ThemeData theme, double size) {
    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            theme.primaryColor,
            theme.primaryColor.withOpacity(0.8),
          ],
        ),
      ),
      child: Center(
        child: Text(
          _getInitials(),
          style: TextStyle(
            fontSize: size * 0.3,
            fontWeight: FontWeight.bold,
            color: Colors.white,
          ),
        ),
      ),
    );
  }

  Widget _buildSourceOption(
    BuildContext context, {
    required IconData icon,
    required String label,
    required String subtitle,
    required VoidCallback onTap,
  }) {
    final theme = Theme.of(context);

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: () {
          HapticFeedback.selectionClick();
          onTap();
        },
        borderRadius:
            BorderRadius.circular(MobileUIUtils.getBorderRadius('lg')),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            border: Border.all(
              color: theme.dividerColor.withOpacity(0.2),
            ),
            borderRadius:
                BorderRadius.circular(MobileUIUtils.getBorderRadius('lg')),
          ),
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: theme.primaryColor.withOpacity(0.1),
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  icon,
                  color: theme.primaryColor,
                  size: 24,
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      label,
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: theme.textTheme.bodyLarge?.color,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      subtitle,
                      style: TextStyle(
                        fontSize: 14,
                        color:
                            theme.textTheme.bodyMedium?.color?.withOpacity(0.7),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
