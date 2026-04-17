import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../domain/models/owner_unit.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';

enum TenantPaymentStatus { paid, partial, pending, late }

class TenantPaymentInfo {
  final OwnerUnit unit;
  final TenantPaymentStatus paymentStatus;
  final double totalRentAmount;
  final double? paidAmount;

  const TenantPaymentInfo({
    required this.unit,
    required this.paymentStatus,
    required this.totalRentAmount,
    this.paidAmount,
  });
}

class TenantPaymentCard extends StatelessWidget {
  final TenantPaymentInfo info;
  final VoidCallback? onDetailsPressed;

  const TenantPaymentCard({
    super.key,
    required this.info,
    this.onDetailsPressed,
  });

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: 'د.ع',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount);
  }

  _StatusConfig _paymentStatusConfig(TenantPaymentStatus status) {
    switch (status) {
      case TenantPaymentStatus.paid:
        return _StatusConfig(
          label: 'مدفوع',
          color: OwnerColors.lightSuccess,
          icon: Icons.check_circle_rounded,
        );
      case TenantPaymentStatus.partial:
        return _StatusConfig(
          label: 'جزئي',
          color: OwnerColors.lightAccent,
          icon: Icons.pending_rounded,
        );
      case TenantPaymentStatus.pending:
        return _StatusConfig(
          label: 'قيد الانتظار',
          color: OwnerColors.lightPrimary,
          icon: Icons.hourglass_bottom_rounded,
        );
      case TenantPaymentStatus.late:
        return _StatusConfig(
          label: 'متأخر',
          color: OwnerColors.lightError,
          icon: Icons.error_outline_rounded,
        );
    }
  }

  _StatusConfig _leaseStatusConfig(String status) {
    switch (status.toLowerCase()) {
      case 'active':
        return _StatusConfig(
          label: 'نشط',
          color: OwnerColors.lightSuccess,
          icon: Icons.circle,
        );
      case 'terminated':
        return _StatusConfig(
          label: 'منهي',
          color: OwnerColors.lightError,
          icon: Icons.circle,
        );
      case 'expired':
        return _StatusConfig(
          label: 'منتهي',
          color: OwnerColors.lightAccent,
          icon: Icons.circle,
        );
      case 'pending':
        return _StatusConfig(
          label: 'معلق',
          color: OwnerColors.lightPrimary,
          icon: Icons.circle,
        );
      default:
        return _StatusConfig(
          label: status,
          color: OwnerColors.lightHint,
          icon: Icons.circle,
        );
    }
  }

  Widget _buildAvatar(Renter renter) {
    Uint8List? imageBytes;
    if (renter.profilePicture != null && renter.profilePicture!.isNotEmpty) {
      try {
        imageBytes = base64Decode(renter.profilePicture!);
      } catch (_) {
        imageBytes = null;
      }
    }

    if (imageBytes != null) {
      return CircleAvatar(
        radius: 22,
        backgroundImage: MemoryImage(imageBytes),
        backgroundColor: OwnerColors.lightPrimary.withOpacity(0.1),
      );
    }

    final initials = renter.name.isNotEmpty
        ? renter.name.trim().split(' ').take(2).map((w) => w.isNotEmpty ? w[0] : '').join()
        : '؟';

    return Container(
      width: 44,
      height: 44,
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [OwnerColors.lightPrimary, OwnerColors.lightSecondary],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        shape: BoxShape.circle,
        boxShadow: OwnerShadows.sm,
      ),
      child: Center(
        child: Text(
          initials,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 15,
            fontWeight: FontWeight.bold,
            height: 1,
          ),
        ),
      ),
    );
  }

  Widget _buildStatusPill(_StatusConfig config, {bool small = false}) {
    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: small ? 6 : 8,
        vertical: small ? 2 : 3,
      ),
      decoration: BoxDecoration(
        color: config.color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(OwnerRadii.full),
        border: Border.all(color: config.color.withOpacity(0.3), width: 1),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(config.icon, size: small ? 8 : 10, color: config.color),
          const SizedBox(width: 4),
          Text(
            config.label,
            style: TextStyle(
              fontSize: small ? 9 : 11,
              fontWeight: FontWeight.w600,
              color: config.color,
              height: 1.2,
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final unit = info.unit;
    final renter = unit.renter!;
    final lease = unit.lease!;

    final paymentCfg = _paymentStatusConfig(info.paymentStatus);
    final leaseCfg = _leaseStatusConfig(lease.status);

    return Container(
      margin: const EdgeInsets.only(bottom: OwnerSpacing.sm),
      decoration: BoxDecoration(
        color: OwnerColors.lightSurface,
        borderRadius: OwnerRadii.mdRadius,
        boxShadow: OwnerShadows.sm,
        border: Border.all(
          color: OwnerColors.lightDivider,
          width: 1,
        ),
      ),
      child: Padding(
        padding: const EdgeInsets.all(OwnerSpacing.md),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Row 1: Avatar + Name + Lease badge
            Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                _buildAvatar(renter),
                const SizedBox(width: OwnerSpacing.sm),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Flexible(
                            child: Text(
                              renter.name,
                              style: const TextStyle(
                                fontSize: 15,
                                fontWeight: FontWeight.w700,
                                color: OwnerColors.lightPrimaryText,
                                height: 1.25,
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          const SizedBox(width: OwnerSpacing.xs),
                          _buildStatusPill(leaseCfg, small: true),
                        ],
                      ),
                      const SizedBox(height: 2),
                      Text(
                        'وحدة ${unit.unitDisplayName ?? unit.unitNumber} · الطابق ${unit.floorNumber} · ${unit.unitTypeAr}',
                        style: const TextStyle(
                          fontSize: 12,
                          color: OwnerColors.lightSecondaryText,
                          height: 1.3,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
              ],
            ),

            const SizedBox(height: OwnerSpacing.sm),
            const Divider(color: OwnerColors.lightDivider, height: 1),
            const SizedBox(height: OwnerSpacing.sm),

            // Row 2: Amount + Payment status + Details button
            Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                // Amount block
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'إجمالي الإيجار',
                        style: TextStyle(
                          fontSize: 11,
                          color: OwnerColors.lightSecondaryText,
                          height: 1.2,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        _formatCurrency(info.totalRentAmount),
                        style: const TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w800,
                          color: OwnerColors.lightPrimaryText,
                          height: 1.1,
                          letterSpacing: -0.3,
                        ),
                      ),
                      if (lease.servicesFee != null && lease.servicesFee! > 0) ...[
                        const SizedBox(height: 2),
                        Text(
                          'يشمل رسوم الخدمات ${_formatCurrency(lease.servicesFee!)}',
                          style: const TextStyle(
                            fontSize: 10,
                            color: OwnerColors.lightHint,
                            height: 1.2,
                          ),
                        ),
                      ],
                      if (info.paidAmount != null && info.paymentStatus == TenantPaymentStatus.partial) ...[
                        const SizedBox(height: 2),
                        Text(
                          'المدفوع: ${_formatCurrency(info.paidAmount!)}',
                          style: const TextStyle(
                            fontSize: 11,
                            color: OwnerColors.lightAccent,
                            fontWeight: FontWeight.w600,
                            height: 1.2,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                const SizedBox(width: OwnerSpacing.sm),
                // Right side: payment status + details button
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    _buildStatusPill(paymentCfg),
                    const SizedBox(height: OwnerSpacing.sm),
                    OutlinedButton(
                      onPressed: onDetailsPressed,
                      style: OutlinedButton.styleFrom(
                        foregroundColor: OwnerColors.lightPrimary,
                        side: const BorderSide(
                          color: OwnerColors.lightPrimary,
                          width: 1.2,
                        ),
                        padding: const EdgeInsets.symmetric(
                          horizontal: OwnerSpacing.sm,
                          vertical: 6,
                        ),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(OwnerRadii.sm),
                        ),
                        minimumSize: Size.zero,
                        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      ),
                      child: const Text(
                        'تفاصيل',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _StatusConfig {
  final String label;
  final Color color;
  final IconData icon;
  const _StatusConfig({
    required this.label,
    required this.color,
    required this.icon,
  });
}
