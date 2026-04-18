/// Centralized Arabic strings for the login screen and authentication
class LoginStrings {
  // Screen titles
  static const String welcomeBack = 'مرحباً بعودتك';
  static const String appBranding = 'الملكية';
  static const String loginToContinue = 'سجّل الدخول للمتابعة';

  // Input labels
  static const String emailOrPhoneLabel = 'البريد الإلكتروني أو الهاتف';
  static const String emailOrPhoneHint = 'البريد الالكتروني';
  static const String passwordLabel = 'كلمة المرور';
  static const String passwordHint = 'أدخل كلمة المرور';

  // Button labels
  static const String loginButton = 'تسجيل الدخول';
  static const String loggingIn = 'جاري تسجيل الدخول...';

  // Validation errors
  static const String emailOrPhoneRequired =
      'يرجى إدخال البريد الإلكتروني أو رقم الهاتف';
  static const String emailInvalid = 'صيغة البريد الإلكتروني غير صحيحة';
  static const String phoneInvalid = 'رقم الهاتف غير صحيح';
  static const String passwordRequired = 'يرجى إدخال كلمة المرور';
  static const String passwordTooShort =
      'كلمة المرور يجب أن تكون 8 أحرف على الأقل';

  // Server/Network errors
  static const String invalidCredentials = 'بيانات الدخول غير صحيحة';
  static const String accountLocked = 'تم قفل الحساب مؤقتاً، حاول لاحقاً';
  static const String networkError = 'لا يوجد اتصال بالإنترنت';
  static const String timeoutError = 'انتهت مهلة الاتصال، حاول مرة أخرى';
  static const String unknownError = 'حدث خطأ غير متوقع';
  static const String serverError = 'خطأ في الخادم، يرجى المحاولة لاحقاً';

  // Semantic labels for accessibility
  static const String showPasswordLabel = 'إظهار كلمة المرور';
  static const String hidePasswordLabel = 'إخفاء كلمة المرور';
  static const String dismissErrorLabel = 'إغلاق رسالة الخطأ';

  // Legal consent (login footer)
  static const String legalConsentLead = 'بالمتابعة، تؤكد أنك اطلعت على ';
  static const String privacyPolicyLink = 'سياسة الخصوصية';
  static const String legalConsentAnd = ' و ';
  static const String termsOfUseLink = 'شروط الاستخدام';
  static const String legalConsentEnSub = 'Privacy Policy · Terms of Use';
}
