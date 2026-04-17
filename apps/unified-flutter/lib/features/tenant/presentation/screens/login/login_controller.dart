import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/auth/auth_repository.dart';
import 'package:almalakya_mobile/core/constants/strings.dart';

/// Login state
class LoginState {
  final bool isLoading;
  final String? errorMessage;

  const LoginState({
    this.isLoading = false,
    this.errorMessage,
  });

  LoginState copyWith({
    bool? isLoading,
    String? errorMessage,
  }) {
    return LoginState(
      isLoading: isLoading ?? this.isLoading,
      errorMessage: errorMessage,
    );
  }
}

/// Login controller with Riverpod
class LoginController extends StateNotifier<LoginState> {
  final AuthRepository _authRepository;

  LoginController(this._authRepository) : super(const LoginState());

  /// Submit login form
  Future<bool> submit(String emailOrPhone, String password) async {
    try {
      // Set loading state
      state = state.copyWith(isLoading: true, errorMessage: null);

      // Attempt login
      await _authRepository.login(emailOrPhone, password);

      // Success
      state = const LoginState(isLoading: false);
      return true;
    } catch (e) {
      // Map error to Arabic message
      final errorMessage = _mapErrorToMessage(e.toString());
      state = LoginState(isLoading: false, errorMessage: errorMessage);
      return false;
    }
  }

  /// Clear error message
  void clearError() {
    if (state.errorMessage != null) {
      state = state.copyWith(errorMessage: null);
    }
  }

  /// Map error message to Arabic
  String _mapErrorToMessage(String error) {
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
}

/// Provider for login controller
final loginControllerProvider =
    StateNotifierProvider.autoDispose<LoginController, LoginState>((ref) {
  final authRepository = ref.read(authRepositoryProvider);
  return LoginController(authRepository);
});

/// Provider definition is in auth_provider.dart
final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository();
});
