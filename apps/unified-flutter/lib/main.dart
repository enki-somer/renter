import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:image_picker_android/image_picker_android.dart';
import 'package:image_picker_platform_interface/image_picker_platform_interface.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:firebase_crashlytics/firebase_crashlytics.dart';

import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/auth/auth_provider.dart';
import 'package:almalakya_mobile/core/services/fcm_service.dart';
import 'package:almalakya_mobile/core/services/notification_handler.dart';
import 'package:almalakya_mobile/core/theme/app_theme.dart';
import 'package:almalakya_mobile/core/theme/app_theme_collector.dart';
import 'package:almalakya_mobile/core/theme/app_theme_owner.dart';
import 'package:almalakya_mobile/core/theme/app_theme_tenant.dart';

import 'package:almalakya_mobile/features/onboarding/onboarding_screen.dart';
import 'package:almalakya_mobile/features/onboarding/onboarding_storage.dart';
import 'package:almalakya_mobile/features/auth/presentation/screens/login_screen.dart';

import 'package:almalakya_mobile/features/owner/presentation/screens/owner_home_screen.dart';
import 'package:almalakya_mobile/features/owner/presentation/screens/owner_unit_details_screen.dart';
import 'package:almalakya_mobile/features/owner/presentation/screens/owner_complaints_screen.dart';
import 'package:almalakya_mobile/features/owner/presentation/screens/lease_refund_deduction_screen.dart';

import 'package:almalakya_mobile/features/tenant/presentation/screens/dashboard/dashboard_screen.dart';
import 'package:almalakya_mobile/features/tenant/presentation/screens/bills/bills_screen.dart';
import 'package:almalakya_mobile/features/tenant/presentation/screens/complaints/complaints_screen.dart';
import 'package:almalakya_mobile/features/tenant/presentation/screens/payments/payments_screen.dart';
import 'package:almalakya_mobile/features/tenant/presentation/screens/profile/profile_screen.dart';
import 'package:almalakya_mobile/features/tenant/presentation/screens/rules/rules_screen.dart';
import 'package:almalakya_mobile/features/tenant/presentation/screens/contract/contract_screen.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/bottom_tab_bar.dart';

import 'package:almalakya_mobile/features/collector/presentation/widgets/collector_shell_layout.dart';
import 'package:almalakya_mobile/features/collector/presentation/screens/collector_first_screen.dart';
import 'package:almalakya_mobile/features/collector/presentation/screens/collector_profile_screen.dart';
import 'package:almalakya_mobile/features/collector/presentation/screens/collector_payments_screen.dart';
import 'package:almalakya_mobile/features/collector/presentation/screens/collector_expenses_screen.dart';
import 'package:almalakya_mobile/features/collector/presentation/screens/collector_bills_screen.dart';
import 'package:almalakya_mobile/features/collector/presentation/screens/collector_tenants_portal_screen.dart';
import 'package:almalakya_mobile/features/collector/presentation/screens/collector_advances_screen.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/common/presentation/screens/notifications_screen.dart';
import 'package:almalakya_mobile/features/common/presentation/screens/legal_document_screen.dart';
import 'package:almalakya_mobile/core/content/legal_malakya.dart';
import 'package:almalakya_mobile/features/common/presentation/providers/notification_provider.dart';
import 'package:almalakya_mobile/router_holder.dart' as router_holder;

/// go_router keeps [GoRouterState.uri] on the shell route when using [GoRouter.push];
/// imperative matches (e.g. /legal/terms on top of /login) are not reflected in [uri.path].
bool _pathIsUnderLegal(String path) {
  if (path.isEmpty) return false;
  final normalized = path.startsWith('/') ? path : '/$path';
  return normalized.startsWith('/legal/');
}

bool _legalImperativeOnStack(BuildContext context) {
  try {
    final router = GoRouter.maybeOf(context);
    if (router == null) return false;
    final cfg = router.routerDelegate.currentConfiguration;
    for (final m in cfg.matches) {
      if (m is ImperativeRouteMatch) {
        if (_pathIsUnderLegal(m.matches.uri.path)) return true;
      }
    }
  } catch (_) {}
  return false;
}

@pragma('vm:entry-point')
Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  if (kDebugMode) {
    print('Background FCM: ${message.messageId}');
  }
}

void _configureAndroidPhotoPicker() {
  if (kIsWeb) return;
  final impl = ImagePickerPlatform.instance;
  if (impl is ImagePickerAndroid) {
    impl.useAndroidPhotoPicker = true;
  }
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  _configureAndroidPhotoPicker();
  await initializeDateFormatting('ar', null);
  ApiClient().init();
  try {
    await FCMService().initialize();
  } catch (e) {
    if (kDebugMode) {
      debugPrint('FCM init warning: $e');
    }
  }
  FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);

  FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;
  PlatformDispatcher.instance.onError = (error, stack) {
    FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
    return true;
  };

  runApp(
    const ProviderScope(
      child: AlmalakyaApp(),
    ),
  );
}

class AlmalakyaApp extends ConsumerStatefulWidget {
  const AlmalakyaApp({super.key});

  @override
  ConsumerState<AlmalakyaApp> createState() => _AlmalakyaAppState();
}

class _AlmalakyaAppState extends ConsumerState<AlmalakyaApp> {
  static bool _collectorInvalidateRegistered = false;
  static bool _notificationCountInvalidateRegistered = false;

  final ValueNotifier<int> _authRouteRefresh = ValueNotifier(0);
  GoRouter? _cachedRouter;

  @override
  void dispose() {
    _authRouteRefresh.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ref = this.ref;
    ref.listen(authStateProvider, (_, __) {
      _authRouteRefresh.value++;
    });
    if (!_collectorInvalidateRegistered) {
      _collectorInvalidateRegistered = true;
      NotificationHandler.addCollectorInvalidateListener(() {
        ref.invalidate(collectorBuildingsProvider);
        ref.invalidate(collectorDashboardProvider);
        ref.invalidate(collectorExpensesProvider);
        ref.invalidate(collectorComplaintsProvider);
        ref.invalidate(collectorBillsProvider);
      });
    }
    if (!_notificationCountInvalidateRegistered) {
      _notificationCountInvalidateRegistered = true;
      NotificationHandler.addNotificationCountInvalidateListener(() {
        ref.invalidate(notificationUnreadCountProvider);
        ref.invalidate(notificationsListProvider(false));
      });
    }

    final router = _routerFor(ref);
    router_holder.setRouter(router);

    return MaterialApp.router(
      title: 'الملكية',
      routerConfig: router,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      themeMode: ThemeMode.light,
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [
        Locale('ar', ''),
        Locale('en', ''),
      ],
      locale: const Locale('ar'),
    );
  }

  GoRouter _routerFor(WidgetRef ref) {
    _cachedRouter ??= GoRouter(
      initialLocation: '/onboarding',
      refreshListenable: _authRouteRefresh,
      redirect: (context, state) async {
        final authState = ref.read(authStateProvider);
        final isLoggedIn = authState.isAuthenticated;
        final isLoading = authState.isLoading;
        final loc = state.matchedLocation;
        final isOnboarding = loc == '/onboarding';
        final isLoggingIn = loc == '/login';
        final hasLegalImperative = _legalImperativeOnStack(context);
        final isLegalRoute = _pathIsUnderLegal(loc) || hasLegalImperative;
        final userRole = authState.user?.role;

        final onboardingDone = await OnboardingStorage.isOnboardingCompleted();

        if (onboardingDone && isOnboarding) {
          return '/login';
        }
        if (!onboardingDone && !isOnboarding) {
          return '/onboarding';
        }

        if (isLoading) return null;

        if (!isLoggedIn && !isLoggingIn && !isOnboarding && !isLegalRoute) {
          return '/login';
        }

        if (isLoggedIn && isLoggingIn && !hasLegalImperative) {
          if (userRole == 'owner') return '/owner';
          if (userRole == 'tenant') return '/tenant';
          if (userRole == 'collector') return '/collector/home';
        }

        if (isLoggedIn && userRole != null) {
          if (loc.startsWith('/owner') && userRole != 'owner') {
            if (userRole == 'tenant') return '/tenant';
            if (userRole == 'collector') return '/collector/home';
            return '/login';
          }
          if (loc.startsWith('/tenant') && userRole != 'tenant') {
            if (userRole == 'owner') return '/owner';
            if (userRole == 'collector') return '/collector/home';
            return '/login';
          }
          if (loc.startsWith('/collector') && userRole != 'collector') {
            if (userRole == 'owner') return '/owner';
            if (userRole == 'tenant') return '/tenant';
            return '/login';
          }
        }

        if (isLoggedIn &&
            userRole == 'collector' &&
            (loc == '/collector' || loc.startsWith('/collector/')) &&
            !loc.startsWith('/collector/home') &&
            !loc.startsWith('/collector/profile')) {
          final buildingId = ref.read(selectedBuildingIdProvider);
          if (buildingId == null) return '/collector/home';
          if (loc == '/collector') return '/collector/payments';
        }

        return null;
      },
      routes: [
        GoRoute(
          path: '/onboarding',
          builder: (context, state) => const OnboardingScreen(),
        ),
        GoRoute(
          path: '/login',
          builder: (context, state) => Theme(
            data: AppTheme.lightTheme,
            child: const LoginScreen(),
          ),
        ),
        GoRoute(
          path: '/legal/privacy',
          builder: (context, state) => Theme(
            data: AppTheme.lightTheme,
            child: const LegalDocumentScreen(kind: LegalDocKind.privacy),
          ),
        ),
        GoRoute(
          path: '/legal/terms',
          builder: (context, state) => Theme(
            data: AppTheme.lightTheme,
            child: const LegalDocumentScreen(kind: LegalDocKind.terms),
          ),
        ),
        ShellRoute(
          builder: (context, state, child) => Theme(
            data: AppThemeOwner.lightTheme,
            child: child,
          ),
          routes: [
            GoRoute(
              path: '/owner',
              builder: (context, state) => const OwnerHomeScreen(),
            ),
            GoRoute(
              path: '/owner/unit/:unitId',
              builder: (context, state) {
                final unitId = state.pathParameters['unitId'] ?? '';
                return OwnerUnitDetailsScreen(unitId: unitId);
              },
            ),
            GoRoute(
              path: '/owner/complaints',
              builder: (context, state) => const OwnerComplaintsScreen(),
            ),
            GoRoute(
              path: '/owner/lease-refund',
              builder: (context, state) => const LeaseRefundDeductionScreen(),
            ),
          ],
        ),
        ShellRoute(
          builder: (context, state, child) => Theme(
            data: AppThemeTenant.materialTheme,
            child: Scaffold(
              extendBody: true,
              body: SafeArea(
                bottom: false,
                child: child,
              ),
              bottomNavigationBar:
                  state.matchedLocation.startsWith('/tenant/contract/')
                      ? null
                      : const BottomTabBar(),
            ),
          ),
          routes: [
            GoRoute(
              path: '/tenant',
              builder: (context, state) => const DashboardScreen(),
            ),
            GoRoute(
              path: '/tenant/bills',
              builder: (context, state) => const BillsScreen(),
            ),
            GoRoute(
              path: '/tenant/complaints',
              builder: (context, state) => const ComplaintsScreen(),
            ),
            GoRoute(
              path: '/tenant/complaints/:complaintId',
              builder: (context, state) {
                final complaintId = state.pathParameters['complaintId'] ?? '';
                return ComplaintsScreen(
                  openComplaintId: complaintId.isNotEmpty ? complaintId : null,
                );
              },
            ),
            GoRoute(
              path: '/tenant/payments',
              builder: (context, state) => const PaymentsScreen(),
            ),
            GoRoute(
              path: '/tenant/profile',
              builder: (context, state) => const ProfileScreen(),
            ),
            GoRoute(
              path: '/tenant/rules',
              builder: (context, state) => const RulesScreen(),
            ),
            GoRoute(
              path: '/tenant/contract/:leaseId',
              builder: (context, state) {
                final leaseId = state.pathParameters['leaseId'] ?? '';
                return ContractScreen(leaseId: leaseId);
              },
            ),
          ],
        ),
        GoRoute(
          path: '/collector/home',
          builder: (context, state) => Theme(
            data: AppThemeCollector.lightTheme,
            child: const CollectorFirstScreen(),
          ),
        ),
        GoRoute(
          path: '/collector/profile',
          builder: (context, state) => Theme(
            data: AppThemeCollector.lightTheme,
            child: const CollectorProfileScreen(),
          ),
        ),
        GoRoute(
          path: '/collector/notifications',
          builder: (context, state) => Theme(
            data: AppThemeCollector.lightTheme,
            child: const NotificationsScreen(),
          ),
        ),
        ShellRoute(
          builder: (context, state, child) => Theme(
            data: AppThemeCollector.lightTheme,
            child: CollectorShellLayout(child: child),
          ),
          routes: [
            GoRoute(
              path: '/collector/payments',
              builder: (context, state) => const CollectorPaymentsScreen(),
            ),
            GoRoute(
              path: '/collector/expenses',
              builder: (context, state) => const CollectorExpensesScreen(),
            ),
            GoRoute(
              path: '/collector/bills',
              builder: (context, state) => const CollectorBillsScreen(),
            ),
            GoRoute(
              path: '/collector/tenants-portal',
              builder: (context, state) => const CollectorTenantsPortalScreen(),
            ),
            GoRoute(
              path: '/collector/advances',
              builder: (context, state) => const CollectorAdvancesScreen(),
            ),
          ],
        ),
      ],
    );
    return _cachedRouter!;
  }
}
