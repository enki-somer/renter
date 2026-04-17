import '../constants/strings.dart';

/// Validation logic for login form fields
class LoginValidators {
  /// Validates email or phone input
  /// Returns null if valid, error message string if invalid
  static String? validateEmailOrPhone(String? value) {
    if (value == null || value.trim().isEmpty) {
      return LoginStrings.emailOrPhoneRequired;
    }

    final trimmed = value.trim();

    // Check if it looks like an email (contains @)
    if (trimmed.contains('@')) {
      return _validateEmail(trimmed);
    }

    // Check if it's all digits (phone number)
    final digitsOnly = trimmed.replaceAll(RegExp(r'[^\d]'), '');
    if (digitsOnly.isNotEmpty && digitsOnly.length == trimmed.length) {
      return _validatePhone(digitsOnly);
    }

    // If it contains @ but is not a valid email
    if (trimmed.contains('@')) {
      return LoginStrings.emailInvalid;
    }

    // Accept any non-empty value if it doesn't match email or phone patterns
    return null;
  }

  /// Validates email format
  static String? _validateEmail(String email) {
    // Basic email regex pattern
    final emailRegex = RegExp(
      r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
    );

    if (!emailRegex.hasMatch(email)) {
      return LoginStrings.emailInvalid;
    }

    return null;
  }

  /// Validates phone number length
  static String? _validatePhone(String phone) {
    if (phone.length < 9 || phone.length > 15) {
      return LoginStrings.phoneInvalid;
    }

    return null;
  }

  /// Validates password
  /// Returns null if valid, error message string if invalid
  static String? validatePassword(String? value) {
    if (value == null || value.isEmpty) {
      return LoginStrings.passwordRequired;
    }

    return null;
  }
}
