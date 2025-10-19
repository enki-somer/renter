import { DatabaseService } from '../services/database.service';

async function debugUnitLeases() {
  console.log('🔍 Debugging unit leases...');
  
  try {
    // Get all leases
    const allLeasesQuery = `
      SELECT l.*, 
             r.name as renter_name, r.name_ar as renter_name_ar, r.phone as renter_phone,
             u.unit_number, u.unit_display_name, u.unit_type, u.unit_type_ar,
             f.floor_number,
             b.name as building_name, b.name_ar as building_name_ar
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      ORDER BY l.created_at DESC
    `;
    
    const allLeases = await DatabaseService.query(allLeasesQuery);
    console.log(`📊 Total leases in database: ${allLeases.rows.length}`);
    
    allLeases.rows.forEach((lease: any) => {
      console.log(`📋 Lease ${lease.id}:`, {
        unit: `${lease.building_name} - Floor ${lease.floor_number} - Unit ${lease.unit_number}`,
        renter: lease.renter_name,
        status: lease.status,
        start_date: lease.lease_start_date,
        rent_amount: lease.rent_amount
      });
    });
    
    // Get all units
    const allUnitsQuery = `
      SELECT u.*, f.floor_number, b.name as building_name
      FROM units u
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      ORDER BY b.name, f.floor_number, u.unit_number
    `;
    
    const allUnits = await DatabaseService.query(allUnitsQuery);
    console.log(`🏠 Total units in database: ${allUnits.rows.length}`);
    
    allUnits.rows.forEach((unit: any) => {
      console.log(`🏠 Unit ${unit.unit_number}:`, {
        id: unit.id,
        building: unit.building_name,
        floor: unit.floor_number,
        type: unit.unit_type_ar
      });
    });
    
  } catch (error) {
    console.error('❌ Error debugging unit leases:', error);
  }
}

// Run the debug function
debugUnitLeases().then(() => {
  console.log('✅ Debug complete');
  process.exit(0);
}).catch(error => {
  console.error('❌ Debug failed:', error);
  process.exit(1);
});
