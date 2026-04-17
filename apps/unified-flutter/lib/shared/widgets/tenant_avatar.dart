import 'dart:convert';
import 'dart:typed_data';

import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/features/common/data/models/renter.dart';

/// Avatar that displays tenant profile picture from [Renter.profilePicture].
/// Supports base64 data URLs (API format) and http/https URLs.
/// Falls back to initial letter when no image.
class TenantAvatar extends StatelessWidget {
  const TenantAvatar({
    super.key,
    required this.renter,
    this.radius = 22,
    this.backgroundColor,
    this.foregroundColor,
  });

  final Renter? renter;
  final double radius;
  final Color? backgroundColor;
  final Color? foregroundColor;

  static Uint8List? _profilePictureBytes(Renter? r) {
    if (r == null || r.profilePicture == null || r.profilePicture!.isEmpty) return null;
    final raw = r.profilePicture!;
    final String base64;
    if (raw.startsWith('data:')) {
      final idx = raw.indexOf('base64,');
      if (idx == -1) return null;
      base64 = raw.substring(idx + 7).replaceAll(RegExp(r'\s'), '');
    } else if (raw.startsWith('http://') || raw.startsWith('https://')) {
      return null;
    } else {
      base64 = raw.replaceAll(RegExp(r'\s'), '');
    }
    try {
      return base64Decode(base64);
    } catch (_) {
      return null;
    }
  }

  static String? _resolveProfilePictureUrl(String? s) {
    if (s == null || s.isEmpty) return null;
    if (s.startsWith('data:')) return null;
    return ImageUrlUtils.getImageUrl(s);
  }

  @override
  Widget build(BuildContext context) {
    final name = renter?.name ?? '';
    final initial = name.isNotEmpty ? name.substring(0, 1).toUpperCase() : '?';
    final bytes = _profilePictureBytes(renter);
    final url = _resolveProfilePictureUrl(renter?.profilePicture);
    final fallback = _InitialFallback(
      initial: initial,
      radius: radius,
      color: foregroundColor ?? Theme.of(context).colorScheme.onSurfaceVariant,
    );

    return CircleAvatar(
      radius: radius,
      backgroundColor: backgroundColor ?? Theme.of(context).colorScheme.surfaceContainerHighest,
      child: bytes != null
          ? ClipOval(
              child: Image.memory(
                bytes,
                fit: BoxFit.cover,
                width: radius * 2,
                height: radius * 2,
                errorBuilder: (_, __, ___) => fallback,
              ),
            )
          : url != null
              ? ClipOval(
                  child: CachedNetworkImage(
                    imageUrl: url,
                    fit: BoxFit.cover,
                    width: radius * 2,
                    height: radius * 2,
                    placeholder: (_, __) => fallback,
                    errorWidget: (_, __, ___) => fallback,
                  ),
                )
              : fallback,
    );
  }
}

class _InitialFallback extends StatelessWidget {
  const _InitialFallback({required this.initial, required this.radius, required this.color});

  final String initial;
  final double radius;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: radius * 2,
      height: radius * 2,
      child: Center(
        child: Text(
          initial,
          style: TextStyle(
            color: color,
            fontWeight: FontWeight.w700,
            fontSize: radius * 0.6,
          ),
        ),
      ),
    );
  }
}
