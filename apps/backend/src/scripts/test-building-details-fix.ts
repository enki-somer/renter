import { DatabaseService } from '../services/database.service';
import { BuildingService } from '../services/building.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function testBuildingDetailsFix() {
  console.log('🧪 Testing building details fix...');
  
  try {
    // Check database connection
    const isConnected = await DatabaseService.checkConnection();
    if (!isConnected) {
      throw new Error('Database connection failed');
    }

    // Get a building ID from the mock data
    const buildingsResult = await DatabaseService.query(`
      SELECT id, name_ar 
      FROM buildings 
      WHERE name_ar = 'الحدائق الملكية'
      LIMIT 1
    `);

    if (buildingsResult.rows.length === 0) {
      console.log('❌ No buildings found. Run create-mock-data first.');
      return;
    }

    const buildingId = buildingsResult.rows[0].id;
    const buildingName = buildingsResult.rows[0].name_ar;
    
    console.log(`🏢 Testing building: ${buildingName} (${buildingId})`);

    // Test the getBuildingWithFloors method
    const buildingWithFloors = await BuildingService.getBuildingWithFloors(buildingId);
    
    if (buildingWithFloors) {
      console.log('✅ Building details retrieved successfully!');
      console.log(`   📊 Building: ${buildingWithFloors.name_ar}`);
      console.log(`   🏗️ Floors: ${buildingWithFloors.floors.length}`);
      
      let totalUnits = 0;
      buildingWithFloors.floors.forEach(floor => {
        totalUnits += floor.units.length;
      });
      console.log(`   🏠 Total Units: ${totalUnits}`);
      
      // Check if any units have leases with renters
      let unitsWithLeases = 0;
      buildingWithFloors.floors.forEach(floor => {
        floor.units.forEach(unit => {
          if (unit.lease && unit.lease.renter) {
            unitsWithLeases++;
            console.log(`   📋 Unit ${unit.unit_number} has lease with renter: ${unit.lease.renter.name}`);
          }
        });
      });
      
      console.log(`   📋 Units with active leases: ${unitsWithLeases}`);
      
    } else {
      console.log('❌ Failed to retrieve building details');
    }

    console.log('\n🎉 Test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    if (error instanceof Error && error.message.includes('name_ar')) {
      console.log('🔧 The name_ar column issue still exists. Check the query.');
    }
  }
}

// Run if called directly
if (require.main === module) {
  testBuildingDetailsFix().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

export { testBuildingDetailsFix };
