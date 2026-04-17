import 'package:flutter/material.dart';
import 'package:photo_view/photo_view.dart';
import 'package:share_plus/share_plus.dart';
import 'package:almalakya_mobile/core/storage/secure_storage.dart';

class ImageViewer extends StatelessWidget {
  final String imageUrl;
  final String? alt;
  final VoidCallback onClose;
  final SecureStorage _storage = SecureStorage();

  ImageViewer({
    super.key,
    required this.imageUrl,
    this.alt,
    required this.onClose,
  });

  Future<void> _shareImage() async {
    try {
      await Share.share(imageUrl);
    } catch (e) {
      // Share failed, ignore
    }
  }

  Future<Map<String, String>> _getImageHeaders() async {
    // Token is now included in URL query parameter, no headers needed
    return {};
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.close, color: Colors.white),
          onPressed: onClose,
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.share, color: Colors.white),
            onPressed: _shareImage,
          ),
        ],
      ),
      body: FutureBuilder<Map<String, String>>(
        future: _getImageHeaders(),
        builder: (context, snapshot) {
          final headers = snapshot.data ?? {};
          return PhotoView(
            imageProvider: NetworkImage(imageUrl, headers: headers),
        minScale: PhotoViewComputedScale.contained,
        maxScale: PhotoViewComputedScale.covered * 2,
        backgroundDecoration: const BoxDecoration(
          color: Colors.black,
        ),
        loadingBuilder: (context, event) => Center(
          child: CircularProgressIndicator(
            value: event == null || event.expectedTotalBytes == null
                ? null
                : event.cumulativeBytesLoaded / event.expectedTotalBytes!,
          ),
        ),
            errorBuilder: (context, error, stackTrace) {
              debugPrint('PhotoView error: $error');
              debugPrint('Headers used: $headers');
              return Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.error_outline, color: Colors.white, size: 48),
                    const SizedBox(height: 16),
                    const Text(
                      'فشل تحميل الصورة',
                      style: TextStyle(color: Colors.white),
                    ),
                    const SizedBox(height: 8),
                    TextButton(
                      onPressed: onClose,
                      child: const Text('إغلاق'),
                    ),
                  ],
                ),
              );
            },
          );
        },
      ),
    );
  }
}
