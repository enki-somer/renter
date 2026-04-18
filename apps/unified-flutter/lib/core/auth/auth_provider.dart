import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'auth_repository.dart';
import '../services/fcm_service.dart';
import '../services/notification_handler.dart';

// User model (simplified - will be replaced with proper model later)
class User {
  final String id;
  final String? name;
  final String? email;
  final String? phone;
  final String role;

  User({
    required this.id,
    this.name,
    this.email,
    this.phone,
    required this.role,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id']?.toString() ?? '',
      name: json['name']?.toString(),
      email: json['email']?.toString(),
      phone: json['phone']?.toString(),
      role: json['role']?.toString() ?? '',
    );
  }
}

// Auth state
class AuthState {
  final User? user;
  final bool isAuthenticated;
  final bool isLoading;
  final String? error;

  AuthState({
    this.user,
    this.isAuthenticated = false,
    this.isLoading = false,
    this.error,
  });

  AuthState copyWith({
    User? user,
    bool? isAuthenticated,
    bool? isLoading,
    String? error,
  }) {
    return AuthState(
      user: user ?? this.user,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      isLoading: isLoading ?? this.isLoading,
      error: error,
    );
  }
}

// Auth repository provider
final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository();
});

// Auth state provider
final authStateProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(ref.read(authRepositoryProvider));
});

class AuthNotifier extends StateNotifier<AuthState> {
  final AuthRepository _authRepository;

  AuthNotifier(this._authRepository) : super(AuthState(isLoading: true)) {
    _checkAuth();
  }

  void _syncNotificationRole(AuthState s) {
    NotificationHandler.activeUserRole =
        s.isAuthenticated ? s.user?.role : null;
  }

  // Check authentication on app start
  Future<void> _checkAuth() async {
    try {
      state = state.copyWith(isLoading: true);
      final hasToken = await _authRepository.isAuthenticated();
      
      if (hasToken) {
        final userData = await _authRepository.getMe();
        if (userData != null) {
          state = AuthState(
            user: User.fromJson(userData),
            isAuthenticated: true,
            isLoading: false,
          );
          _syncNotificationRole(state);

          // Register FCM token if user is already authenticated
          try {
            await FCMService().registerToken();
          } catch (e) {
            if (kDebugMode) {
              debugPrint('Warning: Failed to register FCM token: $e');
            }
          }
          
          return;
        }
      }
      
      state = AuthState(isLoading: false);
      _syncNotificationRole(state);
    } catch (e) {
      state = AuthState(
        isLoading: false,
        error: e.toString(),
      );
      _syncNotificationRole(state);
    }
  }

  // Login
  Future<void> login(String emailOrPhone, String password) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      final response = await _authRepository.login(emailOrPhone, password);
      
      final userData = response['user'] ?? response;
      state = AuthState(
        user: User.fromJson(userData as Map<String, dynamic>),
        isAuthenticated: true,
        isLoading: false,
      );
      _syncNotificationRole(state);

      // Register FCM token after successful login
      try {
        await FCMService().registerToken();
      } catch (e) {
        if (kDebugMode) {
          debugPrint('Warning: Failed to register FCM token: $e');
        }
      }
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      rethrow;
    }
  }

  /// Clear current error without changing other auth state fields.
  void clearError() {
    state = AuthState(
      user: state.user,
      isAuthenticated: state.isAuthenticated,
      isLoading: state.isLoading,
    );
  }

  /// Refresh user from partial JSON (e.g. after profile update).
  void updateUser(User user) {
    state = AuthState(
      user: user,
      isAuthenticated: true,
      isLoading: false,
    );
    _syncNotificationRole(state);
  }

  // Logout
  Future<void> logout() async {
    try {
      state = state.copyWith(isLoading: true);
      
      // Unregister FCM token before logout
      try {
        await FCMService().unregisterToken();
      } catch (e) {
        if (kDebugMode) {
          debugPrint('Warning: Failed to unregister FCM token: $e');
        }
      }
      
      await _authRepository.logout();
      state = AuthState(isLoading: false);
      _syncNotificationRole(state);
    } catch (e) {
      // Even if logout fails, clear local state
      state = AuthState(isLoading: false);
      _syncNotificationRole(state);
    }
  }
}
