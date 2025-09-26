import { DatabaseService } from '../services/database.service';
import { BuildingService } from '../services/building.service';
import dotenv from 'dotenv';

dotenv.config();

async function debugUnitCreation() {
  console.log('🔍 Debugging Unit Creation Issue...\n');
  
  try {
    // Step 1: Get existing buildings and floors
    console.log('📋 Step 1: Getting existing data...');
    const buildings = await BuildingService.getAllBuildings();
    console.log(`Found ${buildings.length} buildings`);
    
    if (buildings.length === 0) {
      console.log('❌ No buildings found. Create a building first.');
      return;
    }
    
    const building = buildings[0];
    console.log(`Using building: ${building.name_ar} (${building.id})`);
    
    const floors = await BuildingService.getFloorsByBuildingId(building.id);
    console.log(`Found ${floors.length} floors in building`);
    
    if (floors.length === 0) {
      console.log('❌ No floors found. Create a floor first.');
      return;
    }
    
    const floor = floors[0];
    console.log(`Using floor: ${floor.name_ar || `Floor ${floor.floor_number}`} (${floor.id})`);
    
    // Step 2: Try to create a unit with the exact same data as frontend
    console.log('\n🏠 Step 2: Creating unit...');
    const unitData = {
      floor_id: floor.id,
      building_id: building.id,
      unit_number: 'DEBUG-001',
      unit_type: 'apartment' as const,
      unit_type_ar: 'شقة',
      area_sqm: 100,
      bedrooms: 2,
      bathrooms: 1,
      description: 'Debug test unit',
      description_ar: 'وحدة اختبار',
      position_x: 100,
      position_y: 100,
      width: 100,
      height: 80,
    };
    
    console.log('📤 Unit data being sent:');
    console.log(JSON.stringify(unitData, null, 2));
    
    // Step 3: Try to create the unit
    console.log('\n⚡ Step 3: Executing unit creation...');
    const createdUnit = await BuildingService.createUnit(unitData);
    
    console.log('✅ SUCCESS! Unit created:');
    console.log(`   ID: ${createdUnit.id}`);
    console.log(`   Number: ${createdUnit.unit_number}`);
    console.log(`   Type: ${createdUnit.unit_type_ar}`);
    
    // Step 4: Verify the unit was created
    console.log('\n🔍 Step 4: Verifying unit creation...');
    const unitsInFloor = await BuildingService.getUnitsByFloorId(floor.id);
    const foundUnit = unitsInFloor.find(u => u.id === createdUnit.id);
    
    if (foundUnit) {
      console.log('✅ Unit verified in database');
    } else {
      console.log('❌ Unit not found in database after creation');
    }
    
    // Step 5: Clean up
    console.log('\n🧹 Step 5: Cleaning up...');
    await BuildingService.deleteUnit(createdUnit.id);
    console.log('✅ Test unit deleted');
    
    console.log('\n🎉 Unit creation works perfectly!');
    console.log('🔍 The issue might be:');
    console.log('   1. Frontend form validation');
    console.log('   2. API request formatting');
    console.log('   3. Missing required fields');
    console.log('   4. Network/CORS issues');
    
  } catch (error: any) {
    console.error('\n❌ FOUND THE ISSUE!');
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Error detail:', error.detail);
    console.error('Full error:', error);
    
    // Common issues and solutions
    console.log('\n🔧 Possible solutions:');
    if (error.code === '23503') {
      console.log('   • Foreign key constraint violation');
      console.log('   • Check that floor_id and building_id exist');
    } else if (error.code === '23505') {
      console.log('   • Unique constraint violation');
      console.log('   • Unit number might already exist on this floor');
    } else if (error.code === '23502') {
      console.log('   • NOT NULL constraint violation');
      console.log('   • Required field is missing');
    } else {
      console.log('   • Check database connection');
      console.log('   • Check table schema');
      console.log('   • Check data types');
    }
  }
}

// Run the debug script
if (require.main === module) {
  debugUnitCreation().then(() => {
    process.exit(0);
  }).catch(error => {
    console.error('Debug script failed:', error);
    process.exit(1);
  });
}

export { debugUnitCreation };
