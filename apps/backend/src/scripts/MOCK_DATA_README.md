# Mock Iraqi Buildings Data Generator

This script creates comprehensive mock data for Iraqi buildings in Baghdad, including buildings, floors, and units with realistic Arabic and English content.

## Features

- **8 Mock Iraqi Buildings**: Each with unique Arabic and English names, addresses, and descriptions
- **Variable Floors**: Each building has 2-10 floors (randomly generated)
- **Mixed Unit Types**: Apartments, shops, and offices with realistic specifications
- **Arabic Support**: All content includes both Arabic and English versions
- **Visual Editor Ready**: Units include positioning data for the visual editor
- **Realistic Iraqi Data**: All buildings located in Baghdad, Iraq

## Usage

### Run the Script
```bash
cd apps/backend
npm run create-mock-data
```

### What Gets Created

The script generates:

1. **Buildings** (8 total)
   - Arabic and English names
   - Realistic addresses in Saudi cities
   - Descriptions in both languages
   - Variable number of floors (2-10)

2. **Floors** (47 total)
   - Floor numbers starting from 0 (ground floor)
   - Arabic and English floor names
   - Variable units per floor (2-8 units)

3. **Units** (209 total)
   - Mixed unit types: apartments, shops, offices
   - Realistic area sizes based on unit type:
     - Apartments: 80-180 sqm
     - Shops: 40-120 sqm  
     - Offices: 60-180 sqm
   - Bedroom/bathroom counts for apartments
   - Position data for visual editor
   - Arabic and English descriptions

## Sample Data

### Building Examples
- **برج دجلة** (Tigris Tower)
- **بلازا بغداد** (Baghdad Plaza)
- **مرتفعات الرشيد** (Al-Rashid Heights)
- **حدائق المنصور** (Al-Mansour Gardens)
- **مجمع الكرخ** (Al-Karkh Complex)
- **مركز الرصافة** (Al-Rusafa Center)
- **برج الجادرية** (Al-Jadriya Tower)
- **بلازا الكاظمية** (Al-Kadhimiya Plaza)

### Unit Examples
- **Apt 101**: 2-bedroom apartment, 120 sqm
- **Shop 102**: Commercial space, 80 sqm
- **Office 201**: Professional office, 150 sqm

## Database Statistics

After running the script, you'll have:
- 🏢 **9 Buildings** (8 new + 1 existing)
- 🏗️ **47 Floors**
- 🏠 **209 Units**
- 👥 **0 Renters** (ready for lease creation)
- 📋 **0 Leases** (ready for rental agreements)
- 💰 **0 Payments** (ready for payment tracking)

## Cleanup

The script includes a cleanup method that can be used to remove all created mock data if needed. This is useful for testing and development.

## Integration

This mock data works seamlessly with:
- Building management system
- Floor configuration
- Unit creation and editing
- Visual building editor
- Lease management (when renters are added)
- Payment tracking system

## Notes

- All Arabic text uses proper RTL formatting
- Unit numbers follow logical patterns (101, 102, 201, etc.)
- Area measurements are in square meters
- Position data is optimized for the visual editor
- All data follows the database schema constraints
