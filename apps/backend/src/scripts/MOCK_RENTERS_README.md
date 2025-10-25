# Mock Iraqi Renters Data Generator

This script creates comprehensive mock data for Iraqi renters in the rental management system, generating realistic profiles with Arabic and English content without creating any leases.

## Features

- **25 Mock Iraqi Renters**: Each with unique Arabic and English names, contact information, and addresses
- **Realistic Iraqi Data**: Iraqi phone numbers, email addresses, national IDs, and addresses
- **Mixed Profiles**: Combination of Arabic and English names (70% Arabic, 30% English)
- **Diverse Information**: Some renters have complete profiles, others have partial information
- **No Leases**: Iraqi renters are created without any lease assignments, ready for future lease creation

## Usage

### Run the Script
```bash
cd apps/backend
npm run create-mock-renters
```

### What Gets Created

The script generates:

1. **Renters** (25 total)
   - **Names**: Mix of Arabic and English first/last names
   - **Phone Numbers**: Saudi mobile numbers (050-059 prefixes)
   - **Email Addresses**: Realistic email addresses with various domains
   - **National IDs**: Saudi format (1xxxxxxxxx)
   - **Addresses**: Realistic Saudi city addresses in Arabic and English
   - **Emergency Contacts**: Family/friend contact information
   - **Notes**: Various tenant preferences and characteristics

2. **Profile Variations**
   - **Complete Profiles**: All information provided
   - **Partial Profiles**: Some information missing (realistic scenario)
   - **Contact Variations**: Different combinations of phone/email/address

## Sample Data

### Renter Examples
- **عباس الأنصاري** - Complete profile with email, national ID, address
- **خالد العباسي** - Arabic name with Iraqi address
- **Mohammed Al-Mosuli** - English name with emergency contact
- **مريم الكاظمي** - Arabic name with partial information

### Contact Information
- **Phone**: 0791670321 (Iraqi mobile format)
- **Email**: عباس.الأنصاري23@yahoo.com
- **National ID**: 1776011660 (Iraqi format)
- **Address**: حي الكرخ، الموصل (Arabic) / Al-Karkh District, Mosul (English)

### Emergency Contacts
- **Name**: عباس البغدادي
- **Phone**: 0791670321

## Database Statistics

After running the script, you'll have:
- 🏢 **9 Buildings** (existing)
- 🏗️ **47 Floors** (existing)
- 🏠 **209 Units** (existing)
- 👥 **76 Renters** (25 new Iraqi + 51 existing)
- 📋 **26 Leases** (existing)
- 💰 **300 Payments** (existing)

## Profile Characteristics

### Name Distribution
- **70% Arabic Names**: Traditional Iraqi names (including Shia-specific names like حيدر، كاظم، جعفر، حسين، عباس، مهدي، رضا)
- **30% English Names**: International/Anglicized names

### Information Completeness
- **90%** have National ID
- **80%** have email addresses
- **85%** have addresses
- **70%** have emergency contacts
- **60%** have notes/preferences

### Address Distribution
Covers major Iraqi cities:
- بغداد (Baghdad)
- البصرة (Basra)
- الموصل (Mosul)
- أربيل (Erbil)
- النجف (Najaf)
- كربلاء (Karbala)
- الكوفة (Kufa)
- سامراء (Samarra)
- الفلوجة (Fallujah)
- الرمادي (Ramadi)
- تكريت (Tikrit)
- كركوك (Kirkuk)
- السليمانية (Sulaymaniyah)
- دهوك (Dohuk)
- الناصرية (Nasiriyah)
- العمارة (Amarah)
- الكوت (Kut)
- الحلة (Hillah)

## Notes and Preferences

Generated notes include realistic Iraqi tenant characteristics:
- "يفضل الوحدات في الطابق الأرضي" (Prefers ground floor units)
- "لديه حيوانات أليفة (قطتان)" (Has pets - 2 cats)
- "يعمل في نوبات ليلية" (Works night shifts)
- "طالب - يحتاج بيئة هادئة" (Student - needs quiet environment)
- "عائلة لديها أطفال" (Family with children)
- "مواطن مسن - يحتاج سهولة الوصول" (Senior citizen - needs accessibility)
- "صاحب عمل - يحتاج موقف سيارات" (Business owner - needs parking)
- "يفضل الوحدات المفروشة" (Prefers furnished units)
- "يفضل الإيجار طويل الأمد" (Prefers long-term rental)
- "غير مدخن" (Non-smoker)
- "لديه مركبة - يحتاج مساحة موقف" (Has vehicle - needs parking space)
- "يعمل من المنزل - يحتاج إنترنت مستقر" (Works from home - needs stable internet)
- "موظف حكومي" (Government employee)
- "معلم - يحتاج هدوء لتصحيح الأوراق" (Teacher - needs quiet for grading)
- "طبيب - ساعات عمل غير منتظمة" (Medical professional - irregular hours)

## Integration

This mock data works seamlessly with:
- Renter management system
- Lease creation and assignment
- Contact information management
- Emergency contact tracking
- Tenant preference tracking
- Payment and communication systems

## Cleanup

The script includes a cleanup method that can be used to remove all created mock data if needed. This is useful for testing and development.

## Notes

- All Arabic text uses proper RTL formatting
- Phone numbers follow Iraqi mobile number format (0770-0792 prefixes)
- Email addresses use realistic domains
- National IDs follow Iraqi format (1xxxxxxxxx)
- Addresses include both Arabic and English versions
- Emergency contacts are realistic family/friend names
- No leases are created - Iraqi renters are ready for lease assignment
- Includes traditional Iraqi names and Shia-specific names
