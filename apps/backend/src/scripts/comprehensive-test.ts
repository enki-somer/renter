import { DatabaseService } from '../services/database.service';
import { BuildingService } from '../services/building.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface TestResult {
  test: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  message: string;
  data?: any;
}

class ComprehensiveTest {
  private results: TestResult[] = [];
  private testBuilding: any = null;
  private testFloor: any = null;
  private testUnit: any = null;

  private log(test: string, status: 'PASS' | 'FAIL' | 'SKIP', message: string, data?: any) {
    const result: TestResult = { test, status, message, data };
    this.results.push(result);
    
    const emoji = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
    console.log(`${emoji} ${test}: ${message}`);
    if (data && status === 'FAIL') {
      console.log('   Error details:', data);
    }
  }

  async runAllTests() {
    console.log('🚀 Starting Comprehensive API Test Suite');
    console.log('==========================================\n');

    // Test 1: Database Connection
    await this.testDatabaseConnection();
    
    // Test 2: Database Schema
    await this.testDatabaseSchema();
    
    // Test 3: Building CRUD
    await this.testBuildingCRUD();
    
    // Test 4: Floor CRUD
    await this.testFloorCRUD();
    
    // Test 5: Unit CRUD (This will help identify your issue)
    await this.testUnitCRUD();
    
    // Test 6: Complex Queries
    await this.testComplexQueries();
    
    // Test 7: Data Validation
    await this.testDataValidation();
    
    // Test 8: Performance
    await this.testPerformance();

    // Summary
    this.printSummary();
  }

  async testDatabaseConnection() {
    console.log('\n📡 Testing Database Connection...');
    
    try {
      const isConnected = await DatabaseService.checkConnection();
      if (isConnected) {
        this.log('Database Connection', 'PASS', 'Successfully connected to database');
      } else {
        this.log('Database Connection', 'FAIL', 'Failed to connect to database');
        return;
      }
    } catch (error) {
      this.log('Database Connection', 'FAIL', 'Database connection error', error);
      return;
    }
  }

  async testDatabaseSchema() {
    console.log('\n🗄️ Testing Database Schema...');
    
    try {
      const result = await DatabaseService.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('buildings', 'floors', 'units', 'renters', 'leases', 'payments', 'receipts')
      `);
      
      const tables = result.rows.map(row => row.table_name);
      const expectedTables = ['buildings', 'floors', 'units', 'renters', 'leases', 'payments', 'receipts'];
      
      if (tables.length === expectedTables.length) {
        this.log('Database Schema', 'PASS', `All ${tables.length} tables exist: ${tables.join(', ')}`);
      } else {
        const missing = expectedTables.filter(table => !tables.includes(table));
        this.log('Database Schema', 'FAIL', `Missing tables: ${missing.join(', ')}`, { found: tables, missing });
      }
      
      // Test table structure for buildings
      const buildingColumns = await DatabaseService.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'buildings'
        ORDER BY ordinal_position
      `);
      
      this.log('Building Table Structure', 'PASS', `${buildingColumns.rows.length} columns found`, 
        buildingColumns.rows.map(r => `${r.column_name}(${r.data_type})`));
        
    } catch (error) {
      this.log('Database Schema', 'FAIL', 'Schema validation failed', error);
    }
  }

  async testBuildingCRUD() {
    console.log('\n🏢 Testing Building CRUD Operations...');
    
    try {
      // CREATE
      const buildingData = {
        name: 'Test Building',
        name_ar: 'مبنى تجريبي',
        address: '123 Test Street',
        address_ar: 'شارع الاختبار ١٢٣',
        total_floors: 3,
        description: 'Test building for API testing',
        description_ar: 'مبنى تجريبي لاختبار الواجهة البرمجية'
      };
      
      this.testBuilding = await BuildingService.createBuilding(buildingData);
      this.log('Building CREATE', 'PASS', `Created building with ID: ${this.testBuilding.id}`);
      
      // READ
      const retrievedBuilding = await BuildingService.getBuildingById(this.testBuilding.id);
      if (retrievedBuilding && retrievedBuilding.name === buildingData.name) {
        this.log('Building READ', 'PASS', 'Successfully retrieved building');
      } else {
        this.log('Building READ', 'FAIL', 'Retrieved building data mismatch');
      }
      
      // UPDATE
      const updateData = { description: 'Updated test building' };
      const updatedBuilding = await BuildingService.updateBuilding(this.testBuilding.id, updateData);
      if (updatedBuilding && updatedBuilding.description === updateData.description) {
        this.log('Building UPDATE', 'PASS', 'Successfully updated building');
      } else {
        this.log('Building UPDATE', 'FAIL', 'Building update failed');
      }
      
      // LIST
      const allBuildings = await BuildingService.getAllBuildings();
      const foundBuilding = allBuildings.find(b => b.id === this.testBuilding.id);
      if (foundBuilding) {
        this.log('Building LIST', 'PASS', `Found test building in list of ${allBuildings.length} buildings`);
      } else {
        this.log('Building LIST', 'FAIL', 'Test building not found in list');
      }
      
    } catch (error) {
      this.log('Building CRUD', 'FAIL', 'Building operations failed', error);
    }
  }

  async testFloorCRUD() {
    console.log('\n🏗️ Testing Floor CRUD Operations...');
    
    if (!this.testBuilding) {
      this.log('Floor CRUD', 'SKIP', 'No test building available');
      return;
    }
    
    try {
      // CREATE
      const floorData = {
        building_id: this.testBuilding.id,
        floor_number: 1,
        name: 'Ground Floor',
        name_ar: 'الطابق الأرضي',
        total_units: 4
      };
      
      this.testFloor = await BuildingService.createFloor(floorData);
      this.log('Floor CREATE', 'PASS', `Created floor with ID: ${this.testFloor.id}`);
      
      // READ
      const floors = await BuildingService.getFloorsByBuildingId(this.testBuilding.id);
      const foundFloor = floors.find(f => f.id === this.testFloor.id);
      if (foundFloor) {
        this.log('Floor READ', 'PASS', 'Successfully retrieved floor');
      } else {
        this.log('Floor READ', 'FAIL', 'Floor not found in building');
      }
      
      // UPDATE
      const updateData = { name: 'Updated Ground Floor' };
      const updatedFloor = await BuildingService.updateFloor(this.testFloor.id, updateData);
      if (updatedFloor && updatedFloor.name === updateData.name) {
        this.log('Floor UPDATE', 'PASS', 'Successfully updated floor');
      } else {
        this.log('Floor UPDATE', 'FAIL', 'Floor update failed');
      }
      
    } catch (error) {
      this.log('Floor CRUD', 'FAIL', 'Floor operations failed', error);
    }
  }

  async testUnitCRUD() {
    console.log('\n🏠 Testing Unit CRUD Operations (Debugging Issue)...');
    
    if (!this.testFloor || !this.testBuilding) {
      this.log('Unit CRUD', 'SKIP', 'No test floor/building available');
      return;
    }
    
    try {
      // CREATE - This is where your issue likely is
      const unitData = {
        floor_id: this.testFloor.id,
        building_id: this.testBuilding.id,
        unit_number: '101',
        unit_type: 'apartment' as const,
        unit_type_ar: 'شقة',
        area_sqm: 100,
        bedrooms: 2,
        bathrooms: 1,
        description: 'Test apartment',
        description_ar: 'شقة تجريبية',
        position_x: 50,
        position_y: 50,
        width: 100,
        height: 80
      };
      
      console.log('   🔍 Unit data being sent:', JSON.stringify(unitData, null, 2));
      
      this.testUnit = await BuildingService.createUnit(unitData);
      this.log('Unit CREATE', 'PASS', `Created unit with ID: ${this.testUnit.id}`, this.testUnit);
      
      // READ
      const units = await BuildingService.getUnitsByFloorId(this.testFloor.id);
      const foundUnit = units.find(u => u.id === this.testUnit.id);
      if (foundUnit) {
        this.log('Unit READ', 'PASS', 'Successfully retrieved unit');
      } else {
        this.log('Unit READ', 'FAIL', 'Unit not found in floor');
      }
      
      // UPDATE
      const updateData = { area_sqm: 120, position_x: 75 };
      const updatedUnit = await BuildingService.updateUnit(this.testUnit.id, updateData);
      if (updatedUnit && updatedUnit.area_sqm === updateData.area_sqm) {
        this.log('Unit UPDATE', 'PASS', 'Successfully updated unit');
      } else {
        this.log('Unit UPDATE', 'FAIL', 'Unit update failed');
      }
      
    } catch (error) {
      this.log('Unit CRUD', 'FAIL', 'Unit operations failed - THIS IS YOUR ISSUE!', {
        error: (error as any).message,
        stack: (error as any).stack,
        unitData: {
          floor_id: this.testFloor.id,
          building_id: this.testBuilding.id,
          unit_number: '101',
          unit_type: 'apartment'
        }
      });
    }
  }

  async testComplexQueries() {
    console.log('\n🔍 Testing Complex Queries...');
    
    if (!this.testBuilding) {
      this.log('Complex Queries', 'SKIP', 'No test building available');
      return;
    }
    
    try {
      // Test building with floors and units
      const buildingWithDetails = await BuildingService.getBuildingWithFloors(this.testBuilding.id);
      if (buildingWithDetails && buildingWithDetails.floors) {
        this.log('Building with Details', 'PASS', 
          `Retrieved building with ${buildingWithDetails.floors.length} floors`);
      } else {
        this.log('Building with Details', 'FAIL', 'Failed to retrieve building details');
      }
      
      // Test database stats
      const stats = await DatabaseService.getStats();
      if (stats && typeof stats.buildings === 'number') {
        this.log('Database Stats', 'PASS', 
          `Stats: ${stats.buildings} buildings, ${stats.floors} floors, ${stats.units} units`);
      } else {
        this.log('Database Stats', 'FAIL', 'Failed to retrieve database stats');
      }
      
    } catch (error) {
      this.log('Complex Queries', 'FAIL', 'Complex query operations failed', error);
    }
  }

  async testDataValidation() {
    console.log('\n✅ Testing Data Validation...');
    
    try {
      // Test invalid building creation
      try {
        await BuildingService.createBuilding({
          name: '', // Invalid: empty name
          name_ar: '',
          total_floors: 0 // Invalid: zero floors
        } as any);
        this.log('Data Validation', 'FAIL', 'Should have rejected invalid building data');
      } catch (error) {
        this.log('Data Validation', 'PASS', 'Correctly rejected invalid building data');
      }
      
    } catch (error) {
      this.log('Data Validation', 'FAIL', 'Validation test failed', error);
    }
  }

  async testPerformance() {
    console.log('\n⚡ Testing Performance...');
    
    try {
      const startTime = Date.now();
      await BuildingService.getAllBuildings();
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      if (duration < 1000) {
        this.log('Performance', 'PASS', `Building query completed in ${duration}ms`);
      } else {
        this.log('Performance', 'FAIL', `Slow query: ${duration}ms (should be < 1000ms)`);
      }
      
    } catch (error) {
      this.log('Performance', 'FAIL', 'Performance test failed', error);
    }
  }

  async cleanup() {
    console.log('\n🧹 Cleaning up test data...');
    
    try {
      if (this.testUnit) {
        await BuildingService.deleteUnit(this.testUnit.id);
        this.log('Cleanup', 'PASS', 'Deleted test unit');
      }
      
      if (this.testFloor) {
        await BuildingService.deleteFloor(this.testFloor.id);
        this.log('Cleanup', 'PASS', 'Deleted test floor');
      }
      
      if (this.testBuilding) {
        await BuildingService.deleteBuilding(this.testBuilding.id);
        this.log('Cleanup', 'PASS', 'Deleted test building');
      }
      
    } catch (error) {
      this.log('Cleanup', 'FAIL', 'Failed to cleanup test data', error);
    }
  }

  printSummary() {
    console.log('\n📊 TEST SUMMARY');
    console.log('================');
    
    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    const skipped = this.results.filter(r => r.status === 'SKIP').length;
    
    console.log(`✅ PASSED: ${passed}`);
    console.log(`❌ FAILED: ${failed}`);
    console.log(`⚠️  SKIPPED: ${skipped}`);
    console.log(`📊 TOTAL: ${this.results.length}`);
    
    if (failed > 0) {
      console.log('\n❌ FAILED TESTS:');
      this.results.filter(r => r.status === 'FAIL').forEach(result => {
        console.log(`   • ${result.test}: ${result.message}`);
      });
    }
    
    console.log('\n🎯 RECOMMENDATIONS:');
    if (failed === 0) {
      console.log('   ✅ All tests passed! Your API is production-ready.');
    } else {
      console.log('   🔧 Fix the failing tests before deploying to production.');
      console.log('   📋 Check the detailed error messages above.');
    }
  }
}

async function runComprehensiveTest() {
  const tester = new ComprehensiveTest();
  
  try {
    await tester.runAllTests();
  } finally {
    await tester.cleanup();
  }
  
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  runComprehensiveTest().catch(error => {
    console.error('❌ Test suite failed:', error);
    process.exit(1);
  });
}

export { ComprehensiveTest };
