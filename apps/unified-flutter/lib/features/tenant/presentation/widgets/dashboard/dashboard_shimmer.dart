import 'package:flutter/material.dart';
import 'package:almalakya_mobile/shared/widgets/shimmer_loading.dart';
import 'dart:io';

class DashboardShimmer extends StatelessWidget {
  const DashboardShimmer({super.key});

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;

    return CustomScrollView(
      physics: isIOS ? const BouncingScrollPhysics() : const ClampingScrollPhysics(),
      slivers: [
        // Top App Bar Shimmer
        SliverToBoxAdapter(
          child: Container(
            padding: EdgeInsets.symmetric(
              horizontal: 16,
              vertical: isIOS ? 12 : 16,
            ),
            child: Row(
              children: [
                ShimmerLoading.circular(size: 48),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      ShimmerLoading.rectangle(
                        width: 100,
                        height: 16,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      const SizedBox(height: 8),
                      ShimmerLoading.rectangle(
                        width: 150,
                        height: 20,
                        borderRadius: BorderRadius.circular(10),
                      ),
                    ],
                  ),
                ),
                ShimmerLoading.rectangle(
                  width: 40,
                  height: 40,
                  borderRadius: BorderRadius.circular(isIOS ? 10 : 12),
                ),
                const SizedBox(width: 8),
                ShimmerLoading.rectangle(
                  width: 40,
                  height: 40,
                  borderRadius: BorderRadius.circular(isIOS ? 10 : 12),
                ),
              ],
            ),
          ),
        ),
        // Content Shimmer
        SliverPadding(
          padding: const EdgeInsets.all(16),
          sliver: SliverList(
            delegate: SliverChildListDelegate([
              // Unit Info Card
              ShimmerCard(height: 140),
              const SizedBox(height: 16),
              // Contract Card
              ShimmerCard(height: 100),
              const SizedBox(height: 16),
              // Payment Cards
              Row(
                children: [
                  Expanded(
                    child: ShimmerCard(height: 120),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: ShimmerCard(height: 120),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              // Activity Section Header
              ShimmerLoading.rectangle(
                width: 120,
                height: 24,
                borderRadius: BorderRadius.circular(isIOS ? 10 : 12),
              ),
              const SizedBox(height: 16),
              // Activity Items
              ShimmerCard(height: 80),
              const SizedBox(height: 12),
              ShimmerCard(height: 80),
              const SizedBox(height: 12),
              ShimmerCard(height: 80),
            ]),
          ),
        ),
      ],
    );
  }
}
