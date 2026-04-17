import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';

typedef PaymentFilterType = String; // 'all' | 'completed' | 'pending'

class PaymentFilterTabs extends StatelessWidget {
  final PaymentFilterType activeFilter;
  final Function(PaymentFilterType) onFilterChange;
  final Map<PaymentFilterType, int> counts;

  const PaymentFilterTabs({
    super.key,
    required this.activeFilter,
    required this.onFilterChange,
    required this.counts,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = MobileUIUtils.isIOS;
    final theme = Theme.of(context);

    final filters = [
      {'id': 'all', 'label': 'الكل', 'count': counts['all'] ?? 0},
      {'id': 'completed', 'label': 'مكتمل', 'count': counts['completed'] ?? 0},
      {'id': 'pending', 'label': 'معلق', 'count': counts['pending'] ?? 0},
    ];

    if (isIOS) {
      return _buildIOSSegmentedControl(context, filters);
    } else {
      return _buildAndroidSegmentedControl(context, theme, filters);
    }
  }

  Widget _buildIOSSegmentedControl(
      BuildContext context, List<Map<String, dynamic>> filters) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: CupertinoSlidingSegmentedControl<PaymentFilterType>(
        groupValue: activeFilter,
        onValueChanged: (value) {
          if (value != null) {
            HapticFeedback.mediumImpact();
            onFilterChange(value);
          }
        },
        children: {
          for (var filter in filters)
            filter['id'] as PaymentFilterType: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    filter['label'] as String,
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  if (filter['count'] as int > 0) ...[
                    const SizedBox(height: 2),
                    Text(
                      (filter['count'] as int).toString(),
                      style: TextStyle(
                        fontSize: 10,
                        color: Colors.grey[600],
                      ),
                    ),
                  ],
                ],
              ),
            ),
        },
        backgroundColor: Colors.grey[100]!.withOpacity(0.8),
        thumbColor: Colors.white,
      ),
    );
  }

  Widget _buildAndroidSegmentedControl(
    BuildContext context,
    ThemeData theme,
    List<Map<String, dynamic>> filters,
  ) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Container(
        padding: const EdgeInsets.all(4),
        decoration: BoxDecoration(
          color: Colors.grey[100],
          borderRadius: BorderRadius.circular(
            MobileUIUtils.getBorderRadius('md'),
          ),
        ),
        child: Row(
          children: filters.asMap().entries.map((entry) {
            final filter = entry.value;
            final filterId = filter['id'] as PaymentFilterType;
            final isActive = activeFilter == filterId;
            final label = filter['label'] as String;
            final count = filter['count'] as int;

            return Expanded(
              child: GestureDetector(
                onTap: () {
                  HapticFeedback.mediumImpact();
                  onFilterChange(filterId);
                },
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  curve: Curves.easeInOut,
                  padding: const EdgeInsets.symmetric(vertical: 10),
                  decoration: BoxDecoration(
                    color: isActive ? Colors.white : Colors.transparent,
                    borderRadius: BorderRadius.circular(
                      MobileUIUtils.getBorderRadius('md'),
                    ),
                    boxShadow: isActive ? MobileUIUtils.getElevation(1) : [],
                    border:
                        isActive ? Border.all(color: Colors.grey[200]!) : null,
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        label,
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                          color: isActive ? Colors.grey[900] : Colors.grey[600],
                        ),
                      ),
                      if (count > 0) ...[
                        const SizedBox(height: 2),
                        Text(
                          count.toString(),
                          style: TextStyle(
                            fontSize: 10,
                            color:
                                isActive ? Colors.grey[700] : Colors.grey[500],
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            );
          }).toList(),
        ),
      ),
    );
  }
}
