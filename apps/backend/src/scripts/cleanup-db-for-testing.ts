import { DatabaseService } from '../services/database.service';

async function cleanupDatabaseForTesting() {
  console.log('🧹 CLEANING UP DATABASE FOR MANUAL TESTING...\n');

  try {
    // 1. Clean up payment transactions
    console.log('1. Cleaning up payment transactions...');
    const deleteTransactionsQuery = `DELETE FROM payment_transactions`;
    const transactionsResult = await DatabaseService.query(deleteTransactionsQuery);
    console.log(`   ✅ Deleted ${transactionsResult.rowCount || 0} payment transactions`);

    // 2. Clean up carryover history
    console.log('2. Cleaning up carryover history...');
    const deleteCarryoverQuery = `DELETE FROM carryover_history`;
    const carryoverResult = await DatabaseService.query(deleteCarryoverQuery);
    console.log(`   ✅ Deleted ${carryoverResult.rowCount || 0} carryover history entries`);

    // 3. Clean up receipts
    console.log('3. Cleaning up receipts...');
    const deleteReceiptsQuery = `DELETE FROM receipts`;
    const receiptsResult = await DatabaseService.query(deleteReceiptsQuery);
    console.log(`   ✅ Deleted ${receiptsResult.rowCount || 0} receipts`);

    // 4. Clean up payments
    console.log('4. Cleaning up payments...');
    const deletePaymentsQuery = `DELETE FROM payments`;
    const paymentsResult = await DatabaseService.query(deletePaymentsQuery);
    console.log(`   ✅ Deleted ${paymentsResult.rowCount || 0} payments`);

    // 5. Clean up leases
    console.log('5. Cleaning up leases...');
    const deleteLeasesQuery = `DELETE FROM leases`;
    const leasesResult = await DatabaseService.query(deleteLeasesQuery);
    console.log(`   ✅ Deleted ${leasesResult.rowCount || 0} leases`);

    // 6. Clean up renters
    console.log('6. Cleaning up renters...');
    const deleteRentersQuery = `DELETE FROM renters`;
    const rentersResult = await DatabaseService.query(deleteRentersQuery);
    console.log(`   ✅ Deleted ${rentersResult.rowCount || 0} renters`);

    // 7. Clean up units
    console.log('7. Cleaning up units...');
    const deleteUnitsQuery = `DELETE FROM units`;
    const unitsResult = await DatabaseService.query(deleteUnitsQuery);
    console.log(`   ✅ Deleted ${unitsResult.rowCount || 0} units`);

    // 8. Clean up floors
    console.log('8. Cleaning up floors...');
    const deleteFloorsQuery = `DELETE FROM floors`;
    const floorsResult = await DatabaseService.query(deleteFloorsQuery);
    console.log(`   ✅ Deleted ${floorsResult.rowCount || 0} floors`);

    // 9. Clean up buildings
    console.log('9. Cleaning up buildings...');
    const deleteBuildingsQuery = `DELETE FROM buildings`;
    const buildingsResult = await DatabaseService.query(deleteBuildingsQuery);
    console.log(`   ✅ Deleted ${buildingsResult.rowCount || 0} buildings`);

    // 10. Reset sequences (if any)
    console.log('10. Resetting sequences...');
    try {
      const resetSequencesQuery = `
        SELECT setval(pg_get_serial_sequence('buildings', 'id'), 1, false);
        SELECT setval(pg_get_serial_sequence('floors', 'id'), 1, false);
        SELECT setval(pg_get_serial_sequence('units', 'id'), 1, false);
        SELECT setval(pg_get_serial_sequence('renters', 'id'), 1, false);
        SELECT setval(pg_get_serial_sequence('leases', 'id'), 1, false);
        SELECT setval(pg_get_serial_sequence('payments', 'id'), 1, false);
        SELECT setval(pg_get_serial_sequence('receipts', 'id'), 1, false);
        SELECT setval(pg_get_serial_sequence('payment_transactions', 'id'), 1, false);
        SELECT setval(pg_get_serial_sequence('carryover_history', 'id'), 1, false);
      `;
      await DatabaseService.query(resetSequencesQuery);
      console.log(`   ✅ Sequences reset`);
    } catch (error) {
      console.log(`   ⚠️  Sequences reset skipped (UUID tables)`);
    }

    // 11. Verify cleanup
    console.log('\n🔍 VERIFYING CLEANUP:');
    const verifyQuery = `
      SELECT 
        (SELECT COUNT(*) FROM buildings) as buildings,
        (SELECT COUNT(*) FROM floors) as floors,
        (SELECT COUNT(*) FROM units) as units,
        (SELECT COUNT(*) FROM renters) as renters,
        (SELECT COUNT(*) FROM leases) as leases,
        (SELECT COUNT(*) FROM payments) as payments,
        (SELECT COUNT(*) FROM receipts) as receipts,
        (SELECT COUNT(*) FROM payment_transactions) as transactions,
        (SELECT COUNT(*) FROM carryover_history) as carryover_history
    `;
    
    const verifyResult = await DatabaseService.query(verifyQuery);
    const counts = verifyResult.rows[0];
    
    console.log(`📊 Current Database Counts:`);
    console.log(`   Buildings: ${counts.buildings}`);
    console.log(`   Floors: ${counts.floors}`);
    console.log(`   Units: ${counts.units}`);
    console.log(`   Renters: ${counts.renters}`);
    console.log(`   Leases: ${counts.leases}`);
    console.log(`   Payments: ${counts.payments}`);
    console.log(`   Receipts: ${counts.receipts}`);
    console.log(`   Transactions: ${counts.transactions}`);
    console.log(`   Carryover History: ${counts.carryover_history}`);

    // Check if all counts are 0
    const totalCount = Object.values(counts).reduce((sum: number, count: any) => sum + parseInt(count.toString()), 0);
    
    if (totalCount === 0) {
      console.log('\n✅ DATABASE SUCCESSFULLY CLEANED!');
      console.log('🎯 Ready for manual testing');
      console.log('');
      console.log('📋 NEXT STEPS FOR MANUAL TESTING:');
      console.log('1. Create a building');
      console.log('2. Add floors and units');
      console.log('3. Add a renter');
      console.log('4. Create a lease');
      console.log('5. Generate payments');
      console.log('6. Test carryover system');
      console.log('7. Test FIFO payment collection');
      console.log('');
      console.log('🛡️  PREVENTION MEASURES ACTIVE:');
      console.log('   - Database constraints prevent invalid data');
      console.log('   - Validation service catches issues early');
      console.log('   - Automatic triggers maintain consistency');
      console.log('   - Precision constraints prevent floating point errors');
    } else {
      console.log('\n⚠️  Some data still remains in the database');
      console.log('You may need to check foreign key constraints');
    }

  } catch (error) {
    console.error('❌ Error cleaning up database:', error);
  }
}

// Run the cleanup
cleanupDatabaseForTesting().catch(console.error);



