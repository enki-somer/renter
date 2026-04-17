import 'package:flutter/material.dart';

import 'owner_tab_design.dart';

/// Small label + value pair used in expense/receipts hero cards.
class OwnerHeroSubStat extends StatelessWidget {
  const OwnerHeroSubStat({
    super.key,
    required this.label,
    required this.value,
    required this.isLoading,
  });

  final String label;
  final String value;
  final bool isLoading;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.center,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(
          label,
          style: ownerTabTajawal(
            size: 10,
            weight: FontWeight.w600,
            color: Colors.white.withOpacity(0.70),
          ),
        ),
        const SizedBox(height: 2),
        if (isLoading)
          Container(
            width: 80,
            height: 20,
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.15),
              borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
            ),
          )
        else
          Text(
            value,
            style: ownerTabCairo(
              size: 15,
              weight: FontWeight.w600,
              color: Colors.white,
            ),
          ),
      ],
    );
  }
}
