/// Bilingual legal copy for الملكية (Al-Malakya) rental-management platform.
/// PDF layout: Arabic sections first, then English sections (same order).
library legal_malakya;

const String operatorNameAr = 'الملكية';
const String operatorNameEn = 'Al-Malakya';
const String contactEmail = 'enkisomer@gmail.com';
const String contactPhone = '+9647805628606';

enum LegalDocKind { privacy, terms }

class BilingualSection {
  const BilingualSection({
    required this.titleAr,
    required this.bodyAr,
    required this.titleEn,
    required this.bodyEn,
  });

  final String titleAr;
  final String bodyAr;
  final String titleEn;
  final String bodyEn;
}

const List<BilingualSection> privacySectionsBilingual = [
  BilingualSection(
    titleAr: 'مقدمة',
    titleEn: 'Introduction',
    bodyAr:
        'تصف سياسة الخصوصية هذه كيفية جمع واستخدام وتخزين وحماية المعلومات عند استخدامك منصة «الملكية» (نظام إدارة الإيجارات والعقود والمدفوعات المرتبطة بها) عبر تطبيق الويب أو واجهات البرمجة المرتبطة. باستخدام الخدمة فإنك تقر بأنك اطلعت على هذه السياسة.',
    bodyEn:
        'This Privacy Policy explains how information is collected, used, stored, and protected when you use the «Al-Malakya» platform (rental management for buildings, units, leases, and related payments) via the web application and related APIs. By using the service, you acknowledge that you have read this policy.',
  ),
  BilingualSection(
    titleAr: 'المسؤول عن المعالجة',
    titleEn: 'Data controller',
    bodyAr:
        'المسؤول عن البيانات وفقاً لهذه السياسة هو: $operatorNameAr ($operatorNameEn). للاستفسارات المتعلقة بالخصوصية أو ممارسة الحقوق: البريد الإلكتروني $contactEmail، والهاتف $contactPhone.',
    bodyEn:
        'The data controller for the purposes of this policy is: $operatorNameEn ($operatorNameAr). For privacy questions or to exercise your rights, contact: $contactEmail and $contactPhone.',
  ),
  BilingualSection(
    titleAr: 'ما الذي تجمعه المنصة؟',
    titleEn: 'What we collect',
    bodyAr:
        'قد تشمل البيانات: معرفات الحساب (البريد الإلكتروني أو رقم الهاتف المستخدم كاسم مستخدم)، الاسم، رقم الهاتف، ودورك في النظام (مثل: مدير النظام، محصّل، مالك، مستأجر). كما قد تُعالج بيانات تشغيلية تُدخلها الجهة المشغّلة أو المستخدمون المصرّح لهم: معلومات المباني والوحدات، العقود والإيجارات، المستأجرين، المدفوعات والإيصالات، المصروفات، السلف والتسويات، التأمينات أو الودائع عند استخدام هذه الوحدات في النظام، والمستندات أو المرفقات التي تُرفع ضمن سير العمل. قد تُسجّل الخادم سجلات تقنية محدودة (مثل عنوان IP والطوابع الزمنية) لأغراض الأمن واستكشاف الأخطاء.',
    bodyEn:
        'Data may include: account identifiers (email or phone used as username), name, phone number, and your role (e.g. system administrator, collector, owner, tenant). Operational data entered by the operator or authorized users may include: buildings and units, leases, renters, payments and receipts, expenses, advances and settlements, insurance or deposits when those features are used, and documents or attachments uploaded in workflows. Servers may log limited technical data (such as IP address and timestamps) for security and troubleshooting.',
  ),
  BilingualSection(
    titleAr: 'الأغراض والأساس القانوني',
    titleEn: 'Purposes and legal bases',
    bodyAr:
        'نستخدم البيانات لتشغيل المنصة وتوفير الوظائف المطلوبة (إدارة الإيجارات والتحصيل والتقارير حسب صلاحيات الدور)، والمصادقة على الهوية، ومنع الاحتيال وإساءة الاستخدام، والامتثال للالتزامات القانونية عندما تنطبق، وتحسين الأمان والاستقرار. يجب ألا يُستخدم الحساب لأغراض غير مشروعة أو مخالفة للقوانين المعمول بها.',
    bodyEn:
        'We process data to operate the platform and provide requested functionality (rent management, collection, and reporting according to role permissions), authenticate users, prevent fraud and misuse, comply with applicable legal obligations, and maintain security and stability. Accounts must not be used for unlawful purposes or in violation of applicable law.',
  ),
  BilingualSection(
    titleAr: 'ملفات تعريف الارتباط والجلسات',
    titleEn: 'Cookies and sessions',
    bodyAr:
        'عند تسجيل الدخول عبر المتصفح، قد يضع النظام رمز جلسة في ملف تعريف ارتباط httpOnly مرتبطاً بمصادقة المستخدم (مثل JWT) لمدة محدودة، مع إعدادات أمان مثل SameSite وSecure في بيئة الإنتاج. لا تُستخدم هذه الآلية لتتبع الإعلانات الخارجية.',
    bodyEn:
        'When you sign in via a browser, the system may set an httpOnly session cookie for authentication (such as a JWT) for a limited time, with security settings such as SameSite and Secure in production. These mechanisms are not used for third-party advertising tracking.',
  ),
  BilingualSection(
    titleAr: 'الأمن',
    titleEn: 'Security',
    bodyAr:
        'تُخزّن كلمات المرور بصيغة مُشتّتة (تجزئة) وليس بنص صريح. يُنقل الاتصال عبر HTTPS عند تكوين الخادم بذلك. لا يوجد نظام خالٍ من المخاطر؛ ينبغي حماية أجهزتك وعدم مشاركة بيانات الدخول.',
    bodyEn:
        'Passwords are stored using one-way hashing, not in plain text. Connections should use HTTPS when the server is configured accordingly. No system is risk-free; protect your devices and do not share login credentials.',
  ),
  BilingualSection(
    titleAr: 'خدمات الطرف الثالث (عند التفعيل)',
    titleEn: 'Third-party services (when enabled)',
    bodyAr:
        'قد تُفعّل الجهة المشغّلة تكاملات اختيارية مثل واتساب للأعمال (ميتا) لإرسال تذكيرات أو رسائل تشغيلية، أو خدمات إشعارات مثل Firebase Cloud Messaging (غوغل) لتطبيقات الجوال. عند التفعيل، تُعالج أرقام الهواتف أو الرموز المميّزة وفق سياسات المزوّدين الخارجيين. لا نبيع بياناتك الشخصية.',
    bodyEn:
        'The operator may enable optional integrations such as WhatsApp Business (Meta) for reminders or operational messages, or notification services such as Firebase Cloud Messaging (Google) for mobile apps. When enabled, phone numbers or device tokens may be processed under the third parties’ policies. We do not sell your personal data.',
  ),
  BilingualSection(
    titleAr: 'الاحتفاظ والمشاركة',
    titleEn: 'Retention and sharing',
    bodyAr:
        'تُحتفظ بالبيانات طالما كان ذلك ضرورياً لتشغيل الخدمة والالتزامات القانونية والمحاسبية للجهة المشغّلة. قد تُشارك البيانات داخل نطاق الصلاحيات (مثل ما يراه المالك مقابل ما يراه المستأجر) وفق إعدادات النظام. لا يُسمح بالوصول إلا للمستخدمين المصرّح لهم لدى المشغّل.',
    bodyEn:
        'Data is retained as long as necessary to operate the service and meet the operator’s legal and accounting obligations. Data may be shared within permission boundaries (for example, what an owner sees versus a tenant) according to system configuration. Access is limited to users authorized by the operator.',
  ),
  BilingualSection(
    titleAr: 'حقوقك',
    titleEn: 'Your rights',
    bodyAr:
        'حسب القانون المعمول به، قد يحق لك طلب الاطلاع أو التصحيح أو الحذف أو تقييد المعالجة أو الاعتراض، مع مراعاة حقوق الآخرين والالتزامات التعاقدية والقانونية. تواصل عبر بيانات الاتصال أعلاه. قد نطلب التحقق من هويتك قبل الاستجابة.',
    bodyEn:
        'Depending on applicable law, you may have the right to access, rectify, delete, restrict processing, or object. Contact us using the details above. We may need to verify your identity before responding, and some requests may be limited by the rights of others or legal and contractual duties.',
  ),
  BilingualSection(
    titleAr: 'التغييرات',
    titleEn: 'Changes',
    bodyAr:
        'قد تُحدَّث هذه السياسة من وقت لآخر. تاريخ السريان يُذكر في النسخة المنشورة. الاستمرار في استخدام الخدمة بعد التحديث يعني الإقرار بالنشر المعقول للتغييرات حيث ينطبق ذلك.',
    bodyEn:
        'This policy may be updated from time to time. The effective version is the one published with the service. Continued use after updates constitutes acknowledgment of reasonably published changes where applicable.',
  ),
  BilingualSection(
    titleAr: 'إخلاء مسؤولية قانونية',
    titleEn: 'Disclaimer',
    bodyAr:
        'هذا النص معلوماتي ولا يغني عن الاستشارة القانونية المهنية حيث يلزم.',
    bodyEn:
        'This text is informational and is not a substitute for professional legal advice where required.',
  ),
];

const List<BilingualSection> termsSectionsBilingual = [
  BilingualSection(
    titleAr: 'القبول',
    titleEn: 'Acceptance',
    bodyAr:
        'باستخدام منصة الملكية فإنك توافق على شروط الاستخدام هذه. إذا كنت لا توافق، فلا تستخدم الخدمة.',
    bodyEn:
        'By using the Al-Malakya platform, you agree to these Terms of Use. If you do not agree, do not use the service.',
  ),
  BilingualSection(
    titleAr: 'طبيعة الخدمة',
    titleEn: 'Nature of the service',
    bodyAr:
        'المنصة أداة تشغيلية لإدارة بيانات الإيجار والعقارات والمدفوعات المرتبطة بها ضمن نطاق ما يوفّره النظام (مثل المباني والوحدات والعقود والتحصيل والتقارير حسب الميزات المفعّلة). لا تُقدَّم المنصّة كاستشارة قانونية أو ضريبية أو محاسبية؛ أي قرار تجاري أو قانوني يبقى على عاتق المشغّل والمستخدمين.',
    bodyEn:
        'The platform is an operational tool for managing rental, property, and related payment data within the features provided (such as buildings, units, contracts, collection, and reporting, as enabled). The platform does not provide legal, tax, or accounting advice; business and legal decisions remain with the operator and users.',
  ),
  BilingualSection(
    titleAr: 'الحسابات والأدوار',
    titleEn: 'Accounts and roles',
    bodyAr:
        'يُصدَر لك دور (مثل مدير، محصّل، مالك، مستأجر) يحدد ما يمكنك رؤيته وتعديله. أنت مسؤول عن سرية بيانات الدخول وأي نشاط يتم عبر حسابك. يجب إبلاغ المشغّل فوراً عن أي استخدام غير مصرّح به.',
    bodyEn:
        'You are assigned a role (such as administrator, collector, owner, or tenant) that controls what you can view and change. You are responsible for the confidentiality of your credentials and for activity under your account. Notify the operator promptly of any unauthorized use.',
  ),
  BilingualSection(
    titleAr: 'الاستخدام المقبول',
    titleEn: 'Acceptable use',
    bodyAr:
        'يُحظر إساءة استخدام الخدمة، أو محاولة اختراق الأنظمة، أو إعادة إنتاج غير مصرّح بها، أو إدخال برمجيات ضارة، أو إرهاق البنية التحتية، أو استخدام المنصّة لأي غرض غير قانوني. يحق للمشغّل تعليق أو إنهاء الوصول عند مخالفة جدية.',
    bodyEn:
        'You must not misuse the service, attempt to compromise systems, scrape or copy data without authorization, introduce malware, overload infrastructure, or use the platform for unlawful purposes. The operator may suspend or terminate access for serious breaches.',
  ),
  BilingualSection(
    titleAr: 'دقة البيانات',
    titleEn: 'Accuracy of data',
    bodyAr:
        'أنت مسؤول عن صحة البيانات التي تُدخلها أو تعتمدها (مبالغ، تواريخ، هويات، مرفقات). الأخطاء قد تؤثر على التقارير والتحصيل والعلاقات التعاقدية بين الأطراف.',
    bodyEn:
        'You are responsible for the accuracy of data you enter or rely on (amounts, dates, identities, attachments). Errors may affect reports, collections, and contractual relationships between parties.',
  ),
  BilingualSection(
    titleAr: 'الملكية الفكرية والترخيص',
    titleEn: 'Intellectual property and licence',
    bodyAr:
        'تبقى حقوق البرمجيات والعلامات والمحتوى المقدَّم ضمن المنصّة للمالك المرخّص أو للمشغّل حسب الاتفاق. يُمنَح لك ترخيص استخدام محدود وغير حصري لاستخدام الواجهة ضمن نطاق حسابك ودورك.',
    bodyEn:
        'Software, branding, and materials provided in the platform remain with the licensor or operator as applicable. You receive a limited, non-exclusive licence to use the interface within your account and role.',
  ),
  BilingualSection(
    titleAr: 'إخلاء المسؤولية والتوفر',
    titleEn: 'Disclaimer and availability',
    bodyAr:
        'تُقدَّم الخدمة «كما هي» و«حسب التوفر» ضمن حدود الصيانة والبنية التحتية. لا نضمن خلو الأخطاء أو الانقطاعات. لن نكون مسؤولين عن أضرار غير مباشرة أو تبعية إذا سمح القانون بذلك.',
    bodyEn:
        'The service is provided «as is» and «as available» subject to maintenance and infrastructure limits. We do not warrant error-free or uninterrupted operation. To the extent permitted by law, we are not liable for indirect or consequential damages.',
  ),
  BilingualSection(
    titleAr: 'القانون الواجب التطبيق',
    titleEn: 'Governing law',
    bodyAr:
        'تخضع هذه الشروط للقوانين المعمول بها في العراق ما لم يُتفق كتابياً على غير ذلك بينك وبين المشغّل، مع مراعاة أي قواعد إلزامية تمنحك حقوقاً أقوى.',
    bodyEn:
        'These terms are governed by the laws of Iraq unless you and the operator expressly agree otherwise in writing, without prejudice to mandatory rules that may grant you stronger rights.',
  ),
  BilingualSection(
    titleAr: 'التواصل',
    titleEn: 'Contact',
    bodyAr:
        'للاستفسارات المتعلقة بهذه الشروط: $contactEmail — $contactPhone.',
    bodyEn:
        'For questions about these terms: $contactEmail — $contactPhone.',
  ),
  BilingualSection(
    titleAr: 'إخلاء مسؤولية قانونية',
    titleEn: 'Disclaimer',
    bodyAr:
        'هذا النص معلوماتي ولا يغني عن الاستشارة القانونية المهنية حيث يلزم.',
    bodyEn:
        'This text is informational and is not a substitute for professional legal advice where required.',
  ),
];

({String ar, String en}) legalDocTitles(LegalDocKind kind) {
  switch (kind) {
    case LegalDocKind.privacy:
      return (ar: 'سياسة الخصوصية', en: 'Privacy Policy');
    case LegalDocKind.terms:
      return (ar: 'شروط الاستخدام', en: 'Terms of Use');
  }
}

List<BilingualSection> sectionsForKind(LegalDocKind kind) {
  switch (kind) {
    case LegalDocKind.privacy:
      return privacySectionsBilingual;
    case LegalDocKind.terms:
      return termsSectionsBilingual;
  }
}

String pdfFileName(LegalDocKind kind) {
  switch (kind) {
    case LegalDocKind.privacy:
      return 'Al-Malakya-Privacy-Policy-bilingual.pdf';
    case LegalDocKind.terms:
      return 'Al-Malakya-Terms-of-Use-bilingual.pdf';
  }
}
