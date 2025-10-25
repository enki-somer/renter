import { DatabaseService } from '../services/database.service';
import { RenterService } from '../services/renter.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface LeaseAssignment {
  renterId: string;
  unitId: string;
  buildingId: string;
  floorId: string;
  unitNumber: string;
  buildingName: string;
  floorNumber: number;
  renterName: string;
  rentAmount: number;
  startDate: Date;
  endDate: Date;
  depositAmount: number;
  rentType: 'monthly' | 'annual';
}

class IraqiLeaseGenerator {
  private createdLeases: any[] = [];
  private leaseAssignments: LeaseAssignment[] = [];

  // Iraqi Dinar rent ranges based on unit type and location (Realistic Baghdad prices)
  private rentRanges = {
    apartment: {
      monthly: { min: 500000, max: 1000000 }, // 500K - 1M IQD per month
      annual: { min: 5000000, max: 10000000 } // 5M - 10M IQD per year
    },
    shop: {
      monthly: { min: 600000, max: 1200000 }, // 600K - 1.2M IQD per month
      annual: { min: 6000000, max: 12000000 } // 6M - 12M IQD per year
    },
    office: {
      monthly: { min: 700000, max: 1500000 }, // 700K - 1.5M IQD per month
      annual: { min: 7000000, max: 15000000 } // 7M - 15M IQD per year
    }
  };

  // Deposit multipliers (typically 2-3 months rent)
  private depositMultipliers = [2, 2.5, 3];

  // Lease duration options
  private leaseDurations = [
    { months: 6, type: 'monthly' as const },
    { months: 12, type: 'annual' as const },
    { months: 18, type: 'monthly' as const },
    { months: 24, type: 'annual' as const }
  ];

  // 2025 months for lease start dates
  private months2025 = [
    { month: 0, name: 'January', nameAr: 'يناير' },
    { month: 1, name: 'February', nameAr: 'فبراير' },
    { month: 2, name: 'March', nameAr: 'مارس' },
    { month: 3, name: 'April', nameAr: 'أبريل' },
    { month: 4, name: 'May', nameAr: 'مايو' },
    { month: 5, name: 'June', nameAr: 'يونيو' },
    { month: 6, name: 'July', nameAr: 'يوليو' },
    { month: 7, name: 'August', nameAr: 'أغسطس' },
    { month: 8, name: 'September', nameAr: 'سبتمبر' },
    { month: 9, name: 'October', nameAr: 'أكتوبر' },
    { month: 10, name: 'November', nameAr: 'نوفمبر' },
    { month: 11, name: 'December', nameAr: 'ديسمبر' }
  ];

  async generateLeases(): Promise<void> {
    console.log('🏠 Creating Iraqi lease assignments for 2025...');
    
    try {
      // Check database connection
      const isConnected = await DatabaseService.checkConnection();
      if (!isConnected) {
        throw new Error('Database connection failed');
      }

      console.log('✅ Database connection verified');

      // Get all renters
      const renters = await this.getAllRenters();
      console.log(`👥 Found ${renters.length} Iraqi renters`);

      // Get all available units
      const availableUnits = await this.getAvailableUnits();
      console.log(`🏠 Found ${availableUnits.length} available units`);

      if (renters.length === 0) {
        throw new Error('No renters found. Please run create-mock-renters first.');
      }

      if (availableUnits.length === 0) {
        throw new Error('No available units found. Please run create-mock-buildings first.');
      }

      // Generate lease assignments
      await this.generateLeaseAssignments(renters, availableUnits);
      
      // Create leases in database
      await this.createLeasesInDatabase();

      // Get final statistics
      const stats = await DatabaseService.getStats();
      console.log('\n📊 Final Database Statistics:');
      console.log(`   🏢 Buildings: ${stats.buildings}`);
      console.log(`   🏗️ Floors: ${stats.floors}`);
      console.log(`   🏠 Units: ${stats.units}`);
      console.log(`   👥 Renters: ${stats.renters}`);
      console.log(`   📋 Leases: ${stats.leases}`);
      console.log(`   💰 Payments: ${stats.payments}`);

      console.log('\n🎉 Iraqi lease generation completed successfully!');
      console.log('📝 Note: All leases are in Iraqi Dinar (IQD) and span different months in 2025');
      
    } catch (error) {
      console.error('❌ Error generating Iraqi leases:', error);
      throw error;
    }
  }

  private async getAllRenters(): Promise<any[]> {
    const query = `
      SELECT id, name, phone, email, address, notes
      FROM renters
      ORDER BY created_at DESC
    `;
    
    const result = await DatabaseService.query(query);
    return result.rows;
  }

  private async getAvailableUnits(): Promise<any[]> {
    const query = `
      SELECT 
        u.id as unit_id,
        u.unit_number,
        u.unit_display_name,
        u.unit_type,
        u.unit_type_ar,
        u.area_sqm,
        u.bedrooms,
        u.bathrooms,
        u.description,
        u.description_ar,
        f.id as floor_id,
        f.floor_number,
        f.name as floor_name,
        f.name_ar as floor_name_ar,
        b.id as building_id,
        b.name as building_name,
        b.name_ar as building_name_ar,
        b.address_ar as building_address_ar
      FROM units u
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      LEFT JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
      WHERE l.id IS NULL
      ORDER BY b.name_ar, f.floor_number, u.unit_number
    `;
    
    const result = await DatabaseService.query(query);
    return result.rows;
  }

  private async generateLeaseAssignments(renters: any[], availableUnits: any[]): Promise<void> {
    console.log('\n📋 Generating lease assignments...');
    
    const assignmentsCount = Math.min(renters.length, availableUnits.length);
    const shuffledUnits = this.shuffleArray([...availableUnits]);
    
    for (let i = 0; i < assignmentsCount; i++) {
      const renter = renters[i];
      const unit = shuffledUnits[i];
      
      // Generate lease details
      const leaseDetails = this.generateLeaseDetails(unit, renter);
      
      this.leaseAssignments.push({
        renterId: renter.id,
        unitId: unit.unit_id,
        buildingId: unit.building_id,
        floorId: unit.floor_id,
        unitNumber: unit.unit_number,
        buildingName: unit.building_name_ar,
        floorNumber: unit.floor_number,
        renterName: renter.name,
        rentAmount: leaseDetails.rentAmount,
        startDate: leaseDetails.startDate,
        endDate: leaseDetails.endDate,
        depositAmount: leaseDetails.depositAmount,
        rentType: leaseDetails.rentType
      });
    }

    console.log(`   ✅ Generated ${this.leaseAssignments.length} lease assignments`);
  }

  private generateLeaseDetails(unit: any, renter: any): any {
    // Select random lease duration
    const duration = this.leaseDurations[Math.floor(Math.random() * this.leaseDurations.length)];
    
    // Select random start month in 2025
    const startMonth = this.months2025[Math.floor(Math.random() * this.months2025.length)];
    
    // Generate start date (random day in the month)
    const startDate = new Date(2025, startMonth.month, Math.floor(Math.random() * 28) + 1);
    
    // Calculate end date
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + duration.months);
    
    // Generate rent amount based on unit type
    const rentRange = this.rentRanges[unit.unit_type as keyof typeof this.rentRanges];
    const rentAmount = Math.floor(
      Math.random() * (rentRange[duration.type].max - rentRange[duration.type].min) + 
      rentRange[duration.type].min
    );
    
    // Generate deposit amount
    const depositMultiplier = this.depositMultipliers[Math.floor(Math.random() * this.depositMultipliers.length)];
    const depositAmount = Math.floor(rentAmount * depositMultiplier);
    
    return {
      rentAmount,
      startDate,
      endDate,
      depositAmount,
      rentType: duration.type
    };
  }

  private async createLeasesInDatabase(): Promise<void> {
    console.log('\n📝 Creating leases in database...');
    
    for (const assignment of this.leaseAssignments) {
      console.log(`\n📋 Creating lease for ${assignment.renterName} in ${assignment.buildingName} - Unit ${assignment.unitNumber}`);
      
      try {
        const lease = await RenterService.createLease({
          renter_id: assignment.renterId,
          unit_id: assignment.unitId,
          rent_amount: assignment.rentAmount,
          security_deposit: assignment.depositAmount,
          lease_start_date: assignment.startDate.toISOString(),
          lease_end_date: assignment.endDate.toISOString(),
          rent_type: assignment.rentType,
          rent_type_ar: assignment.rentType === 'monthly' ? 'شهري' : 'سنوي',
          payment_day: Math.floor(Math.random() * 28) + 1, // Random day 1-28
          status: 'active',
          status_ar: 'نشط',
          notes: `عقد إيجار بالدينار العراقي - ${assignment.buildingName} - الطابق ${assignment.floorNumber}`,
          notes_ar: `عقد إيجار بالدينار العراقي - ${assignment.buildingName} - الطابق ${assignment.floorNumber}`
        });

        this.createdLeases.push(lease);
        console.log(`   ✅ Lease created with ID: ${lease.id}`);
        console.log(`   💰 Rent: ${assignment.rentAmount.toLocaleString()} IQD (${assignment.rentType})`);
        console.log(`   🏦 Deposit: ${assignment.depositAmount.toLocaleString()} IQD`);
        console.log(`   📅 Period: ${assignment.startDate.toLocaleDateString('en-GB')} - ${assignment.endDate.toLocaleDateString('en-GB')}`);
        
      } catch (error) {
        console.error(`   ❌ Error creating lease for ${assignment.renterName}:`, error);
      }
    }
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  async cleanup(): Promise<void> {
    console.log('\n🧹 Cleaning up generated leases...');
    
    try {
      // Delete all created leases
      for (const lease of this.createdLeases) {
        await RenterService.deleteLease(lease.id);
        console.log(`   🗑️ Deleted lease: ${lease.id}`);
      }
      
      console.log('✅ Cleanup completed');
    } catch (error) {
      console.error('❌ Error during cleanup:', error);
    }
  }

  async generateLeaseReport(): Promise<void> {
    console.log('\n📊 Lease Generation Report:');
    console.log('=' .repeat(50));
    
    // Group by building
    const buildingGroups = this.leaseAssignments.reduce((groups, assignment) => {
      if (!groups[assignment.buildingName]) {
        groups[assignment.buildingName] = [];
      }
      groups[assignment.buildingName].push(assignment);
      return groups;
    }, {} as Record<string, LeaseAssignment[]>);

    // Report by building
    for (const [buildingName, assignments] of Object.entries(buildingGroups)) {
      console.log(`\n🏢 ${buildingName}:`);
      
      // Group by floor
      const floorGroups = assignments.reduce((groups, assignment) => {
        if (!groups[assignment.floorNumber]) {
          groups[assignment.floorNumber] = [];
        }
        groups[assignment.floorNumber].push(assignment);
        return groups;
      }, {} as Record<number, LeaseAssignment[]>);

      for (const [floorNumber, floorAssignments] of Object.entries(floorGroups)) {
        console.log(`   🏗️ Floor ${floorNumber}:`);
        
        for (const assignment of floorAssignments) {
          const monthlyRent = assignment.rentType === 'monthly' 
            ? assignment.rentAmount 
            : Math.floor(assignment.rentAmount / 12);
          
          console.log(`      🏠 Unit ${assignment.unitNumber}: ${assignment.renterName}`);
          console.log(`         💰 ${assignment.rentAmount.toLocaleString()} IQD (${assignment.rentType})`);
          console.log(`         📅 ${assignment.startDate.toLocaleDateString('en-GB')} - ${assignment.endDate.toLocaleDateString('en-GB')}`);
        }
      }
    }

    // Summary statistics
    const totalRent = this.leaseAssignments.reduce((sum, a) => sum + a.rentAmount, 0);
    const totalDeposit = this.leaseAssignments.reduce((sum, a) => sum + a.depositAmount, 0);
    const monthlyLeases = this.leaseAssignments.filter(a => a.rentType === 'monthly').length;
    const annualLeases = this.leaseAssignments.filter(a => a.rentType === 'annual').length;

    console.log('\n📈 Summary Statistics:');
    console.log(`   📋 Total Leases: ${this.leaseAssignments.length}`);
    console.log(`   📅 Monthly Leases: ${monthlyLeases}`);
    console.log(`   📅 Annual Leases: ${annualLeases}`);
    console.log(`   💰 Total Monthly Rent: ${totalRent.toLocaleString()} IQD`);
    console.log(`   🏦 Total Deposits: ${totalDeposit.toLocaleString()} IQD`);
    console.log(`   🏢 Buildings with Leases: ${Object.keys(buildingGroups).length}`);
  }
}

async function generateIraqiLeases() {
  const generator = new IraqiLeaseGenerator();
  
  try {
    await generator.generateLeases();
    await generator.generateLeaseReport();
  } catch (error) {
    console.error('❌ Iraqi lease generation failed:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  generateIraqiLeases().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

export { IraqiLeaseGenerator };
