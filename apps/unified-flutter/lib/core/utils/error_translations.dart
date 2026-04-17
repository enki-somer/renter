class ErrorTranslations {
  // Map of English error messages to Arabic translations
  static const Map<String, String> _translations = {
    // Authentication errors
    'Invalid credentials': 'بيانات الدخول غير صحيحة',
    'Invalid email or password': 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    'User not found': 'المستخدم غير موجود',
    'User not authenticated': 'المستخدم غير مسجل الدخول',
    'Not authenticated as owner': 'غير مصادق عليه كمالك',
    'Unauthorized': 'غير مصرح',
    'Authentication failed': 'فشل المصادقة',
    
    // Network errors
    'Connection timeout. Please check your internet connection.': 'انتهت مهلة الاتصال. يرجى التحقق من اتصال الإنترنت',
    'Cannot reach server. Please check your internet connection.': 'لا يمكن الوصول إلى الخادم. يرجى التحقق من اتصال الإنترنت',
    'No internet connection. Please check your network settings.': 'لا يوجد اتصال بالإنترنت. يرجى التحقق من إعدادات الشبكة',
    'SSL certificate error. Please contact support.': 'خطأ في شهادة SSL. يرجى الاتصال بالدعم',
    'Request failed': 'فشل الطلب',
    'Request failed with status': 'فشل الطلب مع الحالة',
    
    // Validation errors
    'Name, username, and password are required': 'الاسم واسم المستخدم وكلمة المرور مطلوبة',
    'Password must be at least 6 characters': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
    'Email is required': 'البريد الإلكتروني مطلوب',
    'Password is required': 'كلمة المرور مطلوبة',
    'This field is required': 'هذا الحقل مطلوب',
    
    // General errors
    'Unknown error occurred': 'حدث خطأ غير متوقع',
    'An unexpected error occurred': 'حدث خطأ غير متوقع',
    'Invalid response format': 'تنسيق الاستجابة غير صحيح',
    'Failed to retrieve': 'فشل في استرجاع',
    'Failed to update': 'فشل في التحديث',
    'Failed to create': 'فشل في الإنشاء',
    'Failed to delete': 'فشل في الحذف',
    'Failed to save': 'فشل في الحفظ',
    
    // Owner-specific errors
    'Owner not found': 'المالك غير موجود',
    'Building not found': 'المبنى غير موجود',
    'Building not found or access denied': 'المبنى غير موجود أو غير مصرح بالوصول',
    'Username or email already exists': 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل',
  };

  /// Translates an English error message to Arabic
  /// Returns the Arabic translation if found, otherwise returns the original message
  static String translate(String englishMessage) {
    // First, try exact match
    if (_translations.containsKey(englishMessage)) {
      return _translations[englishMessage]!;
    }

    // Try partial matches for common patterns
    for (final entry in _translations.entries) {
      if (englishMessage.toLowerCase().contains(entry.key.toLowerCase())) {
        return entry.value;
      }
    }

    // Check for status code patterns like "Request failed with status 404"
    final statusCodeMatch = RegExp(r'Request failed with status (\d+)').firstMatch(englishMessage);
    if (statusCodeMatch != null) {
      final statusCode = statusCodeMatch.group(1);
      return 'فشل الطلب مع الحالة $statusCode';
    }

    // Return original if no translation found
    return englishMessage;
  }

  /// Gets Arabic message from backend response data
  /// Returns message_ar if available, otherwise translates message
  static String getArabicMessage(dynamic data, String fallbackMessage) {
    if (data is Map) {
      // Check for message_ar field
      if (data['message_ar'] != null) {
        return data['message_ar'].toString();
      }
      
      // If message_ar not available, translate the English message
      if (data['message'] != null) {
        return translate(data['message'].toString());
      }
    }

    // Fallback: translate the provided message
    return translate(fallbackMessage);
  }
}
