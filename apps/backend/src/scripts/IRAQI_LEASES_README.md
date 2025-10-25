# Iraqi Lease Generator

This script creates comprehensive lease assignments for Iraqi renters across different buildings and floors in Baghdad, with realistic Iraqi Dinar (IQD) pricing and lease periods spanning different months throughout 2025.

## Features

- **Iraqi Dinar Pricing**: All rents and deposits in IQD with realistic market rates
- **2025 Lease Periods**: Leases start in different months throughout 2025
- **Mixed Lease Types**: Both monthly and annual lease contracts
- **Diverse Assignments**: Renters assigned to units across different buildings and floors
- **Realistic Deposits**: 2-3 months rent as security deposit
- **Arabic Documentation**: Lease notes in Arabic and English

## Pricing Structure (IQD)

### Monthly Rents
- **Apartments**: 150,000 - 800,000 IQD per month
- **Shops**: 200,000 - 1,200,000 IQD per month  
- **Offices**: 300,000 - 1,500,000 IQD per month

### Annual Rents
- **Apartments**: 1,500,000 - 8,000,000 IQD per year
- **Shops**: 2,000,000 - 12,000,000 IQD per year
- **Offices**: 3,000,000 - 15,000,000 IQD per year

### Security Deposits
- **2-3 months rent** (randomly assigned)
- Calculated based on monthly equivalent rent

## Lease Duration Options

- **6 months** (monthly)
- **12 months** (annual)
- **18 months** (monthly)
- **24 months** (annual)

## 2025 Start Months

Leases can start in any month of 2025:
- يناير (January)
- فبراير (February)
- مارس (March)
- أبريل (April)
- مايو (May)
- يونيو (June)
- يوليو (July)
- أغسطس (August)
- سبتمبر (September)
- أكتوبر (October)
- نوفمبر (November)
- ديسمبر (December)

## Usage

### Prerequisites
Make sure you have:
1. Iraqi buildings created: `npm run create-mock-buildings`
2. Iraqi renters created: `npm run create-mock-renters`

### Run the Script
```bash
cd apps/backend
npm run create-iraqi-leases
```

### Complete Setup (All Iraqi Data)
```bash
cd apps/backend
npm run create-mock-buildings
npm run create-mock-renters
npm run create-iraqi-leases
```

## What Gets Created

### Lease Assignments
- Each available renter gets assigned to an available unit
- Random assignment across buildings and floors
- Realistic IQD pricing based on unit type
- Varied lease durations and start dates

### Database Records
- **Leases**: Active lease contracts with IQD amounts
- **Status**: All leases marked as 'active'
- **Notes**: Arabic and English descriptions
- **Dates**: Start and end dates in 2025

## Sample Output

```
🏠 Creating Iraqi lease assignments for 2025...
✅ Database connection verified
👥 Found 25 Iraqi renters
🏠 Found 177 available units

📋 Generating lease assignments...
   ✅ Generated 25 lease assignments

📝 Creating leases in database...

📋 Creating lease for حيدر الكاظمي in برج دجلة - Unit 101
   ✅ Lease created with ID: abc123...
   💰 Rent: 450,000 IQD (monthly)
   🏦 Deposit: 1,125,000 IQD
   📅 Period: 15/03/2025 - 15/09/2025

📋 Creating lease for فاطمة العلي in بلازا بغداد - Unit 201
   ✅ Lease created with ID: def456...
   💰 Rent: 2,500,000 IQD (annual)
   🏦 Deposit: 625,000 IQD
   📅 Period: 08/07/2025 - 08/07/2026
```

## Lease Report

The script generates a detailed report showing:
- Leases grouped by building and floor
- Renter assignments with unit numbers
- Rent amounts in IQD
- Lease periods and durations
- Summary statistics

## Cleanup

To remove generated leases:
```bash
npm run cleanup-mock
```

## Notes

- **Currency**: All amounts are in Iraqi Dinar (IQD)
- **Realistic Pricing**: Based on current Baghdad rental market rates
- **Diverse Distribution**: Renters spread across different buildings and floors
- **2025 Focus**: All lease periods span different months in 2025
- **Arabic Support**: Full Arabic language support for all content
