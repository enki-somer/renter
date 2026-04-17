import 'dart:convert';

import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';

import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_layout.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';

import 'owner_tab_design.dart';

/// Top bar: profile (avatar + name) and notifications, aligned for RTL owner screens.
class ProfileTopBar extends StatelessWidget {
  const ProfileTopBar({
    super.key,
    required this.ownerName,
    this.avatarUrl,
    required this.notificationCount,
    required this.onProfileTap,
    required this.onNotificationTap,
  });

  final String? ownerName;
  final String? avatarUrl;
  final int notificationCount;
  final VoidCallback onProfileTap;
  final VoidCallback onNotificationTap;

  @override
  Widget build(BuildContext context) {
    final resolved = ImageUrlUtils.getImageUrl(avatarUrl);
    final displayName = ownerName?.trim().isNotEmpty == true ? ownerName! : '—';

    return Material(
      color: AppColors.lightBackground,
      child: Padding(
        padding: EdgeInsets.fromLTRB(
          AppSpacing.lg,
          MediaQuery.paddingOf(context).top + AppSpacing.sm,
          AppSpacing.lg,
          AppSpacing.md,
        ),
        child: Row(
          children: [
            GestureDetector(
              onTap: onProfileTap,
              behavior: HitTestBehavior.opaque,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  _Avatar(url: resolved),
                  const SizedBox(width: AppSpacing.sm),
                  Flexible(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          'مرحباً',
                          style: ownerTabTajawal(
                            size: 12,
                            weight: FontWeight.w500,
                            color: OwnerTabDesign.secondText,
                          ),
                        ),
                        Text(
                          displayName,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: ownerTabCairo(
                            size: 16,
                            weight: FontWeight.w700,
                            color: OwnerTabDesign.primaryText,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const Spacer(),
            Stack(
              clipBehavior: Clip.none,
              children: [
                IconButton(
                  onPressed: onNotificationTap,
                  icon: Icon(
                    Icons.notifications_outlined,
                    color: OwnerTabDesign.primaryText,
                    size: 26,
                  ),
                ),
                if (notificationCount > 0)
                  Positioned(
                    right: 8,
                    top: 6,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                      decoration: BoxDecoration(
                        color: OwnerTabDesign.accentExpense,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      constraints: const BoxConstraints(minWidth: 18, minHeight: 18),
                      child: Text(
                        notificationCount > 99 ? '99+' : '$notificationCount',
                        textAlign: TextAlign.center,
                        style: ownerTabCairo(
                          size: 10,
                          weight: FontWeight.w700,
                          color: Colors.white,
                          height: 1,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _Avatar extends StatelessWidget {
  const _Avatar({this.url});

  final String? url;

  @override
  Widget build(BuildContext context) {
    const radius = 22.0;
    if (url == null || url!.isEmpty) {
      return CircleAvatar(
        radius: radius,
        backgroundColor: OwnerTabDesign.divider,
        child: Icon(Icons.person_rounded, color: OwnerTabDesign.secondText, size: 26),
      );
    }
    if (url!.startsWith('data:')) {
      try {
        final comma = url!.indexOf(',');
        final b64 = comma >= 0 ? url!.substring(comma + 1) : '';
        final bytes = base64Decode(b64);
        return CircleAvatar(
          radius: radius,
          backgroundImage: MemoryImage(bytes),
        );
      } catch (_) {
        return CircleAvatar(
          radius: radius,
          backgroundColor: OwnerTabDesign.divider,
          child: Icon(Icons.person_rounded, color: OwnerTabDesign.secondText, size: 26),
        );
      }
    }
    return CircleAvatar(
      radius: radius,
      backgroundColor: OwnerTabDesign.divider,
      child: ClipOval(
        child: FutureBuilder<Map<String, String>>(
          future: ImageUrlUtils.getImageHeaders(),
          builder: (context, snap) {
            final headers = snap.data ?? {};
            return CachedNetworkImage(
              imageUrl: url!,
              width: radius * 2,
              height: radius * 2,
              fit: BoxFit.cover,
              httpHeaders: headers.isEmpty ? null : headers,
              placeholder: (_, __) => Icon(Icons.person_rounded, color: OwnerTabDesign.secondText),
              errorWidget: (_, __, ___) =>
                  Icon(Icons.person_rounded, color: OwnerTabDesign.secondText),
            );
          },
        ),
      ),
    );
  }
}
