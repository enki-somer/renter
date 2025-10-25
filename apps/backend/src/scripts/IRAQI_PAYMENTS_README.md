# Iraqi Payment Records Generator

This script creates comprehensive payment records for all Iraqi leases, covering various payment types and scenarios throughout 2025. It generates realistic payment data with different statuses, methods, and amounts in Iraqi Dinar (IQD).

## Features

- **Multiple Payment Types**: Rent, deposits, late fees, maintenance, utilities, and penalties
- **Various Payment Methods**: Cash, bank transfer, check, and card payments
- **Different Payment Statuses**: Paid, pending, overdue, and partial payments
- **Realistic Payment Patterns**: Different payment probabilities for different types
- **Iraqi Context**: All amounts in IQD, Arabic descriptions, Iraqi bank names
- **2025 Coverage**: Payments spread throughout the year with realistic due dates

## Payment Types Generated

### 1. Rent Payments (إيجار)
- **Monthly Leases**: Monthly rent payments throughout lease period
- **Annual Leases**: Single annual rent payment
- **Payment Probability**: 85% for monthly, 90% for annual
- **Amount**: Full rent amount as specified in lease

### 2. Deposit Payments (وديعة)
- **Security Deposits**: Usually paid at lease start
- **Payment Probability**: 95% paid on time
- **Amount**: Security deposit amount from lease

### 3. Late Fee Payments (رسوم تأخير)
- **Late Payment Penalties**: 0-2 per lease
- **Payment Probability**: 70% paid
- **Amount**: 5% of rent amount
- **Description**: Penalty for late rent payments

### 4. Maintenance Payments (صيانة)
- **Building Maintenance**: 3-8 payments per lease
- **Payment Probability**: 80% paid
- **Amount**: 50,000 - 150,000 IQD
- **Description**: Building maintenance and repair fees

### 5. Utility Payments (مرافق)
- **Utility Bills**: 4-11 payments per lease
- **Payment Probability**: 75% paid
- **Amount**: 30,000 - 230,000 IQD
- **Description**: Electricity, water, and other utility bills

### 6. Penalty Payments (غرامة)
- **Contract Violations**: 0-1 per lease
- **Payment Probability**: 60% paid
- **Amount**: 100,000 - 600,000 IQD
- **Description**: Penalties for contract violations

## Payment Methods

- **Cash (نقداً)**: Traditional cash payments
- **Bank Transfer (تحويل بنكي)**: Electronic transfers through Iraqi banks
- **Check (شيك)**: Check payments
- **Card (بطاقة)**: Card payments

## Iraqi Banks Used

- البنك المركزي العراقي (Central Bank of Iraq)
- بنك الرافدين (Rafidain Bank)
- البنك العراقي للتجارة (Iraqi Trade Bank)
- بنك بغداد (Baghdad Bank)
- البنك الأهلي العراقي (Iraqi National Bank)
- بنك الإمارات دبي الإسلامي (Emirates Islamic Bank)
- بنك الخليج (Gulf Bank)
- البنك العربي (Arab Bank)

## Payment Statuses

- **Paid (مدفوع)**: Payment completed successfully
- **Pending (معلق)**: Payment awaiting processing
- **Overdue (متأخر)**: Payment past due date
- **Partial (جزئي)**: Partial payment received

## Usage

### Prerequisites
Make sure you have:
1. Iraqi buildings created: `npm run create-mock-buildings`
2. Iraqi renters created: `npm run create-mock-renters`
3. Iraqi leases created: `npm run create-iraqi-leases`

### Run the Script
```bash
cd apps/backend
npm run create-iraqi-payments
```

### Complete Iraqi Data Setup
```bash
cd apps/backend
npm run create-mock-buildings    # Iraqi buildings in Baghdad
npm run create-mock-renters     # Iraqi renters
npm run create-iraqi-leases     # Iraqi leases with IQD pricing
npm run create-iraqi-payments   # Iraqi payment records
```

## What Gets Created

### Payment Records
- **Rent Payments**: Regular rent payments based on lease terms
- **Deposit Payments**: Security deposits for each lease
- **Late Fees**: Penalties for late payments
- **Maintenance Fees**: Building maintenance charges
- **Utility Bills**: Monthly utility payments
- **Penalties**: Contract violation fines

### Database Records
- **Payments**: Complete payment records with IQD amounts
- **Reference Numbers**: Unique identifiers for each payment
- **Bank Information**: Iraqi bank names for transfers
- **Status Tracking**: Payment status and dates
- **Arabic Documentation**: All descriptions in Arabic

## Sample Output

```
💰 Creating Iraqi payment records for 2025...
✅ Database connection verified
📋 Found 25 active leases

📋 Generating payment records...

🏠 Processing lease for يوسف الكاظمي in بلازا بغداد - Unit 204
💳 Creating payment for يوسف الكاظمي - rent - 6,182,890 IQD
   ✅ Payment created with ID: abc123...
   📅 Due: 19/10/2025
   💰 Amount: 6,182,890 IQD
   📊 Status: paid

💳 Creating payment for يوسف الكاظمي - deposit - 12,365,780 IQD
   ✅ Payment created with ID: def456...
   📅 Due: 19/10/2025
   💰 Amount: 12,365,780 IQD
   📊 Status: paid

💳 Creating payment for يوسف الكاظمي - maintenance - 87,500 IQD
   ✅ Payment created with ID: ghi789...
   📅 Due: 15/03/2025
   💰 Amount: 87,500 IQD
   📊 Status: paid
```

## Payment Report

The script generates a detailed report showing:
- Payments grouped by type (rent, deposit, late fees, etc.)
- Total amounts and counts for each type
- Payment success rates
- Summary statistics across all payments

## Cleanup

To remove generated payments:
```bash
npm run cleanup-mock
```

## Notes

- **Currency**: All amounts are in Iraqi Dinar (IQD)
- **Realistic Patterns**: Payment probabilities reflect real-world scenarios
- **Arabic Support**: Full Arabic language support for all content
- **Iraqi Context**: Uses Iraqi bank names and cultural context
- **2025 Focus**: All payments scheduled throughout 2025
- **Varied Scenarios**: Different payment types and statuses for comprehensive testing
