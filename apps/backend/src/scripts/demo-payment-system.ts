import { DatabaseService } from '../services/database.service';
import { BuildingService } from '../services/building.service';
import { RenterService } from '../services/renter.service';
import { PaymentService } from '../services/payment.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function createDemoData() {
  console.log('\n🎯 === CREATING DEMO PAYMENT SYSTEM DATA ===\n');

  try {
    // 1. Create a premium building
    console.log('🏢 Creating premium building...');
    const building = await BuildingService.createBuilding({
      name: 'Crown Towers',
      name_ar: 'أبراج التاج',
      address: '123 Luxury Street, Downtown',
      address_ar: 'شارع الفخامة ١٢٣، وسط المدينة',
      total_floors: 3,
      description: 'Premium luxury apartments',
      description_ar: 'شقق فاخرة ممتازة'
    });
    console.log('✅ Building created:', building.name);

    // 2. Create floors
    console.log('\n🏗️ Creating floors...');
    const floors = [];
    for (let i = 1; i <= 3; i++) {
      const floor = await BuildingService.createFloor({
        building_id: building.id,
        floor_number: i,
        name: `Floor ${i}`,
        name_ar: `الطابق ${i}`,
        total_units: 4
      });
      floors.push(floor);
      console.log(`✅ Floor ${i} created`);
    }

    // 3. Create luxury units
    console.log('\n🏠 Creating luxury units...');
    const units = [];
    for (let floorIndex = 0; floorIndex < floors.length; floorIndex++) {
      const floor = floors[floorIndex];
      for (let unitNum = 1; unitNum <= 4; unitNum++) {
        const unit = await BuildingService.createUnit({
          floor_id: floor.id,
          building_id: building.id,
          unit_number: `${floor.floor_number}0${unitNum}`,
          unit_type: unitNum <= 2 ? 'apartment' : 'shop',
          unit_type_ar: unitNum <= 2 ? 'شقة' : 'محل',
          area_sqm: unitNum <= 2 ? 120 + (unitNum * 20) : 80,
          bedrooms: unitNum <= 2 ? 2 + unitNum : 0,
          bathrooms: unitNum <= 2 ? 2 : 1,
          description: `Premium ${unitNum <= 2 ? 'apartment' : 'commercial space'}`,
          description_ar: unitNum <= 2 ? 'شقة فاخرة' : 'مساحة تجارية'
        });
        units.push(unit);
        console.log(`✅ Unit ${unit.unit_number} created`);
      }
    }

    // 4. Create premium renters
    console.log('\n👥 Creating premium renters...');
    const renters = [];
    const renterData = [
      {
        name: 'Ahmed Al-Mansouri',
        name_ar: 'أحمد المنصوري',
        phone: '+966501234567',
        email: 'ahmed.mansouri@email.com',
        national_id: '1234567890',
        address: '456 Business District',
        address_ar: 'الحي التجاري ٤٥٦',
        notes: 'VIP Client - Always pays on time',
        notes_ar: 'عميل مميز - يدفع دائماً في الموعد'
      },
      {
        name: 'Fatima Al-Zahra',
        name_ar: 'فاطمة الزهراء',
        phone: '+966507654321',
        email: 'fatima.zahra@email.com',
        national_id: '0987654321',
        address: '789 Residential Area',
        address_ar: 'المنطقة السكنية ٧٨٩',
        notes: 'Family with children',
        notes_ar: 'عائلة مع أطفال'
      },
      {
        name: 'Mohammed Al-Rashid',
        name_ar: 'محمد الراشد',
        phone: '+966512345678',
        email: 'mohammed.rashid@email.com',
        national_id: '1122334455',
        address: '321 Commercial Street',
        address_ar: 'شارع التجاري ٣٢١',
        notes: 'Business owner',
        notes_ar: 'صاحب عمل'
      },
      {
        name: 'Sarah Al-Mahmoud',
        name_ar: 'سارة المحمود',
        phone: '+966598765432',
        email: 'sarah.mahmoud@email.com',
        national_id: '5566778899',
        address: '654 Modern District',
        address_ar: 'الحي العصري ٦٥٤',
        notes: 'Young professional',
        notes_ar: 'مهنية شابة'
      }
    ];

    for (const renterInfo of renterData) {
      const renter = await RenterService.createRenter(renterInfo);
      renters.push(renter);
      console.log(`✅ Renter created: ${renter.name}`);
    }

    // 5. Create active leases
    console.log('\n📋 Creating active leases...');
    const leases = [];
    for (let i = 0; i < Math.min(units.length, renters.length); i++) {
      const unit = units[i];
      const renter = renters[i];
      const rentAmount = unit.unit_type === 'apartment' ? 2500 + (i * 500) : 1800 + (i * 300);
      
      const lease = await RenterService.createLease({
        unit_id: unit.id,
        renter_id: renter.id,
        rent_amount: rentAmount,
        rent_type: 'monthly',
        rent_type_ar: 'شهري',
        security_deposit: rentAmount,
        lease_start_date: '2025-01-01',
        lease_end_date: '2025-12-31',
        payment_day: 1 + (i * 5), // Different payment days
        status: 'active',
        status_ar: 'نشط',
        notes: `Premium lease for ${unit.unit_type}`,
        notes_ar: `عقد مميز للوحدة ${unit.unit_type_ar}`
      });
      leases.push(lease);
      console.log(`✅ Lease created: ${renter.name} → Unit ${unit.unit_number} (${rentAmount} SAR/month)`);
    }

    // 6. Generate payments for current month
    console.log('\n💰 Generating payments for current month...');
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();
    
    const payments = await PaymentService.generateMonthlyPayments(currentMonth, currentYear);
    console.log(`✅ Generated ${payments.length} payments for ${currentMonth}/${currentYear}`);

    // 7. Simulate some payment collections
    console.log('\n💵 Simulating payment collections...');
    const allPayments = await PaymentService.getAllPayments();
    
    for (let i = 0; i < Math.min(allPayments.length, 3); i++) {
      const payment = allPayments[i];
      if (payment.balance > 0) {
        // Simulate different payment scenarios
        let amountToPay: number;
        let scenario: string;
        
        if (i === 0) {
          // Full payment
          amountToPay = payment.balance;
          scenario = 'Full payment';
        } else if (i === 1) {
          // Partial payment (50%)
          amountToPay = payment.balance * 0.5;
          scenario = 'Partial payment (50%)';
        } else {
          // Advance payment (120%)
          amountToPay = payment.amount * 1.2;
          scenario = 'Advance payment (120%)';
        }

        try {
          const result = await PaymentService.collectCashPayment(
            payment.id,
            amountToPay,
            'Demo Collector',
            `${scenario} - Demo transaction`
          );
          
          console.log(`✅ ${scenario}: ${amountToPay} SAR collected for payment ${payment.id}`);
          if (result.receipt) {
            console.log(`   📄 Receipt generated: ${result.receipt.receipt_number}`);
          }
        } catch (error) {
          console.log(`⚠️  Could not collect ${scenario}: ${error}`);
        }
      }
    }

    // 8. Generate statistics
    console.log('\n📊 Payment Statistics:');
    const stats = await PaymentService.getPaymentStats(currentMonth, currentYear);
    console.log(`   💰 Total Due: ${stats.totalDue} SAR`);
    console.log(`   ✅ Total Collected: ${stats.totalCollected} SAR`);
    console.log(`   ⚠️  Total Overdue: ${stats.totalOverdue} SAR`);
    console.log(`   ⏳ Total Pending: ${stats.totalPending} SAR`);
    console.log(`   📈 Collection Rate: ${stats.collectionRate.toFixed(1)}%`);

    console.log('\n🎉 === DEMO DATA CREATION COMPLETED ===');
    console.log('\n🚀 Payment System is now ready for production testing!');
    console.log('   • Visit http://localhost:3000/payments to see the premium UI');
    console.log('   • Test payment collection with real data');
    console.log('   • Generate receipts and track transactions');
    console.log('   • View comprehensive statistics');

  } catch (error) {
    console.error('❌ Demo data creation failed:', error);
  }
}

// Run if executed directly
if (require.main === module) {
  createDemoData()
    .then(() => {
      console.log('\n✅ Demo completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Demo failed:', error);
      process.exit(1);
    });
}

export default createDemoData;
