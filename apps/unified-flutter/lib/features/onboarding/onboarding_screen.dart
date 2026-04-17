import 'dart:io';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/features/onboarding/onboarding_storage.dart';
import 'package:almalakya_mobile/features/onboarding/widgets/onboarding_page_one.dart';
import 'package:almalakya_mobile/features/onboarding/widgets/onboarding_page_two.dart';
import 'package:almalakya_mobile/features/onboarding/widgets/onboarding_page_three.dart';
import 'package:almalakya_mobile/features/onboarding/widgets/onboarding_page_four.dart';
import 'package:almalakya_mobile/features/onboarding/widgets/page_indicator.dart';
import 'package:almalakya_mobile/features/onboarding/widgets/skip_button.dart';
import 'package:almalakya_mobile/features/onboarding/widgets/onboarding_button.dart';
import 'package:almalakya_mobile/features/onboarding/onboarding_content.dart';

/// Main onboarding screen with RTL PageView
///
/// Technical Note: Lottie Implementation
/// Package used: lottie ^3.1.3
///
/// The original .lottie files (dotLottie format) are ZIP archives containing JSON.
/// Flutter's lottie package works best with extracted JSON files, so we extracted
/// the animation JSON from each .lottie file to avoid parsing errors.
/// This maintains full animation quality without downgrading to GIF or other formats.
class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final PageController _pageController = PageController();
  int _currentPage = 0;
  final int _totalPages = 4;
  bool _hasSeenAllPages = false;
  late final VoidCallback _pageChangedListener;

  @override
  void initState() {
    super.initState();
    _pageChangedListener = () {
      _onPageChanged();
    };
    _pageController.addListener(_pageChangedListener);
  }

  @override
  void dispose() {
    _pageController.removeListener(_pageChangedListener);
    _pageController.dispose();
    super.dispose();
  }

  Future<void> _onPageChanged() async {
    final page = _pageController.page?.round() ?? 0;
    if (page != _currentPage) {
      setState(() {
        _currentPage = page;
      });
      // If user swipes to the last page, mark onboarding as completed
      // (so it won't show again) but don't navigate yet
      if (page == _totalPages - 1 && !_hasSeenAllPages) {
        _hasSeenAllPages = true;
        await OnboardingStorage.markOnboardingCompleted();
      }
    }
  }

  Future<void> _goToNextPage() async {
    if (_currentPage < _totalPages - 1) {
      await _pageController.animateToPage(
        _currentPage + 1,
        duration: const Duration(milliseconds: 400),
        curve: Curves.fastOutSlowIn,
      );
    } else {
      // Ensure onboarding is marked as completed before navigating
      if (!_hasSeenAllPages) {
        _hasSeenAllPages = true;
        await OnboardingStorage.markOnboardingCompleted();
      }
      await _navigateToLogin();
    }
  }

  Future<void> _skipToLastPage() async {
    await _pageController.animateToPage(
      _totalPages - 1,
      duration: const Duration(milliseconds: 400),
      curve: Curves.fastOutSlowIn,
    );
    // Mark as completed when skipping to last page
    if (!_hasSeenAllPages) {
      _hasSeenAllPages = true;
      await OnboardingStorage.markOnboardingCompleted();
    }
  }

  Future<void> _navigateToLogin() async {
    // Ensure onboarding is marked before navigation
    if (!_hasSeenAllPages) {
      _hasSeenAllPages = true;
      await OnboardingStorage.markOnboardingCompleted();
    }
    if (mounted) {
      // Navigate to login page - redirect logic will handle if user is already logged in
      context.go('/login');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: AppColors.lightBackground,
        body: Stack(
          children: [
            // PageView
            PageView(
              controller: _pageController,
              physics: Platform.isIOS
                  ? const BouncingScrollPhysics()
                  : const ClampingScrollPhysics(),
              children: [
                OnboardingPageOne(onNext: _goToNextPage),
                const OnboardingPageTwo(),
                const OnboardingPageThree(),
                const OnboardingPageFour(),
              ],
            ),
            // Skip button (pages 2-4)
            if (_currentPage > 0 && _currentPage < _totalPages - 1)
              Positioned(
                top: 0,
                right: 0,
                child: SafeArea(
                  child: SkipButton(onPressed: _skipToLastPage),
                ),
              ),
            // Bottom controls (pages 2-4)
            if (_currentPage > 0)
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                child: SafeArea(
                  child: AnimatedOpacity(
                    opacity: _currentPage > 0 ? 1.0 : 0.0,
                    duration: const Duration(milliseconds: 300),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 32,
                        vertical: 24,
                      ),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          // Page indicator (only on pages 2-3)
                          if (_currentPage < _totalPages - 1) ...[
                            PageIndicator(
                              currentPage: _currentPage - 1,
                              pageCount: _totalPages - 1,
                            ),
                            const SizedBox(height: 32),
                          ],
                          // Primary button
                          OnboardingButton(
                            text: _currentPage == _totalPages - 1
                                ? OnboardingContent.ctaLogin
                                : OnboardingContent.ctaNext,
                            onPressed: _goToNextPage,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
