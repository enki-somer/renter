import 'dart:math';
import '../constants/strings.dart';

/// Mock authentication service for testing and development
/// Simulates network delays and various error scenarios
class MockAuthService {
  final Random _random = Random();

  /// Simulate login with network delay and various responses
  ///
  /// Test credentials:
  /// - Success: email="tenant@test.com" password="password123"
  /// - Any other credentials will randomly return error scenarios
  Future<Map<String, dynamic>> login(
      String emailOrPhone, String password) async {
    // Simulate network delay (1.5 - 2.5 seconds)
    await Future.delayed(Duration(milliseconds: 1500 + _random.nextInt(1000)));

    // Success case
    if (emailOrPhone.trim() == 'tenant@test.com' && password == 'password123') {
      return {
        'user': {
          'id': '1',
          'name': 'مستأجر تجريبي',
          'email': 'tenant@test.com',
          'phone': '0501234567',
          'role': 'tenant',
        },
        'token': 'mock_jwt_token_${DateTime.now().millisecondsSinceEpoch}',
      };
    }

    // Random error scenarios for testing
    final errorScenarios = [
      _ErrorScenario('invalid', LoginStrings.invalidCredentials),
      _ErrorScenario('locked', LoginStrings.accountLocked),
      _ErrorScenario('network', LoginStrings.networkError),
      _ErrorScenario('timeout', LoginStrings.timeoutError),
      _ErrorScenario('server', LoginStrings.serverError),
    ];

    // Pick a random error
    final error = errorScenarios[_random.nextInt(errorScenarios.length)];
    throw MockAuthException(error.type, error.message);
  }

  /// Simulate logout
  Future<void> logout() async {
    await Future.delayed(const Duration(milliseconds: 500));
    // Logout always succeeds in mock
  }

  /// Check if user is authenticated (always returns false in mock)
  Future<bool> isAuthenticated() async {
    await Future.delayed(const Duration(milliseconds: 100));
    return false;
  }

  /// Get current user (returns null in mock)
  Future<Map<String, dynamic>?> getMe() async {
    await Future.delayed(const Duration(milliseconds: 200));
    return null;
  }
}

/// Mock authentication exception
class MockAuthException implements Exception {
  final String type;
  final String message;

  MockAuthException(this.type, this.message);

  @override
  String toString() => message;
}

/// Error scenario helper class
class _ErrorScenario {
  final String type;
  final String message;

  _ErrorScenario(this.type, this.message);
}
