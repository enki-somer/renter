import 'dart:math' as math;
import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:haptic_feedback/haptic_feedback.dart';
import 'package:almalakya_mobile/core/constants/strings.dart';
import 'package:almalakya_mobile/core/validators/login_validators.dart';
import 'package:almalakya_mobile/core/auth/auth_provider.dart';
import 'package:almalakya_mobile/shared/widgets/platform_adaptive.dart';
import 'package:almalakya_mobile/features/auth/presentation/widgets/login/login_text_field.dart';
import 'package:almalakya_mobile/features/auth/presentation/widgets/login/login_button.dart';
import 'package:almalakya_mobile/features/auth/presentation/widgets/login/login_banner.dart';
import 'package:almalakya_mobile/features/auth/presentation/widgets/login/login_form_card.dart';

// ─── Design tokens ────────────────────────────────────────────────────────────
const Color _bgDeepMaroon = Color(0xFF5D1A20);
const Color _bgCream = Color(0xFFF4EEEE);
const Color _bgTaupe = Color(0xFFA28171);
const Color _bgDarkRed79 = Color(0xCA570909); // 79% ≈ 0xCA
const Color _bgBurgundy95 = Color(0xF2660D10); // 95% ≈ 0xF2
const Color _titlePrimary = Color(0xFFF8FAFC);
const Color _titleSecondary = Color(0xCCFFFFFF); // white 80%
const Color _accentGold = Color(0xFFF59E0B);

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen>
    with TickerProviderStateMixin {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _emailFocusNode = FocusNode();
  final _passwordFocusNode = FocusNode();

  bool _obscurePassword = true;
  AutovalidateMode _autovalidateMode = AutovalidateMode.disabled;

  late AnimationController _bgController;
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

    _bgController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 12),
    )..repeat();

    _entranceController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 800),
    );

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

    _entranceController.forward();
  }

  @override
  void dispose() {
    _bgController.dispose();
    _entranceController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _emailFocusNode.dispose();
    _passwordFocusNode.dispose();
    super.dispose();
  }

  Future<void> _handleLogin() async {
    if (!_formKey.currentState!.validate()) {
      setState(() {
        _autovalidateMode = AutovalidateMode.onUserInteraction;
      });
      await Haptics.vibrate(HapticsType.warning);
      return;
    }

    FocusScope.of(context).unfocus();

    try {
      await ref.read(authStateProvider.notifier).login(
            _emailController.text.trim(),
            _passwordController.text,
          );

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
      if (!mounted) return;
      await Haptics.vibrate(
        context.isIOS ? HapticsType.heavy : HapticsType.medium,
      );
    }
  }

  void _togglePasswordVisibility() {
    setState(() {
      _obscurePassword = !_obscurePassword;
    });
  }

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

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: _bgDeepMaroon,
        body: Stack(
          fit: StackFit.expand,
          children: [
            // ── warmRipple background (animated) ─────────────────────────
            Positioned.fill(
              child: AnimatedBuilder(
                animation: _bgController,
                builder: (_, __) => CustomPaint(
                  painter: _WarmRipplePainter(_bgController.value),
                ),
              ),
            ),

            // ── Main scrollable content ───────────────────────────────────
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

                      // ── Animated Logo ─────────────────────────────────
                      FadeTransition(
                        opacity: _logoFadeAnimation,
                        child: ScaleTransition(
                          scale: _logoScaleAnimation,
                          child: const _LogoContainer(),
                        ),
                      ),

                      SizedBox(height: size.height * 0.04),

                      // ── Animated Title ────────────────────────────────
                      FadeTransition(
                        opacity: _titleFadeAnimation,
                        child: SlideTransition(
                          position: _titleSlideAnimation,
                          child: Column(
                            children: [
                              Text(
                                LoginStrings.welcomeBack,
                                style: TextStyle(
                                  fontFamily: 'Cairo',
                                  fontSize: size.width < 360 ? 24 : 26,
                                  fontWeight: FontWeight.w600,
                                  color: _titlePrimary,
                                  height: 1.25,
                                ),
                                textAlign: TextAlign.center,
                              ),
                              const SizedBox(height: 6),
                              Text(
                                LoginStrings.loginToContinue,
                                style: const TextStyle(
                                  fontFamily: 'Tajawal',
                                  fontSize: 14,
                                  fontWeight: FontWeight.w400,
                                  color: _titleSecondary,
                                  height: 1.45,
                                ),
                                textAlign: TextAlign.center,
                              ),
                            ],
                          ),
                        ),
                      ),

                      SizedBox(height: size.height * 0.04),

                      // ── Animated Form Card ────────────────────────────
                      FadeTransition(
                        opacity: _formFadeAnimation,
                        child: SlideTransition(
                          position: _formSlideAnimation,
                          child: LoginFormCard(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                LoginTextField(
                                  controller: _emailController,
                                  focusNode: _emailFocusNode,
                                  label: LoginStrings.emailOrPhoneLabel,
                                  hint: LoginStrings.emailOrPhoneHint,
                                  prefixIcon: Icons.alternate_email_rounded,
                                  keyboardType: TextInputType.emailAddress,
                                  textInputAction: TextInputAction.next,
                                  autofillHints: const [AutofillHints.username],
                                  validator:
                                      LoginValidators.validateEmailOrPhone,
                                  enabled: !authState.isLoading,
                                  onFieldSubmitted: (_) {
                                    _passwordFocusNode.requestFocus();
                                  },
                                ),
                                const SizedBox(height: 16),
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
                                          turns: Tween<double>(
                                                  begin: 0.0, end: 0.25)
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
                                        color: Colors.white60,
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
                                LoginButton(
                                  onPressed:
                                      authState.isLoading ? null : _handleLogin,
                                  isLoading: authState.isLoading,
                                ),
                                const SizedBox(height: 24),
                                Container(
                                  padding: const EdgeInsets.only(top: 20),
                                  decoration: BoxDecoration(
                                    border: Border(
                                      top: BorderSide(
                                        color: Colors.white.withOpacity(0.18),
                                      ),
                                    ),
                                  ),
                                  child: Column(
                                    children: [
                                      Wrap(
                                        alignment: WrapAlignment.center,
                                        crossAxisAlignment:
                                            WrapCrossAlignment.center,
                                        children: [
                                          Text(
                                            LoginStrings.legalConsentLead,
                                            style: const TextStyle(
                                              fontFamily: 'Cairo',
                                              fontSize: 11,
                                              height: 1.45,
                                              color: Colors.white70,
                                            ),
                                          ),
                                          TextButton(
                                            style: TextButton.styleFrom(
                                              padding:
                                                  const EdgeInsets.symmetric(
                                                horizontal: 4,
                                                vertical: 0,
                                              ),
                                              minimumSize: Size.zero,
                                              tapTargetSize: MaterialTapTargetSize
                                                  .shrinkWrap,
                                            ),
                                            onPressed: () => context
                                                .push('/legal/privacy'),
                                            child: Text(
                                              LoginStrings.privacyPolicyLink,
                                              style: const TextStyle(
                                                fontFamily: 'Cairo',
                                                fontSize: 11,
                                                fontWeight: FontWeight.w600,
                                                color: _accentGold,
                                                decoration:
                                                    TextDecoration.underline,
                                                decorationColor: _accentGold,
                                              ),
                                            ),
                                          ),
                                          Text(
                                            LoginStrings.legalConsentAnd,
                                            style: const TextStyle(
                                              fontFamily: 'Cairo',
                                              fontSize: 11,
                                              height: 1.45,
                                              color: Colors.white70,
                                            ),
                                          ),
                                          TextButton(
                                            style: TextButton.styleFrom(
                                              padding:
                                                  const EdgeInsets.symmetric(
                                                horizontal: 4,
                                                vertical: 0,
                                              ),
                                              minimumSize: Size.zero,
                                              tapTargetSize: MaterialTapTargetSize
                                                  .shrinkWrap,
                                            ),
                                            onPressed: () =>
                                                context.push('/legal/terms'),
                                            child: Text(
                                              LoginStrings.termsOfUseLink,
                                              style: const TextStyle(
                                                fontFamily: 'Cairo',
                                                fontSize: 11,
                                                fontWeight: FontWeight.w600,
                                                color: _accentGold,
                                                decoration:
                                                    TextDecoration.underline,
                                                decorationColor: _accentGold,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 6),
                                      Text(
                                        LoginStrings.legalConsentEnSub,
                                        style: TextStyle(
                                          fontFamily: 'Tajawal',
                                          fontSize: 10,
                                          height: 1.4,
                                          color: Colors.white.withOpacity(0.42),
                                        ),
                                        textAlign: TextAlign.center,
                                        textDirection: TextDirection.ltr,
                                      ),
                                    ],
                                  ),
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

            // ── Error Banner ──────────────────────────────────────────────
            if (authState.error != null)
              Positioned(
                top: MediaQuery.of(context).padding.top + 8,
                left: 0,
                right: 0,
                child: LoginBanner(
                  message: _mapErrorToArabic(authState.error!),
                  onDismiss: () {
                    ref.read(authStateProvider.notifier).clearError();
                  },
                ),
              ),
          ],
        ),
      ),
    );
  }
}

// ─── Animated warmRipple background painter ───────────────────────────────────
class _WarmRipplePainter extends CustomPainter {
  final double t; // 0.0 → 1.0, driven by AnimatedBuilder every frame

  const _WarmRipplePainter(this.t);

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final tau = t * 2 * math.pi;

    // ── 1. Static base diagonal gradient ─────────────────────────────────────
    const base = LinearGradient(
      begin: Alignment.topRight,
      end: Alignment.bottomLeft,
      colors: [
        _bgDeepMaroon,
        _bgCream,
        _bgTaupe,
        _bgDarkRed79,
        _bgBurgundy95,
      ],
      stops: [0.0, 0.25, 0.50, 0.75, 1.0],
    );
    canvas.drawRect(rect, Paint()..shader = base.createShader(rect));

    // ── 2. Large cream glow — sweeps across the whole screen ─────────────────
    final g1x = 0.0 + 0.90 * math.sin(tau); // full horizontal sweep
    final g1y = -0.30 + 0.50 * math.cos(tau * 0.7); // vertical drift
    final g1a = 0.30 + 0.18 * math.sin(tau * 1.3 + 0.8);
    _drawBlob(
      canvas,
      rect,
      center: Alignment(g1x, g1y),
      radius: 0.75,
      color: const Color(0xFFF4EEEE).withOpacity(g1a.clamp(0.12, 0.50)),
    );

    // ── 3. Taupe mid-glow — large counter-clockwise orbit ────────────────────
    final g2x = 0.0 + 0.80 * math.cos(tau * 0.8 + math.pi / 3);
    final g2y = 0.20 + 0.65 * math.sin(tau * 0.55 + math.pi);
    final g2a = 0.22 + 0.14 * math.cos(tau * 0.9 + 1.2);
    _drawBlob(
      canvas,
      rect,
      center: Alignment(g2x, g2y),
      radius: 0.62,
      color: const Color(0xFFA28171).withOpacity(g2a.clamp(0.10, 0.38)),
    );

    // ── 4. Burgundy pulse — diagonal sweep bottom half ────────────────────────
    final g3x = -0.50 + 1.0 * math.sin(tau * 0.6 + math.pi / 2);
    final g3y = 0.40 + 0.50 * math.cos(tau * 0.45);
    final g3a = 0.28 + 0.16 * math.sin(tau * 0.85);
    _drawBlob(
      canvas,
      rect,
      center: Alignment(g3x, g3y),
      radius: 0.58,
      color: const Color(0xFF660D10).withOpacity(g3a.clamp(0.14, 0.48)),
    );

    // ── 5. Deep vignette — lower corner with visible drift ───────────────────
    final vx = -0.70 + 0.40 * math.sin(tau * 0.4 + math.pi / 4);
    final vy = 0.75 + 0.30 * math.cos(tau * 0.6);
    _drawBlob(
      canvas,
      rect,
      center: Alignment(vx, vy),
      radius: 0.65,
      color: const Color(0xFF2D0508).withOpacity(0.52),
    );
  }

  void _drawBlob(
    Canvas canvas,
    Rect rect, {
    required Alignment center,
    required double radius,
    required Color color,
  }) {
    final grad = RadialGradient(
      center: center,
      radius: radius,
      colors: [color, Colors.transparent],
    );
    canvas.drawRect(rect, Paint()..shader = grad.createShader(rect));
  }

  @override
  bool shouldRepaint(_WarmRipplePainter old) => old.t != t;
}

// ─── Logo container widget ─────────────────────────────────────────────────────
class _LogoContainer extends StatelessWidget {
  const _LogoContainer();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: SizedBox(
        width: 120,
        height: 120,
        child: Stack(
          alignment: Alignment.center,
          children: [
            // Outer glow halo
            Container(
              width: 120,
              height: 120,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: _accentGold.withOpacity(0.20),
              ),
            ),

            // Frosted-glass square container
            ClipRRect(
              borderRadius: BorderRadius.circular(24),
              child: BackdropFilter(
                filter: ImageFilter.blur(sigmaX: 10, sigmaY: 10),
                child: Container(
                  width: 100,
                  height: 100,
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.10),
                    borderRadius: BorderRadius.circular(24),
                    border: Border.all(
                      color: Colors.white.withOpacity(0.30),
                      width: 1,
                    ),
                  ),
                  child: Center(
                    child: Padding(
                      padding: const EdgeInsets.all(6),
                      child: Image.asset(
                        'assets/images/logo/LOGO.png',
                        fit: BoxFit.contain,
                        errorBuilder: (_, __, ___) => const Icon(
                          Icons.apartment_rounded,
                          size: 42,
                          color: Colors.white70,
                        ),
                      ),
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
