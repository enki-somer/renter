import { DatabaseService } from '../services/database.service';
import { PaymentService } from '../services/payment.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface PaymentRecord {
  leaseId: string;
  unitId: string;
  renterId: string;
  renterName: string;
  unitNumber: string;
  buildingName: string;
  rentAmount: number;
  rentType: 'monthly' | 'annual';
  paymentAmount: number;
  paymentType: 'rent' | 'deposit' | 'late_fee' | 'maintenance' | 'utility' | 'penalty';
  paymentMethod: 'cash' | 'bank_transfer' | 'check';
  paymentStatus: 'paid' | 'pending' | 'overdue' | 'partial';
  dueDate: Date;
  paidDate?: Date | null;
  notes: string;
  notesAr: string;
}

class IraqiPaymentGenerator {
  private createdPayments: any[] = [];
  private paymentRecords: PaymentRecord[] = [];

  // Payment types with Arabic translations
  private paymentTypes = [
    { type: 'rent', ar: 'إيجار', description: 'Monthly/Annual rent payment' },
    { type: 'deposit', ar: 'وديعة', description: 'Security deposit payment' },
    { type: 'late_fee', ar: 'رسوم تأخير', description: 'Late payment penalty' },
    { type: 'maintenance', ar: 'صيانة', description: 'Building maintenance fee' },
    { type: 'utility', ar: 'مرافق', description: 'Utility bill payment' },
    { type: 'penalty', ar: 'غرامة', description: 'Contract violation penalty' }
  ];

  // Payment methods with Arabic translations
  private paymentMethods = [
    { method: 'cash', ar: 'نقداً', description: 'Cash payment' },
    { method: 'bank_transfer', ar: 'تحويل بنكي', description: 'Bank transfer' },
    { method: 'check', ar: 'شيك', description: 'Check payment' }
  ];

  // Payment statuses with Arabic translations
  private paymentStatuses = [
    { status: 'paid', ar: 'مدفوع', description: 'Payment completed' },
    { status: 'pending', ar: 'معلق', description: 'Payment pending' },
    { status: 'overdue', ar: 'متأخر', description: 'Payment overdue' },
    { status: 'partial', ar: 'جزئي', description: 'Partial payment' }
  ];

  // Iraqi banks for bank transfers
  private iraqiBanks = [
    'البنك المركزي العراقي',
    'بنك الرافدين',
    'البنك العراقي للتجارة',
    'بنك بغداد',
    'البنك الأهلي العراقي',
    'بنك الإمارات دبي الإسلامي',
    'بنك الخليج',
    'البنك العربي'
  ];

  async generatePayments(): Promise<void> {
    console.log('💰 Creating Iraqi payment records for 2025...');
    
    try {
      // Check database connection
      const isConnected = await DatabaseService.checkConnection();
      if (!isConnected) {
        throw new Error('Database connection failed');
      }

      console.log('✅ Database connection verified');

      // Get all active leases
      const leases = await this.getAllActiveLeases();
      console.log(`📋 Found ${leases.length} active leases`);

      if (leases.length === 0) {
        throw new Error('No active leases found. Please run create-iraqi-leases first.');
      }

      // Generate payment records for each lease
      await this.generatePaymentRecords(leases);
      
      // Create payments in database
      await this.createPaymentsInDatabase();

      // Get final statistics
      const stats = await DatabaseService.getStats();
      console.log('\n📊 Final Database Statistics:');
      console.log(`   🏢 Buildings: ${stats.buildings}`);
      console.log(`   🏗️ Floors: ${stats.floors}`);
      console.log(`   🏠 Units: ${stats.units}`);
      console.log(`   👥 Renters: ${stats.renters}`);
      console.log(`   📋 Leases: ${stats.leases}`);
      console.log(`   💰 Payments: ${stats.payments}`);

      console.log('\n🎉 Iraqi payment generation completed successfully!');
      console.log('📝 Note: All payments are in Iraqi Dinar (IQD) with various payment types');
      
    } catch (error) {
      console.error('❌ Error generating Iraqi payments:', error);
      throw error;
    }
  }

  private async getAllActiveLeases(): Promise<any[]> {
    const query = `
      SELECT 
        l.id as lease_id,
        l.unit_id,
        l.renter_id,
        l.rent_amount,
        l.rent_type,
        l.rent_type_ar,
        l.security_deposit,
        l.lease_start_date,
        l.lease_end_date,
        l.payment_day,
        l.status,
        l.status_ar,
        u.unit_number,
        u.unit_display_name,
        f.floor_number,
        b.name_ar as building_name_ar,
        r.name as renter_name,
        r.phone as renter_phone
      FROM leases l
      JOIN units u ON l.unit_id = u.id
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      JOIN renters r ON l.renter_id = r.id
      WHERE l.status = 'active'
      ORDER BY b.name_ar, f.floor_number, u.unit_number
    `;
    
    const result = await DatabaseService.query(query);
    
    // Convert string values to numbers
    return result.rows.map(row => ({
      ...row,
      rent_amount: parseFloat(row.rent_amount) || 0,
      security_deposit: parseFloat(row.security_deposit) || 0
    }));
  }

  private async generatePaymentRecords(leases: any[]): Promise<void> {
    console.log('\n📋 Generating payment records...');
    
    for (const lease of leases) {
      console.log(`\n🏠 Processing lease for ${lease.renter_name} in ${lease.building_name_ar} - Unit ${lease.unit_number}`);
      
      // Generate different types of payments for this lease
      await this.generateRentPayments(lease);
      await this.generateDepositPayments(lease);
      await this.generateLateFeePayments(lease);
      await this.generateMaintenancePayments(lease);
      await this.generateUtilityPayments(lease);
      await this.generatePenaltyPayments(lease);
    }

    console.log(`   ✅ Generated ${this.paymentRecords.length} payment records`);
  }

  private async generateRentPayments(lease: any): Promise<void> {
    const startDate = new Date(lease.lease_start_date);
    const endDate = new Date(lease.lease_end_date);
    const paymentDay = lease.payment_day || 1;
    
    // Generate rent payments based on lease type using ACTUAL lease amounts
    if (lease.rent_type === 'monthly') {
      // Monthly rent payments - use actual lease rent amount
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        const dueDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), paymentDay);
        const paidDate = this.generatePaidDate(dueDate, 0.85); // 85% paid on time
        
        this.paymentRecords.push({
          leaseId: lease.lease_id,
          unitId: lease.unit_id,
          renterId: lease.renter_id,
          renterName: lease.renter_name,
          unitNumber: lease.unit_number,
          buildingName: lease.building_name_ar,
          rentAmount: lease.rent_amount, // Use actual lease amount
          rentType: lease.rent_type,
          paymentAmount: lease.rent_amount, // Use actual lease amount
          paymentType: 'rent',
          paymentMethod: this.getRandomPaymentMethod(),
          paymentStatus: paidDate ? 'paid' : (this.isOverdue(dueDate) ? 'overdue' : 'pending'),
          dueDate,
          paidDate,
          notes: `Monthly rent payment for ${lease.building_name_ar} - Unit ${lease.unit_number}`,
          notesAr: `دفعة إيجار شهرية لـ ${lease.building_name_ar} - الوحدة ${lease.unit_number}`
        });
        
        currentDate.setMonth(currentDate.getMonth() + 1);
      }
    } else {
      // Annual rent payments - use actual lease rent amount
      const dueDate = new Date(startDate.getFullYear(), startDate.getMonth(), paymentDay);
      const paidDate = this.generatePaidDate(dueDate, 0.9); // 90% paid on time for annual
      
      this.paymentRecords.push({
        leaseId: lease.lease_id,
        unitId: lease.unit_id,
        renterId: lease.renter_id,
        renterName: lease.renter_name,
        unitNumber: lease.unit_number,
        buildingName: lease.building_name_ar,
        rentAmount: lease.rent_amount, // Use actual lease amount
        rentType: lease.rent_type,
        paymentAmount: lease.rent_amount, // Use actual lease amount
        paymentType: 'rent',
        paymentMethod: this.getRandomPaymentMethod(),
        paymentStatus: paidDate ? 'paid' : (this.isOverdue(dueDate) ? 'overdue' : 'pending'),
        dueDate,
        paidDate,
        notes: `Annual rent payment for ${lease.building_name_ar} - Unit ${lease.unit_number}`,
        notesAr: `دفعة إيجار سنوية لـ ${lease.building_name_ar} - الوحدة ${lease.unit_number}`
      });
    }
  }

  private async generateDepositPayments(lease: any): Promise<void> {
    // Security deposit payment (usually paid at lease start) - use ACTUAL lease deposit amount
    const startDate = new Date(lease.lease_start_date);
    const dueDate = new Date(startDate);
    const paidDate = this.generatePaidDate(dueDate, 0.95); // 95% paid on time for deposits
    
    this.paymentRecords.push({
      leaseId: lease.lease_id,
      unitId: lease.unit_id,
      renterId: lease.renter_id,
      renterName: lease.renter_name,
      unitNumber: lease.unit_number,
      buildingName: lease.building_name_ar,
      rentAmount: lease.rent_amount,
      rentType: lease.rent_type,
      paymentAmount: lease.security_deposit, // Use actual lease deposit amount
      paymentType: 'deposit',
      paymentMethod: this.getRandomPaymentMethod(),
      paymentStatus: paidDate ? 'paid' : 'pending',
      dueDate,
      paidDate,
      notes: `Security deposit for ${lease.building_name_ar} - Unit ${lease.unit_number}`,
      notesAr: `وديعة ضمان لـ ${lease.building_name_ar} - الوحدة ${lease.unit_number}`
    });
  }

  private async generateLateFeePayments(lease: any): Promise<void> {
    // Generate late fees for some rent payments
    const lateFeeCount = Math.floor(Math.random() * 3); // 0-2 late fees per lease
    
    for (let i = 0; i < lateFeeCount; i++) {
      const lateFeeAmount = Math.floor(lease.rent_amount * 0.05); // 5% of rent as late fee
      const dueDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
      const paidDate = this.generatePaidDate(dueDate, 0.7); // 70% paid
      
      this.paymentRecords.push({
        leaseId: lease.lease_id,
        unitId: lease.unit_id,
        renterId: lease.renter_id,
        renterName: lease.renter_name,
        unitNumber: lease.unit_number,
        buildingName: lease.building_name_ar,
        rentAmount: lease.rent_amount,
        rentType: lease.rent_type,
        paymentAmount: lateFeeAmount,
        paymentType: 'late_fee',
        paymentMethod: this.getRandomPaymentMethod(),
        paymentStatus: paidDate ? 'paid' : 'overdue',
        dueDate,
        paidDate,
        notes: `Late payment fee for ${lease.building_name_ar} - Unit ${lease.unit_number}`,
        notesAr: `رسوم تأخير دفع لـ ${lease.building_name_ar} - الوحدة ${lease.unit_number}`
      });
    }
  }

  private async generateMaintenancePayments(lease: any): Promise<void> {
    // Generate maintenance fees (monthly)
    const maintenanceCount = Math.floor(Math.random() * 6) + 3; // 3-8 maintenance payments
    
    for (let i = 0; i < maintenanceCount; i++) {
      const maintenanceAmount = Math.floor(Math.random() * 100000) + 50000; // 50K-150K IQD
      const dueDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
      const paidDate = this.generatePaidDate(dueDate, 0.8); // 80% paid
      
      this.paymentRecords.push({
        leaseId: lease.lease_id,
        unitId: lease.unit_id,
        renterId: lease.renter_id,
        renterName: lease.renter_name,
        unitNumber: lease.unit_number,
        buildingName: lease.building_name_ar,
        rentAmount: lease.rent_amount,
        rentType: lease.rent_type,
        paymentAmount: maintenanceAmount,
        paymentType: 'maintenance',
        paymentMethod: this.getRandomPaymentMethod(),
        paymentStatus: paidDate ? 'paid' : 'pending',
        dueDate,
        paidDate,
        notes: `Building maintenance fee for ${lease.building_name_ar} - Unit ${lease.unit_number}`,
        notesAr: `رسوم صيانة المبنى لـ ${lease.building_name_ar} - الوحدة ${lease.unit_number}`
      });
    }
  }

  private async generateUtilityPayments(lease: any): Promise<void> {
    // Generate utility payments (monthly)
    const utilityCount = Math.floor(Math.random() * 8) + 4; // 4-11 utility payments
    
    for (let i = 0; i < utilityCount; i++) {
      const utilityAmount = Math.floor(Math.random() * 200000) + 30000; // 30K-230K IQD
      const dueDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
      const paidDate = this.generatePaidDate(dueDate, 0.75); // 75% paid
      
      this.paymentRecords.push({
        leaseId: lease.lease_id,
        unitId: lease.unit_id,
        renterId: lease.renter_id,
        renterName: lease.renter_name,
        unitNumber: lease.unit_number,
        buildingName: lease.building_name_ar,
        rentAmount: lease.rent_amount,
        rentType: lease.rent_type,
        paymentAmount: utilityAmount,
        paymentType: 'utility',
        paymentMethod: this.getRandomPaymentMethod(),
        paymentStatus: paidDate ? 'paid' : 'pending',
        dueDate,
        paidDate,
        notes: `Utility bill payment for ${lease.building_name_ar} - Unit ${lease.unit_number}`,
        notesAr: `دفعة فواتير المرافق لـ ${lease.building_name_ar} - الوحدة ${lease.unit_number}`
      });
    }
  }

  private async generatePenaltyPayments(lease: any): Promise<void> {
    // Generate penalty payments (occasional)
    const penaltyCount = Math.floor(Math.random() * 2); // 0-1 penalties per lease
    
    for (let i = 0; i < penaltyCount; i++) {
      const penaltyAmount = Math.floor(Math.random() * 500000) + 100000; // 100K-600K IQD
      const dueDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
      const paidDate = this.generatePaidDate(dueDate, 0.6); // 60% paid
      
      this.paymentRecords.push({
        leaseId: lease.lease_id,
        unitId: lease.unit_id,
        renterId: lease.renter_id,
        renterName: lease.renter_name,
        unitNumber: lease.unit_number,
        buildingName: lease.building_name_ar,
        rentAmount: lease.rent_amount,
        rentType: lease.rent_type,
        paymentAmount: penaltyAmount,
        paymentType: 'penalty',
        paymentMethod: this.getRandomPaymentMethod(),
        paymentStatus: paidDate ? 'paid' : 'overdue',
        dueDate,
        paidDate,
        notes: `Contract violation penalty for ${lease.building_name_ar} - Unit ${lease.unit_number}`,
        notesAr: `غرامة مخالفة العقد لـ ${lease.building_name_ar} - الوحدة ${lease.unit_number}`
      });
    }
  }

  private generatePaidDate(dueDate: Date, paymentProbability: number): Date | null {
    if (Math.random() > paymentProbability) {
      return null; // Payment not made
    }
    
    // Generate paid date (usually within 30 days of due date)
    const daysOffset = Math.floor(Math.random() * 30) - 5; // -5 to +25 days
    const paidDate = new Date(dueDate);
    paidDate.setDate(paidDate.getDate() + daysOffset);
    
    return paidDate;
  }

  private isOverdue(dueDate: Date): boolean {
    const today = new Date();
    return dueDate < today;
  }

  private getRandomPaymentMethod(): 'cash' | 'bank_transfer' | 'check' {
    const methods = this.paymentMethods;
    return methods[Math.floor(Math.random() * methods.length)].method as 'cash' | 'bank_transfer' | 'check';
  }

  private async createPaymentsInDatabase(): Promise<void> {
    console.log('\n💰 Creating payments in database...');
    
    for (const payment of this.paymentRecords) {
      console.log(`\n💳 Creating payment for ${payment.renterName} - ${payment.paymentType} - ${payment.paymentAmount.toLocaleString()} IQD`);
      
      try {
        // Create payment directly in database since PaymentService doesn't have createPayment method
        const paymentQuery = `
          INSERT INTO payments (
            lease_id, amount, payment_type, payment_type_ar, payment_method, payment_method_ar,
            status, status_ar, due_date, payment_date, period_start, period_end, notes, notes_ar,
            paid_amount, created_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW()
          ) RETURNING *
        `;
        
        const paymentMethodAr = this.paymentMethods.find(m => m.method === payment.paymentMethod)?.ar || '';
        const paymentStatusAr = this.paymentStatuses.find(s => s.status === payment.paymentStatus)?.ar || '';
        const paymentTypeAr = this.paymentTypes.find(t => t.type === payment.paymentType)?.ar || '';
        
        // Calculate period dates (for rent payments, use monthly periods)
        const periodStart = payment.paymentType === 'rent' ? payment.dueDate : payment.dueDate;
        const periodEnd = payment.paymentType === 'rent' ? 
          new Date(payment.dueDate.getFullYear(), payment.dueDate.getMonth() + 1, payment.dueDate.getDate()) : 
          payment.dueDate;
        
        // Set paid_amount based on payment status to satisfy database constraints
        const paidAmount = payment.paymentStatus === 'paid' ? payment.paymentAmount : 0;
        
        const result = await DatabaseService.query(paymentQuery, [
          payment.leaseId,
          payment.paymentAmount,
          payment.paymentType,
          paymentTypeAr,
          payment.paymentMethod,
          paymentMethodAr,
          payment.paymentStatus,
          paymentStatusAr,
          payment.dueDate.toISOString().split('T')[0], // DATE format
          payment.paidDate?.toISOString().split('T')[0] || payment.dueDate.toISOString().split('T')[0], // payment_date
          periodStart.toISOString().split('T')[0], // period_start
          periodEnd.toISOString().split('T')[0], // period_end
          payment.notes,
          payment.notesAr,
          paidAmount
        ]);

        const paymentData = result.rows[0];
        this.createdPayments.push(paymentData);
        console.log(`   ✅ Payment created with ID: ${paymentData.id}`);
        console.log(`   📅 Due: ${payment.dueDate.toLocaleDateString('en-GB')}`);
        console.log(`   💰 Amount: ${payment.paymentAmount.toLocaleString()} IQD`);
        console.log(`   📊 Status: ${payment.paymentStatus}`);
        
        // Generate receipt for paid payments
        if (payment.paymentStatus === 'paid') {
          await this.generateReceipt(paymentData, payment);
        }
        
      } catch (error) {
        console.error(`   ❌ Error creating payment for ${payment.renterName}:`, error);
      }
    }
  }

  private generateReferenceNumber(paymentType: string): string {
    const prefix = paymentType.toUpperCase().substring(0, 3);
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${timestamp}-${random}`;
  }

  private getRandomBank(): string {
    return this.iraqiBanks[Math.floor(Math.random() * this.iraqiBanks.length)];
  }

  private async generateReceipt(paymentData: any, payment: PaymentRecord): Promise<void> {
    try {
      // Generate receipt number
      const receiptNumber = this.generateReceiptNumber();
      
      // Iraqi collector names
      const collectorNames = [
        { en: 'Ahmed Al-Baghdadi', ar: 'أحمد البغدادي' },
        { en: 'Fatima Al-Rashid', ar: 'فاطمة الرشيد' },
        { en: 'Omar Al-Karkh', ar: 'عمر الكرخ' },
        { en: 'Layla Al-Mansour', ar: 'ليلى المنصور' },
        { en: 'Hassan Al-Rusafa', ar: 'حسن الرصافة' }
      ];
      
      const collector = collectorNames[Math.floor(Math.random() * collectorNames.length)];
      
      // Create receipt data
      const receiptData = {
        payment_type: payment.paymentType,
        payment_type_ar: this.paymentTypes.find(t => t.type === payment.paymentType)?.ar || '',
        renter_name: payment.renterName,
        unit_number: payment.unitNumber,
        building_name: payment.buildingName,
        amount: payment.paymentAmount,
        currency: 'IQD',
        payment_method: payment.paymentMethod,
        payment_method_ar: this.paymentMethods.find(m => m.method === payment.paymentMethod)?.ar || '',
        paid_date: payment.paidDate?.toISOString() || payment.dueDate.toISOString(),
        due_date: payment.dueDate.toISOString()
      };
      
      // Insert receipt into database
      const receiptQuery = `
        INSERT INTO receipts (
          payment_id, receipt_number, receipt_type, amount, 
          collector_name, collector_name_ar, issued_date, 
          printed_copies, receipt_data, created_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, NOW()
        ) RETURNING *
      `;
      
      const result = await DatabaseService.query(receiptQuery, [
        paymentData.id,
        receiptNumber,
        'payment',
        payment.paymentAmount,
        collector.en,
        collector.ar,
        payment.paidDate?.toISOString() || payment.dueDate.toISOString(),
        3, // 3 printed copies
        JSON.stringify(receiptData)
      ]);
      
      console.log(`   🧾 Receipt generated: ${receiptNumber}`);
      
    } catch (error) {
      console.error(`   ❌ Error generating receipt:`, error);
    }
  }

  private generateReceiptNumber(): string {
    const prefix = 'RCP';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${timestamp}-${random}`;
  }

  async generatePaymentReport(): Promise<void> {
    console.log('\n📊 Payment Generation Report:');
    console.log('=' .repeat(60));
    
    // Group by payment type
    const paymentTypeGroups = this.paymentRecords.reduce((groups, payment) => {
      if (!groups[payment.paymentType]) {
        groups[payment.paymentType] = [];
      }
      groups[payment.paymentType].push(payment);
      return groups;
    }, {} as Record<string, PaymentRecord[]>);

    // Report by payment type
    for (const [paymentType, payments] of Object.entries(paymentTypeGroups)) {
      const typeInfo = this.paymentTypes.find(t => t.type === paymentType);
      console.log(`\n💰 ${typeInfo?.ar || paymentType} (${typeInfo?.description || paymentType}):`);
      console.log(`   📊 Total Payments: ${payments.length}`);
      
      const totalAmount = payments.reduce((sum, p) => sum + p.paymentAmount, 0);
      console.log(`   💰 Total Amount: ${totalAmount.toLocaleString()} IQD`);
      
      const paidCount = payments.filter(p => p.paymentStatus === 'paid').length;
      const paidAmount = payments.filter(p => p.paymentStatus === 'paid').reduce((sum, p) => sum + p.paymentAmount, 0);
      
      console.log(`   ✅ Paid: ${paidCount} payments (${paidAmount.toLocaleString()} IQD)`);
      console.log(`   ⏳ Pending: ${payments.filter(p => p.paymentStatus === 'pending').length} payments`);
      console.log(`   ❌ Overdue: ${payments.filter(p => p.paymentStatus === 'overdue').length} payments`);
    }

    // Summary statistics
    const totalPayments = this.paymentRecords.length;
    const totalAmount = this.paymentRecords.reduce((sum, p) => sum + p.paymentAmount, 0);
    const paidPayments = this.paymentRecords.filter(p => p.paymentStatus === 'paid').length;
    const paidAmount = this.paymentRecords.filter(p => p.paymentStatus === 'paid').reduce((sum, p) => sum + p.paymentAmount, 0);
    const pendingPayments = this.paymentRecords.filter(p => p.paymentStatus === 'pending').length;
    const overduePayments = this.paymentRecords.filter(p => p.paymentStatus === 'overdue').length;

    console.log('\n📈 Summary Statistics:');
    console.log(`   💰 Total Payments: ${totalPayments}`);
    console.log(`   💵 Total Amount: ${totalAmount.toLocaleString()} IQD`);
    console.log(`   ✅ Paid Payments: ${paidPayments} (${paidAmount.toLocaleString()} IQD)`);
    console.log(`   ⏳ Pending Payments: ${pendingPayments}`);
    console.log(`   ❌ Overdue Payments: ${overduePayments}`);
    console.log(`   📊 Payment Success Rate: ${((paidPayments / totalPayments) * 100).toFixed(1)}%`);
  }

  async cleanup(): Promise<void> {
    console.log('\n🧹 Cleaning up generated payments...');
    
    try {
      // Delete all created payments directly from database
      for (const payment of this.createdPayments) {
        await DatabaseService.query('DELETE FROM payments WHERE id = $1', [payment.id]);
        console.log(`   🗑️ Deleted payment: ${payment.id}`);
      }
      
      console.log('✅ Cleanup completed');
    } catch (error) {
      console.error('❌ Error during cleanup:', error);
    }
  }
}

async function generateIraqiPayments() {
  const generator = new IraqiPaymentGenerator();
  
  try {
    await generator.generatePayments();
    await generator.generatePaymentReport();
  } catch (error) {
    console.error('❌ Iraqi payment generation failed:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  generateIraqiPayments().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

export { IraqiPaymentGenerator };
