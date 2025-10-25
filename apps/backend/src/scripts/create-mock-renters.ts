import { DatabaseService } from '../services/database.service';
import { RenterService } from '../services/renter.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface MockRenter {
  name: string;
  phone?: string;
  email?: string;
  national_id?: string;
  address?: string;
  address_ar?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  notes_ar?: string;
}

class MockRenterGenerator {
  private createdRenters: any[] = [];

  // Iraqi Arabic names (first and last names)
  private firstNames = [
    'أحمد', 'محمد', 'عبدالله', 'عبدالرحمن', 'سعد', 'خالد', 'عبدالعزيز', 'فهد',
    'عمر', 'يوسف', 'علي', 'حسن', 'محمود', 'إبراهيم', 'عبداللطيف', 'ناصر',
    'فاطمة', 'عائشة', 'خديجة', 'مريم', 'زينب', 'رقية', 'أم كلثوم', 'سارة',
    'نورا', 'هند', 'ريم', 'لينا', 'دانا', 'رنا', 'نور', 'ياسمين',
    'حيدر', 'كاظم', 'جعفر', 'حسين', 'عباس', 'مهدي', 'رضا', 'علي',
    'زهراء', 'فاطمة', 'عائشة', 'خديجة', 'مريم', 'زينب', 'رقية', 'أم كلثوم'
  ];

  private lastNames = [
    'الحسيني', 'الكاظمي', 'الجعفري', 'العباسي', 'المهدوي', 'الرضوي', 'العليوي',
    'البغدادي', 'الموصلي', 'البصري', 'الكربلائي', 'النجفي', 'الكوفي', 'الديواني',
    'الزبيري', 'الأنصاري', 'القرشي', 'الهاشمي', 'العلوي', 'الجعفري', 'الحسيني',
    'الكاظمي', 'العباسي', 'المهدوي', 'الرضوي', 'البغدادي', 'الموصلي', 'البصري'
  ];

  // English names for international renters (Iraqi style)
  private englishFirstNames = [
    'Ahmed', 'Mohammed', 'Abdullah', 'Abdulrahman', 'Saad', 'Khalid', 'Abdulaziz', 'Fahad',
    'Omar', 'Youssef', 'Ali', 'Hassan', 'Mahmoud', 'Ibrahim', 'Abdullatif', 'Nasser',
    'Fatima', 'Aisha', 'Khadija', 'Maryam', 'Zainab', 'Ruqayyah', 'Umm Kulthum', 'Sarah',
    'Nora', 'Hind', 'Reem', 'Lina', 'Dana', 'Rana', 'Nour', 'Yasmin',
    'Haider', 'Kadhim', 'Jaafar', 'Hussein', 'Abbas', 'Mahdi', 'Ridha', 'Ali',
    'Zahra', 'Fatima', 'Aisha', 'Khadija', 'Maryam', 'Zainab', 'Ruqayyah', 'Umm Kulthum'
  ];

  private englishLastNames = [
    'Al-Husseini', 'Al-Kadhim', 'Al-Jaafari', 'Al-Abbasi', 'Al-Mahdawi', 'Al-Ridawi', 'Al-Alawi',
    'Al-Baghdadi', 'Al-Mosuli', 'Al-Basri', 'Al-Karbalai', 'Al-Najafi', 'Al-Kufi', 'Al-Diwani',
    'Al-Zubairi', 'Al-Ansari', 'Al-Qurashi', 'Al-Hashimi', 'Al-Alawi', 'Al-Jaafari', 'Al-Husseini',
    'Al-Kadhim', 'Al-Abbasi', 'Al-Mahdawi', 'Al-Ridawi', 'Al-Baghdadi', 'Al-Mosuli', 'Al-Basri'
  ];

  // Iraqi phone number prefixes
  private phonePrefixes = ['0770', '0771', '0772', '0773', '0780', '0781', '0782', '0790', '0791', '0792'];

  // Email domains
  private emailDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com'];

  // Iraqi cities and addresses
  private cities = [
    { en: 'Baghdad', ar: 'بغداد' },
    { en: 'Basra', ar: 'البصرة' },
    { en: 'Mosul', ar: 'الموصل' },
    { en: 'Erbil', ar: 'أربيل' },
    { en: 'Najaf', ar: 'النجف' },
    { en: 'Karbala', ar: 'كربلاء' },
    { en: 'Kufa', ar: 'الكوفة' },
    { en: 'Samarra', ar: 'سامراء' },
    { en: 'Fallujah', ar: 'الفلوجة' },
    { en: 'Ramadi', ar: 'الرمادي' },
    { en: 'Tikrit', ar: 'تكريت' },
    { en: 'Kirkuk', ar: 'كركوك' },
    { en: 'Sulaymaniyah', ar: 'السليمانية' },
    { en: 'Dohuk', ar: 'دهوك' },
    { en: 'Nasiriyah', ar: 'الناصرية' },
    { en: 'Amarah', ar: 'العمارة' },
    { en: 'Kut', ar: 'الكوت' },
    { en: 'Hillah', ar: 'الحلة' }
  ];

  private addressTemplates = [
    { en: 'Rashid Street, {city}', ar: 'شارع الرشيد، {city}' },
    { en: 'Al-Mansour District, {city}', ar: 'حي المنصور، {city}' },
    { en: 'Al-Karkh District, {city}', ar: 'حي الكرخ، {city}' },
    { en: 'Al-Rusafa District, {city}', ar: 'حي الرصافة، {city}' },
    { en: 'Al-Jadriya District, {city}', ar: 'حي الجادرية، {city}' },
    { en: 'Al-Kadhimiya District, {city}', ar: 'حي الكاظمية، {city}' },
    { en: 'Al-Adhamiya District, {city}', ar: 'حي الأعظمية، {city}' },
    { en: 'Al-Sadr City, {city}', ar: 'مدينة الصدر، {city}' },
    { en: 'Al-Dora District, {city}', ar: 'حي الدورة، {city}' },
    { en: 'Al-Zaafaraniya District, {city}', ar: 'حي الزعفرانية، {city}' }
  ];

  // National ID patterns (Iraqi format: 1xxxxxxxxx)
  private generateNationalId(): string {
    const prefix = '1';
    const randomDigits = Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
    return prefix + randomDigits;
  }

  // Generate phone number
  private generatePhoneNumber(): string {
    const prefix = this.phonePrefixes[Math.floor(Math.random() * this.phonePrefixes.length)];
    const number = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return prefix + number;
  }

  // Generate email
  private generateEmail(firstName: string, lastName: string): string {
    const domain = this.emailDomains[Math.floor(Math.random() * this.emailDomains.length)];
    const randomNum = Math.floor(Math.random() * 100);
    return `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomNum}@${domain}`;
  }

  // Generate address
  private generateAddress(): { en: string; ar: string } {
    const city = this.cities[Math.floor(Math.random() * this.cities.length)];
    const template = this.addressTemplates[Math.floor(Math.random() * this.addressTemplates.length)];
    
    return {
      en: template.en.replace('{city}', city.en),
      ar: template.ar.replace('{city}', city.ar)
    };
  }

  // Generate emergency contact
  private generateEmergencyContact(): { name: string; phone: string } {
    const firstName = this.firstNames[Math.floor(Math.random() * this.firstNames.length)];
    const lastName = this.lastNames[Math.floor(Math.random() * this.lastNames.length)];
    const phone = this.generatePhoneNumber();
    
    return {
      name: `${firstName} ${lastName}`,
      phone
    };
  }

  // Generate notes
  private generateNotes(): { en: string; ar: string } {
    const notes = [
      { en: 'Prefers ground floor units', ar: 'يفضل الوحدات في الطابق الأرضي' },
      { en: 'Has pets (2 cats)', ar: 'لديه حيوانات أليفة (قطتان)' },
      { en: 'Works night shifts', ar: 'يعمل في نوبات ليلية' },
      { en: 'Student - needs quiet environment', ar: 'طالب - يحتاج بيئة هادئة' },
      { en: 'Family with children', ar: 'عائلة لديها أطفال' },
      { en: 'Senior citizen - needs accessibility', ar: 'مواطن مسن - يحتاج سهولة الوصول' },
      { en: 'Business owner - needs parking', ar: 'صاحب عمل - يحتاج موقف سيارات' },
      { en: 'Prefers furnished units', ar: 'يفضل الوحدات المفروشة' },
      { en: 'Long-term tenant preferred', ar: 'يفضل الإيجار طويل الأمد' },
      { en: 'Non-smoker', ar: 'غير مدخن' },
      { en: 'Has vehicle - needs parking space', ar: 'لديه مركبة - يحتاج مساحة موقف' },
      { en: 'Works from home - needs stable internet', ar: 'يعمل من المنزل - يحتاج إنترنت مستقر' },
      { en: 'Government employee', ar: 'موظف حكومي' },
      { en: 'Teacher - needs quiet for grading', ar: 'معلم - يحتاج هدوء لتصحيح الأوراق' },
      { en: 'Medical professional - irregular hours', ar: 'طبيب - ساعات عمل غير منتظمة' }
    ];

    return notes[Math.floor(Math.random() * notes.length)];
  }

  generateMockRenters(): MockRenter[] {
    const renters: MockRenter[] = [];

    for (let i = 0; i < 25; i++) {
      // Mix of Arabic and English names
      const useArabic = Math.random() > 0.3; // 70% Arabic names, 30% English
      
      let firstName: string;
      let lastName: string;
      
      if (useArabic) {
        firstName = this.firstNames[Math.floor(Math.random() * this.firstNames.length)];
        lastName = this.lastNames[Math.floor(Math.random() * this.lastNames.length)];
      } else {
        firstName = this.englishFirstNames[Math.floor(Math.random() * this.englishFirstNames.length)];
        lastName = this.englishLastNames[Math.floor(Math.random() * this.englishLastNames.length)];
      }

      const fullName = `${firstName} ${lastName}`;
      const phone = this.generatePhoneNumber();
      const email = this.generateEmail(firstName, lastName);
      const nationalId = this.generateNationalId();
      const address = this.generateAddress();
      const emergencyContact = this.generateEmergencyContact();
      const notes = this.generateNotes();

      // Some renters might not have all information
      const hasEmail = Math.random() > 0.2; // 80% have email
      const hasNationalId = Math.random() > 0.1; // 90% have national ID
      const hasAddress = Math.random() > 0.15; // 85% have address
      const hasEmergencyContact = Math.random() > 0.3; // 70% have emergency contact
      const hasNotes = Math.random() > 0.4; // 60% have notes

      renters.push({
        name: fullName,
        phone,
        email: hasEmail ? email : undefined,
        national_id: hasNationalId ? nationalId : undefined,
        address: hasAddress ? address.en : undefined,
        address_ar: hasAddress ? address.ar : undefined,
        emergency_contact_name: hasEmergencyContact ? emergencyContact.name : undefined,
        emergency_contact_phone: hasEmergencyContact ? emergencyContact.phone : undefined,
        notes: hasNotes ? notes.en : undefined,
        notes_ar: hasNotes ? notes.ar : undefined
      });
    }

    return renters;
  }

  async createMockRenters(): Promise<void> {
    console.log('👥 Creating mock Iraqi renter data...');
    
    try {
      // Check database connection
      const isConnected = await DatabaseService.checkConnection();
      if (!isConnected) {
        throw new Error('Database connection failed');
      }

      // Generate mock data
      const mockRenters = this.generateMockRenters();
      console.log(`📊 Generated ${mockRenters.length} mock Iraqi renters`);

      // Create renters
      for (const renterData of mockRenters) {
        console.log(`👤 Creating renter: ${renterData.name}`);
        
        const renter = await RenterService.createRenter(renterData);
        this.createdRenters.push(renter);
        
        console.log(`   ✅ Renter created with ID: ${renter.id}`);
        console.log(`   📞 Phone: ${renter.phone || 'N/A'}`);
        console.log(`   📧 Email: ${renter.email || 'N/A'}`);
        console.log(`   🆔 National ID: ${renter.national_id || 'N/A'}`);
        console.log(`   📍 Address: ${renter.address_ar || renter.address || 'N/A'}`);
        console.log(`   🚨 Emergency: ${renter.emergency_contact_name || 'N/A'}`);
        console.log('');
      }

      // Get final statistics
      const stats = await DatabaseService.getStats();
      console.log('📊 Final Database Statistics:');
      console.log(`   🏢 Buildings: ${stats.buildings}`);
      console.log(`   🏗️ Floors: ${stats.floors}`);
      console.log(`   🏠 Units: ${stats.units}`);
      console.log(`   👥 Renters: ${stats.renters}`);
      console.log(`   📋 Leases: ${stats.leases}`);
      console.log(`   💰 Payments: ${stats.payments}`);

      console.log('\n🎉 Mock Iraqi renter data creation completed successfully!');
      console.log('📝 Note: No leases were created. Iraqi renters are ready for lease assignment.');
      
    } catch (error) {
      console.error('❌ Error creating mock Iraqi renter data:', error);
      throw error;
    }
  }

  async cleanup(): Promise<void> {
    console.log('\n🧹 Cleaning up mock renter data...');
    
    try {
      // Delete all created renters
      for (const renter of this.createdRenters) {
        await RenterService.deleteRenter(renter.id);
        console.log(`   🗑️ Deleted renter: ${renter.name}`);
      }
      
      console.log('✅ Cleanup completed');
    } catch (error) {
      console.error('❌ Error during cleanup:', error);
    }
  }
}

async function createMockRenters() {
  const generator = new MockRenterGenerator();
  
  try {
    await generator.createMockRenters();
  } catch (error) {
    console.error('❌ Mock renter data creation failed:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  createMockRenters().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

export { MockRenterGenerator };
