import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:haptic_feedback/haptic_feedback.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_text_styles.dart';
import 'package:almalakya_mobile/core/constants/strings.dart';
import 'package:almalakya_mobile/core/validators/login_validators.dart';
import 'package:almalakya_mobile/core/auth/auth_provider.dart';
import 'package:almalakya_mobile/shared/widgets/common/logo_header.dart';
import 'package:almalakya_mobile/shared/widgets/platform_adaptive.dart';
import 'package:almalakya_mobile/features/auth/presentation/widgets/login/login_text_field.dart';
import 'package:almalakya_mobile/features/auth/presentation/widgets/login/login_button.dart';
import 'package:almalakya_mobile/features/auth/presentation/widgets/login/login_banner.dart';
import 'package:almalakya_mobile/features/auth/presentation/widgets/login/login_form_card.dart';

/// Production-grade login screen with Arabic RTL support and platform-adaptive behaviors
class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen>
    with TickerProviderStateMixin {
  // Form & Controllers
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _emailFocusNode = FocusNode();
  final _passwordFocusNode = FocusNode();

  // State
  bool _obscurePassword = true;
  AutovalidateMode _autovalidateMode = AutovalidateMode.disabled;

  // Animation controllers
  late AnimationController _entranceController;
  late Animation<double> _logoFadeAnimation;
  late Animation<double> _logoScaleAnimation;
  late Animation<double> _titleFadeAnimation;
  late Animation<Offset> _titleSlideAnimation;
  late Animation<double> _formFadeAnimation;
  late Animation<Offset> _formSlideAnimation;

  @override
  void initState() {
    super.initState();

    // Initialize entrance animations
    _entranceController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 800),
    );

    // Logo animations (0-300ms)
    _logoFadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.0, 0.375, curve: Curves.easeOut),
      ),
    );

    _logoScaleAnimation = Tween<double>(begin: 0.8, end: 1.0).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.0, 0.375, curve: Curves.easeOutBack),
      ),
    );

    // Title animations (100-400ms)
    _titleFadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.125, 0.5, curve: Curves.easeOut),
      ),
    );

    _titleSlideAnimation = Tween<Offset>(
      begin: const Offset(0, 0.5),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.125, 0.5, curve: Curves.easeOutCubic),
      ),
    );

    // Form animations (200-500ms)
    _formFadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.25, 0.625, curve: Curves.easeOut),
      ),
    );

    _formSlideAnimation = Tween<Offset>(
      begin: const Offset(0, 0.8),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(
        parent: _entranceController,
        curve: const Interval(0.25, 0.625, curve: Curves.easeOutCubic),
      ),
    );

    // Start entrance animation
    _entranceController.forward();
  }

  @override
  void dispose() {
    _entranceController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _emailFocusNode.dispose();
    _passwordFocusNode.dispose();
    super.dispose();
  }

  /// Handle login submission
  Future<void> _handleLogin() async {
    // Validate form
    if (!_formKey.currentState!.validate()) {
      // Enable live validation after first failed attempt
      setState(() {
        _autovalidateMode = AutovalidateMode.onUserInteraction;
      });

      // Trigger error haptic
      await Haptics.vibrate(HapticsType.warning);
      return;
    }

    // Dismiss keyboard
    FocusScope.of(context).unfocus();

    try {
      // Submit through auth provider
      await ref.read(authStateProvider.notifier).login(
            _emailController.text.trim(),
            _passwordController.text,
          );

      // Success haptic
      await Haptics.vibrate(HapticsType.light);

      if (mounted) {
        final role = ref.read(authStateProvider).user?.role ?? '';
        if (role == 'owner') {
          context.go('/owner');
        } else if (role == 'collector') {
          context.go('/collector/home');
        } else {
          context.go('/tenant');
        }
      }
    } catch (e) {
      // Failure haptic
      await Haptics.vibrate(
        context.isIOS ? HapticsType.heavy : HapticsType.medium,
      );
      // Error will be shown via authStateProvider.error
    }
  }

  /// Toggle password visibility
  void _togglePasswordVisibility() {
    setState(() {
      _obscurePassword = !_obscurePassword;
    });
  }

  /// Map error message to Arabic
  String _mapErrorToArabic(String error) {
    final errorLower = error.toLowerCase();

    if (errorLower.contains('invalid') ||
        errorLower.contains('wrong') ||
        errorLower.contains('incorrect') ||
        errorLower.contains('credentials')) {
      return LoginStrings.invalidCredentials;
    } else if (errorLower.contains('locked') ||
        errorLower.contains('blocked') ||
        errorLower.contains('suspended')) {
      return LoginStrings.accountLocked;
    } else if (errorLower.contains('network') ||
        errorLower.contains('connection') ||
        errorLower.contains('internet')) {
      return LoginStrings.networkError;
    } else if (errorLower.contains('timeout')) {
      return LoginStrings.timeoutError;
    } else if (errorLower.contains('server') ||
        errorLower.contains('500') ||
        errorLower.contains('503')) {
      return LoginStrings.serverError;
    }

    return LoginStrings.unknownError;
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authStateProvider);
    final size = MediaQuery.of(context).size;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      backgroundColor:
          isDark ? AppColors.darkBackground : AppColors.lightBackground,
      body: Stack(
        children: [
          // Background gradient (subtle, light theme only)
          if (!isDark)
            Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    AppColors.lightBackgroundGradientStart,
                    AppColors.lightBackgroundGradientEnd,
                  ],
                ),
              ),
            ),

          // Main content
          SafeArea(
            child: SingleChildScrollView(
              physics: PlatformAdaptive.scrollPhysics,
              padding: EdgeInsets.symmetric(
                horizontal: size.width < 360 ? 16 : 24,
              ),
              child: Form(
                key: _formKey,
                autovalidateMode: _autovalidateMode,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    SizedBox(height: size.height * 0.06),

                    // Animated Logo
                    FadeTransition(
                      opacity: _logoFadeAnimation,
                      child: ScaleTransition(
                        scale: _logoScaleAnimation,
                        child: LogoHeader(
                          size: size.width < 360 ? 60 : 80,
                        ),
                      ),
                    ),

                    SizedBox(height: size.height * 0.04),

                    // Animated Title Section
                    FadeTransition(
                      opacity: _titleFadeAnimation,
                      child: SlideTransition(
                        position: _titleSlideAnimation,
                        child: Column(
                          children: [
                            Text(
                              LoginStrings.welcomeBack,
                              style: AppTextStyles.displayLarge(
                                color: isDark
                                    ? AppColors.darkTextPrimary
                                    : AppColors.lightTextPrimary,
                              ).copyWith(
                                fontSize: size.width < 360 ? 28 : 32,
                              ),
                              textAlign: TextAlign.center,
                              textDirection: TextDirection.rtl,
                            ),
                            const SizedBox(height: 4),
                            Text(
                              LoginStrings.appBranding,
                              style: AppTextStyles.headlineMedium(
                                color: isDark
                                    ? AppColors.darkTextSecondary
                                    : AppColors.lightTextSecondary,
                              ).copyWith(
                                fontSize: size.width < 360 ? 14 : 16,
                              ),
                              textAlign: TextAlign.center,
                              textDirection: TextDirection.rtl,
                            ),
                            const SizedBox(height: 8),
                            Text(
                              LoginStrings.loginToContinue,
                              style: AppTextStyles.headlineMedium(
                                color: isDark
                                    ? AppColors.darkTextSecondary
                                    : AppColors.lightTextSecondary,
                              ),
                              textAlign: TextAlign.center,
                              textDirection: TextDirection.rtl,
                            ),
                          ],
                        ),
                      ),
                    ),

                    SizedBox(height: size.height * 0.04),

                    // Animated Form Card
                    FadeTransition(
                      opacity: _formFadeAnimation,
                      child: SlideTransition(
                        position: _formSlideAnimation,
                        child: LoginFormCard(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              // Email/Phone Field
                              LoginTextField(
                                controller: _emailController,
                                focusNode: _emailFocusNode,
                                label: LoginStrings.emailOrPhoneLabel,
                                hint: LoginStrings.emailOrPhoneHint,
                                prefixIcon: Icons.person_outline_rounded,
                                keyboardType: TextInputType.emailAddress,
                                textInputAction: TextInputAction.next,
                                autofillHints: const [AutofillHints.username],
                                validator: LoginValidators.validateEmailOrPhone,
                                enabled: !authState.isLoading,
                                onFieldSubmitted: (_) {
                                  _passwordFocusNode.requestFocus();
                                },
                              ),

                              const SizedBox(height: 16),

                              // Password Field
                              LoginTextField(
                                controller: _passwordController,
                                focusNode: _passwordFocusNode,
                                label: LoginStrings.passwordLabel,
                                hint: LoginStrings.passwordHint,
                                prefixIcon: Icons.lock_outline_rounded,
                                obscureText: _obscurePassword,
                                textInputAction: TextInputAction.done,
                                autofillHints: const [AutofillHints.password],
                                validator: LoginValidators.validatePassword,
                                enabled: !authState.isLoading,
                                onFieldSubmitted: (_) => _handleLogin(),
                                suffixIcon: IconButton(
                                  icon: AnimatedSwitcher(
                                    duration: PlatformAdaptive.shortDuration,
                                    transitionBuilder: (child, animation) {
                                      return RotationTransition(
                                        turns:
                                            Tween<double>(begin: 0.0, end: 0.25)
                                                .animate(animation),
                                        child: FadeTransition(
                                          opacity: animation,
                                          child: child,
                                        ),
                                      );
                                    },
                                    child: Icon(
                                      _obscurePassword
                                          ? Icons.visibility_rounded
                                          : Icons.visibility_off_rounded,
                                      key: ValueKey(_obscurePassword),
                                      color: isDark
                                          ? AppColors.darkTextSecondary
                                          : AppColors.lightTextSecondary,
                                      size: 22,
                                    ),
                                  ),
                                  onPressed: _togglePasswordVisibility,
                                  tooltip: _obscurePassword
                                      ? LoginStrings.showPasswordLabel
                                      : LoginStrings.hidePasswordLabel,
                                ),
                              ),

                              const SizedBox(height: 24),

                              // Login Button
                              LoginButton(
                                onPressed:
                                    authState.isLoading ? null : _handleLogin,
                                isLoading: authState.isLoading,
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),

                    SizedBox(height: size.height * 0.04),
                  ],
                ),
              ),
            ),
          ),

          // Error Banner (positioned at top)
          if (authState.error != null)
            Positioned(
              top: MediaQuery.of(context).padding.top + 8,
              left: 0,
              right: 0,
              child: LoginBanner(
                message: _mapErrorToArabic(authState.error!),
                onDismiss: () {
                  // Clear error by creating new state without error
                  ref.read(authStateProvider.notifier).state = AuthState(
                    user: authState.user,
                    isAuthenticated: authState.isAuthenticated,
                    isLoading: authState.isLoading,
                  );
                },
              ),
            ),
        ],
      ),
    );
  }
}
