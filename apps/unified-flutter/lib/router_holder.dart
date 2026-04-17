import 'package:go_router/go_router.dart';

GoRouter? appRouterInstance;

GoRouter? getRouter() => appRouterInstance;

void setRouter(GoRouter router) {
  appRouterInstance = router;
}
