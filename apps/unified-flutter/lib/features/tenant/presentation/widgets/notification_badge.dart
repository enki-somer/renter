import 'package:flutter/material.dart';
import 'dart:io';

class NotificationBadge extends StatelessWidget {
  final int count;
  final bool isIOS;

  const NotificationBadge({
    super.key,
    required this.count,
    this.isIOS = false,
  });

  @override
  Widget build(BuildContext context) {
    if (count == 0) return const SizedBox.shrink();

    final displayCount = count > 99 ? '99+' : count.toString();
    final platform = Platform.isIOS ? true : (isIOS ? true : false);

    if (platform) {
      // iOS-style badge
      return Positioned(
        top: -1,
        left: -1,
        child: Container(
          constraints: const BoxConstraints(
            minWidth: 20,
            minHeight: 20,
          ),
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFFEF4444), Color(0xFFDC2626)],
            ),
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: Colors.white,
              width: 2,
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.2),
                blurRadius: 4,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: Text(
            displayCount,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 11,
              fontWeight: FontWeight.bold,
            ),
            textAlign: TextAlign.center,
          ),
        ),
      );
    } else {
      // Android-style badge
      if (count == 1) {
        return Positioned(
          top: 0,
          left: 0,
          child: Container(
            width: 12,
            height: 12,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [Color(0xFFEF4444), Color(0xFFDC2626)],
              ),
              shape: BoxShape.circle,
              border: Border.all(
                color: Colors.white,
                width: 2,
              ),
            ),
          ),
        );
      }
      return Positioned(
        top: -1,
        left: -1,
        child: Container(
          constraints: const BoxConstraints(
            minWidth: 18,
            minHeight: 18,
          ),
          padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFFEF4444), Color(0xFFDC2626)],
            ),
            shape: BoxShape.circle,
            border: Border.all(
              color: Colors.white,
              width: 2,
            ),
          ),
          child: Text(
            displayCount,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 10,
              fontWeight: FontWeight.bold,
            ),
            textAlign: TextAlign.center,
          ),
        ),
      );
    }
  }
}

