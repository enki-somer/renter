/// Utility functions for safely parsing JSON values to Dart types
class JsonParser {
  /// Safely converts a JSON value to double.
  /// Handles both numeric types (int, double, num) and string values.
  /// 
  /// Returns:
  /// - The double value if the input is numeric
  /// - Parsed double if the input is a string
  /// - null if the input is null
  /// - defaultValue if parsing fails and defaultValue is provided
  /// - 0.0 if parsing fails and no defaultValue is provided
  static double? parseDouble(dynamic value, {double? defaultValue}) {
    if (value == null) {
      return defaultValue;
    }

    // If already a double, return it
    if (value is double) {
      return value;
    }

    // If it's an int or num, convert to double
    if (value is int || value is num) {
      return value.toDouble();
    }

    // If it's a string, try to parse it
    if (value is String) {
      final parsed = double.tryParse(value);
      if (parsed != null) {
        return parsed;
      }
      // If parsing fails, return defaultValue or 0.0
      return defaultValue ?? 0.0;
    }

    // For any other type, return defaultValue or 0.0
    return defaultValue ?? 0.0;
  }

  /// Safely converts a JSON value to double with a required default.
  /// Similar to parseDouble but always returns a non-null double.
  static double parseDoubleRequired(dynamic value, {double defaultValue = 0.0}) {
    return parseDouble(value, defaultValue: defaultValue) ?? defaultValue;
  }
}
