import { DatabaseService } from '../services/database.service';
import { BuildingService } from '../services/building.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface MockBuilding {
  name?: string;
  name_ar: string;
  address?: string;
  address_ar?: string;
  total_floors: number;
  description?: string;
  description_ar?: string;
  floors: MockFloor[];
}

interface MockFloor {
  floor_number: number;
  name?: string;
  name_ar?: string;
  total_units: number;
  units: MockUnit[];
}

interface MockUnit {
  unit_number: string;
  unit_display_name?: string;
  unit_type: 'apartment' | 'shop' | 'office';
  unit_type_ar: string;
  area_sqm?: number;
  bedrooms?: number;
  bathrooms?: number;
  description?: string;
  description_ar?: string;
  position_x?: number;
  position_y?: number;
  width?: number;
  height?: number;
}

class MockDataGenerator {
  private createdBuildings: any[] = [];

  // Iraqi building names in Baghdad
  private buildingNames = [
    { en: 'Tigris Tower', ar: 'برج دجلة' },
    { en: 'Baghdad Plaza', ar: 'بلازا بغداد' },
    { en: 'Al-Rashid Heights', ar: 'مرتفعات الرشيد' },
    { en: 'Al-Mansour Gardens', ar: 'حدائق المنصور' },
    { en: 'Al-Karkh Complex', ar: 'مجمع الكرخ' },
    { en: 'Al-Rusafa Center', ar: 'مركز الرصافة' },
    { en: 'Al-Jadriya Tower', ar: 'برج الجادرية' },
    { en: 'Al-Kadhimiya Plaza', ar: 'بلازا الكاظمية' },
    { en: 'Al-Adhamiya Apartments', ar: 'شقق الأعظمية' },
    { en: 'Al-Sadr City Complex', ar: 'مجمع مدينة الصدر' }
  ];

  private addresses = [
    { en: 'Al-Rashid Street, Baghdad', ar: 'شارع الرشيد، بغداد' },
    { en: 'Al-Mansour District, Baghdad', ar: 'حي المنصور، بغداد' },
    { en: 'Al-Karkh District, Baghdad', ar: 'حي الكرخ، بغداد' },
    { en: 'Al-Rusafa District, Baghdad', ar: 'حي الرصافة، بغداد' },
    { en: 'Al-Jadriya District, Baghdad', ar: 'حي الجادرية، بغداد' },
    { en: 'Al-Kadhimiya District, Baghdad', ar: 'حي الكاظمية، بغداد' },
    { en: 'Al-Adhamiya District, Baghdad', ar: 'حي الأعظمية، بغداد' },
    { en: 'Al-Sadr City, Baghdad', ar: 'مدينة الصدر، بغداد' },
    { en: 'Al-Dora District, Baghdad', ar: 'حي الدورة، بغداد' },
    { en: 'Al-Zaafaraniya District, Baghdad', ar: 'حي الزعفرانية، بغداد' }
  ];

  private descriptions = [
    { en: 'Modern residential complex near Tigris River', ar: 'مجمع سكني عصري قريب من نهر دجلة' },
    { en: 'Luxury commercial building in central Baghdad', ar: 'مبنى تجاري فاخر في وسط بغداد' },
    { en: 'Contemporary mixed-use development in Al-Mansour', ar: 'تطوير مختلط الاستخدام معاصر في المنصور' },
    { en: 'High-end residential tower with city views', ar: 'برج سكني راقي مع إطلالة على المدينة' },
    { en: 'Business center with modern facilities', ar: 'مركز أعمال مع مرافق عصرية' },
    { en: 'Family-friendly residential complex in Al-Karkh', ar: 'مجمع سكني مناسب للعائلات في الكرخ' },
    { en: 'Premium office building with parking', ar: 'مبنى مكاتب متميز مع مواقف سيارات' },
    { en: 'Contemporary shopping and residential complex', ar: 'مجمع تسوق وسكني معاصر' },
    { en: 'Luxury apartments with concierge service', ar: 'شقق فاخرة مع خدمة الاستقبال' },
    { en: 'Modern mixed-use tower with retail spaces', ar: 'برج مختلط الاستخدام مع مساحات تجارية' }
  ];

  private floorNames = [
    { en: 'Ground Floor', ar: 'الطابق الأرضي' },
    { en: 'First Floor', ar: 'الطابق الأول' },
    { en: 'Second Floor', ar: 'الطابق الثاني' },
    { en: 'Third Floor', ar: 'الطابق الثالث' },
    { en: 'Fourth Floor', ar: 'الطابق الرابع' },
    { en: 'Fifth Floor', ar: 'الطابق الخامس' },
    { en: 'Sixth Floor', ar: 'الطابق السادس' },
    { en: 'Seventh Floor', ar: 'الطابق السابع' },
    { en: 'Eighth Floor', ar: 'الطابق الثامن' },
    { en: 'Ninth Floor', ar: 'الطابق التاسع' },
    { en: 'Tenth Floor', ar: 'الطابق العاشر' }
  ];

  private unitTypes = [
    { type: 'apartment', ar: 'شقة' },
    { type: 'shop', ar: 'محل' },
    { type: 'office', ar: 'مكتب' }
  ];

  private unitDescriptions = [
    { en: 'Spacious apartment with modern amenities', ar: 'شقة واسعة مع وسائل راحة عصرية' },
    { en: 'Commercial space in prime location', ar: 'مساحة تجارية في موقع متميز' },
    { en: 'Professional office space', ar: 'مساحة مكتبية مهنية' },
    { en: 'Luxury apartment with city view', ar: 'شقة فاخرة مع إطلالة على المدينة' },
    { en: 'Retail shop with street frontage', ar: 'محل تجاري مع واجهة على الشارع' },
    { en: 'Modern office with meeting rooms', ar: 'مكتب عصري مع قاعات اجتماعات' }
  ];

  generateMockBuildings(): MockBuilding[] {
    const buildings: MockBuilding[] = [];

    for (let i = 0; i < 8; i++) {
      const nameIndex = i % this.buildingNames.length;
      const addressIndex = i % this.addresses.length;
      const descIndex = i % this.descriptions.length;
      
      const total_floors = Math.floor(Math.random() * 8) + 2; // 2-10 floors
      const floors: MockFloor[] = [];

      // Generate floors
      for (let floorNum = 0; floorNum < total_floors; floorNum++) {
        const floorNameIndex = floorNum % this.floorNames.length;
        const unitsPerFloor = Math.floor(Math.random() * 6) + 2; // 2-8 units per floor
        const units: MockUnit[] = [];

        // Generate units for this floor
        for (let unitNum = 1; unitNum <= unitsPerFloor; unitNum++) {
          const unitTypeIndex = Math.floor(Math.random() * this.unitTypes.length);
          const unitType = this.unitTypes[unitTypeIndex];
          const unitDescIndex = Math.floor(Math.random() * this.unitDescriptions.length);

          // Generate unit number based on floor and unit
          const unitNumber = `${floorNum + 1}${unitNum.toString().padStart(2, '0')}`;
          
          // Generate area based on unit type
          let area_sqm: number;
          let bedrooms: number | undefined;
          let bathrooms: number | undefined;

          if (unitType.type === 'apartment') {
            area_sqm = Math.floor(Math.random() * 100) + 80; // 80-180 sqm
            bedrooms = Math.floor(Math.random() * 3) + 1; // 1-4 bedrooms
            bathrooms = Math.floor(Math.random() * 2) + 1; // 1-3 bathrooms
          } else if (unitType.type === 'shop') {
            area_sqm = Math.floor(Math.random() * 80) + 40; // 40-120 sqm
          } else { // office
            area_sqm = Math.floor(Math.random() * 120) + 60; // 60-180 sqm
          }

          // Generate position for visual editor
          const position_x = (unitNum - 1) * 120 + 50;
          const position_y = 50;
          const width = 100;
          const height = 80;

          units.push({
            unit_number: unitNumber,
            unit_display_name: `${unitType.type === 'apartment' ? 'Apt' : unitType.type === 'shop' ? 'Shop' : 'Office'} ${unitNumber}`,
            unit_type: unitType.type as 'apartment' | 'shop' | 'office',
            unit_type_ar: unitType.ar,
            area_sqm,
            bedrooms,
            bathrooms,
            description: this.unitDescriptions[unitDescIndex].en,
            description_ar: this.unitDescriptions[unitDescIndex].ar,
            position_x,
            position_y,
            width,
            height
          });
        }

        floors.push({
          floor_number: floorNum,
          name: this.floorNames[floorNameIndex].en,
          name_ar: this.floorNames[floorNameIndex].ar,
          total_units: unitsPerFloor,
          units
        });
      }

      buildings.push({
        name: this.buildingNames[nameIndex].en,
        name_ar: this.buildingNames[nameIndex].ar,
        address: this.addresses[addressIndex].en,
        address_ar: this.addresses[addressIndex].ar,
        total_floors,
        description: this.descriptions[descIndex].en,
        description_ar: this.descriptions[descIndex].ar,
        floors
      });
    }

    return buildings;
  }

  async createMockData(): Promise<void> {
    console.log('🏗️ Creating mock Iraqi building data in Baghdad...');
    
    try {
      // Check database connection
      const isConnected = await DatabaseService.checkConnection();
      if (!isConnected) {
        throw new Error('Database connection failed');
      }

      // Generate mock data
      const mockBuildings = this.generateMockBuildings();
      console.log(`📊 Generated ${mockBuildings.length} mock Iraqi buildings in Baghdad`);

      // Create buildings, floors, and units
      for (const buildingData of mockBuildings) {
        console.log(`\n🏢 Creating building: ${buildingData.name_ar}`);
        
        // Create building
        const building = await BuildingService.createBuilding({
          name: buildingData.name,
          name_ar: buildingData.name_ar,
          address: buildingData.address,
          address_ar: buildingData.address_ar,
          total_floors: buildingData.total_floors,
          description: buildingData.description,
          description_ar: buildingData.description_ar
        });

        this.createdBuildings.push(building);
        console.log(`   ✅ Building created with ID: ${building.id}`);

        // Create floors and units
        for (const floorData of buildingData.floors) {
          console.log(`   🏗️ Creating floor ${floorData.floor_number}: ${floorData.name_ar}`);
          
          // Create floor
          const floor = await BuildingService.createFloor({
            building_id: building.id,
            floor_number: floorData.floor_number,
            name: floorData.name,
            name_ar: floorData.name_ar,
            total_units: floorData.total_units
          });

          console.log(`      ✅ Floor created with ID: ${floor.id}`);

          // Create units
          for (const unitData of floorData.units) {
            console.log(`      🏠 Creating unit ${unitData.unit_number}: ${unitData.unit_display_name}`);
            
            const unit = await BuildingService.createUnit({
              floor_id: floor.id,
              building_id: building.id,
              unit_number: unitData.unit_number,
              unit_display_name: unitData.unit_display_name,
              unit_type: unitData.unit_type,
              unit_type_ar: unitData.unit_type_ar,
              area_sqm: unitData.area_sqm,
              bedrooms: unitData.bedrooms,
              bathrooms: unitData.bathrooms,
              description: unitData.description,
              description_ar: unitData.description_ar,
              position_x: unitData.position_x,
              position_y: unitData.position_y,
              width: unitData.width,
              height: unitData.height
            });

            console.log(`         ✅ Unit created with ID: ${unit.id}`);
          }
        }
      }

      // Get final statistics
      const stats = await DatabaseService.getStats();
      console.log('\n📊 Final Database Statistics:');
      console.log(`   🏢 Buildings: ${stats.buildings}`);
      console.log(`   🏗️ Floors: ${stats.floors}`);
      console.log(`   🏠 Units: ${stats.units}`);
      console.log(`   👥 Renters: ${stats.renters}`);
      console.log(`   📋 Leases: ${stats.leases}`);
      console.log(`   💰 Payments: ${stats.payments}`);

      console.log('\n🎉 Mock Iraqi building data creation completed successfully!');
      console.log('📝 Note: All buildings are located in Baghdad, Iraq');
      
    } catch (error) {
      console.error('❌ Error creating mock Iraqi building data:', error);
      throw error;
    }
  }

  async cleanup(): Promise<void> {
    console.log('\n🧹 Cleaning up mock data...');
    
    try {
      // Delete all created buildings (this will cascade delete floors and units)
      for (const building of this.createdBuildings) {
        await BuildingService.deleteBuilding(building.id);
        console.log(`   🗑️ Deleted building: ${building.name_ar}`);
      }
      
      console.log('✅ Cleanup completed');
    } catch (error) {
      console.error('❌ Error during cleanup:', error);
    }
  }
}

async function createMockBuildings() {
  const generator = new MockDataGenerator();
  
  try {
    await generator.createMockData();
  } catch (error) {
    console.error('❌ Mock data creation failed:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  createMockBuildings().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

export { MockDataGenerator };
