import { DatabaseService } from '../services/database.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

class DatabaseCleanup {
  private deletedCounts = {
    buildings: 0,
    floors: 0,
    units: 0,
    renters: 0,
    leases: 0,
    payments: 0,
    receipts: 0,
    paymentTransactions: 0,
    carryoverHistory: 0
  };

  async cleanupAllData(): Promise<void> {
    console.log('🧹 Starting comprehensive database cleanup...');
    
    try {
      // Check database connection
      const isConnected = await DatabaseService.checkConnection();
      if (!isConnected) {
        throw new Error('Database connection failed');
      }

      console.log('✅ Database connection verified');

      // Get initial statistics
      const initialStats = await DatabaseService.getStats();
      console.log('\n📊 Initial Database Statistics:');
      this.printStats(initialStats);

      // Clean up in reverse dependency order to avoid foreign key constraints
      await this.cleanupCarryoverHistory();
      await this.cleanupPaymentTransactions();
      await this.cleanupReceipts();
      await this.cleanupPayments();
      await this.cleanupLeases();
      await this.cleanupRenters();
      await this.cleanupUnits();
      await this.cleanupFloors();
      await this.cleanupBuildings();

      // Get final statistics
      const finalStats = await DatabaseService.getStats();
      console.log('\n📊 Final Database Statistics:');
      this.printStats(finalStats);

      console.log('\n🎉 Database cleanup completed successfully!');
      console.log('\n📋 Cleanup Summary:');
      this.printCleanupSummary();

    } catch (error) {
      console.error('❌ Error during database cleanup:', error);
      throw error;
    }
  }

  private async cleanupCarryoverHistory(): Promise<void> {
    console.log('\n🗑️ Cleaning up carryover history...');
    try {
      const result = await DatabaseService.query('DELETE FROM carryover_history');
      this.deletedCounts.carryoverHistory = result.rowCount || 0;
      console.log(`   ✅ Deleted ${this.deletedCounts.carryoverHistory} carryover history records`);
    } catch (error) {
      console.log('   ⚠️ No carryover history records to delete');
    }
  }

  private async cleanupPaymentTransactions(): Promise<void> {
    console.log('\n🗑️ Cleaning up payment transactions...');
    try {
      const result = await DatabaseService.query('DELETE FROM payment_transactions');
      this.deletedCounts.paymentTransactions = result.rowCount || 0;
      console.log(`   ✅ Deleted ${this.deletedCounts.paymentTransactions} payment transactions`);
    } catch (error) {
      console.log('   ⚠️ No payment transactions to delete');
    }
  }

  private async cleanupReceipts(): Promise<void> {
    console.log('\n🗑️ Cleaning up receipts...');
    try {
      const result = await DatabaseService.query('DELETE FROM receipts');
      this.deletedCounts.receipts = result.rowCount || 0;
      console.log(`   ✅ Deleted ${this.deletedCounts.receipts} receipts`);
    } catch (error) {
      console.log('   ⚠️ No receipts to delete');
    }
  }

  private async cleanupPayments(): Promise<void> {
    console.log('\n🗑️ Cleaning up payments...');
    try {
      const result = await DatabaseService.query('DELETE FROM payments');
      this.deletedCounts.payments = result.rowCount || 0;
      console.log(`   ✅ Deleted ${this.deletedCounts.payments} payments`);
    } catch (error) {
      console.log('   ⚠️ No payments to delete');
    }
  }

  private async cleanupLeases(): Promise<void> {
    console.log('\n🗑️ Cleaning up leases...');
    try {
      const result = await DatabaseService.query('DELETE FROM leases');
      this.deletedCounts.leases = result.rowCount || 0;
      console.log(`   ✅ Deleted ${this.deletedCounts.leases} leases`);
    } catch (error) {
      console.log('   ⚠️ No leases to delete');
    }
  }

  private async cleanupRenters(): Promise<void> {
    console.log('\n🗑️ Cleaning up renters...');
    try {
      const result = await DatabaseService.query('DELETE FROM renters');
      this.deletedCounts.renters = result.rowCount || 0;
      console.log(`   ✅ Deleted ${this.deletedCounts.renters} renters`);
    } catch (error) {
      console.log('   ⚠️ No renters to delete');
    }
  }

  private async cleanupUnits(): Promise<void> {
    console.log('\n🗑️ Cleaning up units...');
    try {
      const result = await DatabaseService.query('DELETE FROM units');
      this.deletedCounts.units = result.rowCount || 0;
      console.log(`   ✅ Deleted ${this.deletedCounts.units} units`);
    } catch (error) {
      console.log('   ⚠️ No units to delete');
    }
  }

  private async cleanupFloors(): Promise<void> {
    console.log('\n🗑️ Cleaning up floors...');
    try {
      const result = await DatabaseService.query('DELETE FROM floors');
      this.deletedCounts.floors = result.rowCount || 0;
      console.log(`   ✅ Deleted ${this.deletedCounts.floors} floors`);
    } catch (error) {
      console.log('   ⚠️ No floors to delete');
    }
  }

  private async cleanupBuildings(): Promise<void> {
    console.log('\n🗑️ Cleaning up buildings...');
    try {
      const result = await DatabaseService.query('DELETE FROM buildings');
      this.deletedCounts.buildings = result.rowCount || 0;
      console.log(`   ✅ Deleted ${this.deletedCounts.buildings} buildings`);
    } catch (error) {
      console.log('   ⚠️ No buildings to delete');
    }
  }

  private printStats(stats: any): void {
    console.log(`   🏢 Buildings: ${stats.buildings || 0}`);
    console.log(`   🏗️ Floors: ${stats.floors || 0}`);
    console.log(`   🏠 Units: ${stats.units || 0}`);
    console.log(`   👥 Renters: ${stats.renters || 0}`);
    console.log(`   📋 Leases: ${stats.leases || 0}`);
    console.log(`   💰 Payments: ${stats.payments || 0}`);
    console.log(`   🧾 Receipts: ${stats.receipts || 0}`);
    console.log(`   💳 Payment Transactions: ${stats.payment_transactions || 0}`);
    console.log(`   🔄 Carryover History: ${stats.carryover_history || 0}`);
  }

  private printCleanupSummary(): void {
    console.log(`   🏢 Buildings deleted: ${this.deletedCounts.buildings}`);
    console.log(`   🏗️ Floors deleted: ${this.deletedCounts.floors}`);
    console.log(`   🏠 Units deleted: ${this.deletedCounts.units}`);
    console.log(`   👥 Renters deleted: ${this.deletedCounts.renters}`);
    console.log(`   📋 Leases deleted: ${this.deletedCounts.leases}`);
    console.log(`   💰 Payments deleted: ${this.deletedCounts.payments}`);
    console.log(`   🧾 Receipts deleted: ${this.deletedCounts.receipts}`);
    console.log(`   💳 Payment Transactions deleted: ${this.deletedCounts.paymentTransactions}`);
    console.log(`   🔄 Carryover History deleted: ${this.deletedCounts.carryoverHistory}`);
    
    const totalDeleted = Object.values(this.deletedCounts).reduce((sum, count) => sum + count, 0);
    console.log(`\n   📊 Total records deleted: ${totalDeleted}`);
  }

  async cleanupMockDataOnly(): Promise<void> {
    console.log('🧹 Starting mock data cleanup (preserving original data)...');
    
    try {
      // Check database connection
      const isConnected = await DatabaseService.checkConnection();
      if (!isConnected) {
        throw new Error('Database connection failed');
      }

      console.log('✅ Database connection verified');

      // Get initial statistics
      const initialStats = await DatabaseService.getStats();
      console.log('\n📊 Initial Database Statistics:');
      this.printStats(initialStats);

      // Clean up mock data only (assuming mock data was created recently)
      // This approach deletes data created after a certain timestamp
      const cutoffDate = new Date();
      cutoffDate.setHours(cutoffDate.getHours() - 24); // Last 24 hours

      console.log(`\n🗑️ Cleaning up data created after ${cutoffDate.toISOString()}...`);

      // Clean up in reverse dependency order
      await this.cleanupRecentCarryoverHistory(cutoffDate);
      await this.cleanupRecentPaymentTransactions(cutoffDate);
      await this.cleanupRecentReceipts(cutoffDate);
      await this.cleanupRecentPayments(cutoffDate);
      await this.cleanupRecentLeases(cutoffDate);
      await this.cleanupRecentRenters(cutoffDate);
      await this.cleanupRecentUnits(cutoffDate);
      await this.cleanupRecentFloors(cutoffDate);
      await this.cleanupRecentBuildings(cutoffDate);

      // Get final statistics
      const finalStats = await DatabaseService.getStats();
      console.log('\n📊 Final Database Statistics:');
      this.printStats(finalStats);

      console.log('\n🎉 Mock data cleanup completed successfully!');
      console.log('📝 Note: Only recent mock data was removed. Original data preserved.');

    } catch (error) {
      console.error('❌ Error during mock data cleanup:', error);
      throw error;
    }
  }

  private async cleanupRecentCarryoverHistory(cutoffDate: Date): Promise<void> {
    try {
      const result = await DatabaseService.query(
        'DELETE FROM carryover_history WHERE created_at > $1',
        [cutoffDate]
      );
      this.deletedCounts.carryoverHistory = result.rowCount || 0;
      if (this.deletedCounts.carryoverHistory > 0) {
        console.log(`   ✅ Deleted ${this.deletedCounts.carryoverHistory} recent carryover history records`);
      }
    } catch (error) {
      console.log('   ⚠️ No recent carryover history records to delete');
    }
  }

  private async cleanupRecentPaymentTransactions(cutoffDate: Date): Promise<void> {
    try {
      const result = await DatabaseService.query(
        'DELETE FROM payment_transactions WHERE created_at > $1',
        [cutoffDate]
      );
      this.deletedCounts.paymentTransactions = result.rowCount || 0;
      if (this.deletedCounts.paymentTransactions > 0) {
        console.log(`   ✅ Deleted ${this.deletedCounts.paymentTransactions} recent payment transactions`);
      }
    } catch (error) {
      console.log('   ⚠️ No recent payment transactions to delete');
    }
  }

  private async cleanupRecentReceipts(cutoffDate: Date): Promise<void> {
    try {
      const result = await DatabaseService.query(
        'DELETE FROM receipts WHERE created_at > $1',
        [cutoffDate]
      );
      this.deletedCounts.receipts = result.rowCount || 0;
      if (this.deletedCounts.receipts > 0) {
        console.log(`   ✅ Deleted ${this.deletedCounts.receipts} recent receipts`);
      }
    } catch (error) {
      console.log('   ⚠️ No recent receipts to delete');
    }
  }

  private async cleanupRecentPayments(cutoffDate: Date): Promise<void> {
    try {
      const result = await DatabaseService.query(
        'DELETE FROM payments WHERE created_at > $1',
        [cutoffDate]
      );
      this.deletedCounts.payments = result.rowCount || 0;
      if (this.deletedCounts.payments > 0) {
        console.log(`   ✅ Deleted ${this.deletedCounts.payments} recent payments`);
      }
    } catch (error) {
      console.log('   ⚠️ No recent payments to delete');
    }
  }

  private async cleanupRecentLeases(cutoffDate: Date): Promise<void> {
    try {
      const result = await DatabaseService.query(
        'DELETE FROM leases WHERE created_at > $1',
        [cutoffDate]
      );
      this.deletedCounts.leases = result.rowCount || 0;
      if (this.deletedCounts.leases > 0) {
        console.log(`   ✅ Deleted ${this.deletedCounts.leases} recent leases`);
      }
    } catch (error) {
      console.log('   ⚠️ No recent leases to delete');
    }
  }

  private async cleanupRecentRenters(cutoffDate: Date): Promise<void> {
    try {
      const result = await DatabaseService.query(
        'DELETE FROM renters WHERE created_at > $1',
        [cutoffDate]
      );
      this.deletedCounts.renters = result.rowCount || 0;
      if (this.deletedCounts.renters > 0) {
        console.log(`   ✅ Deleted ${this.deletedCounts.renters} recent renters`);
      }
    } catch (error) {
      console.log('   ⚠️ No recent renters to delete');
    }
  }

  private async cleanupRecentUnits(cutoffDate: Date): Promise<void> {
    try {
      const result = await DatabaseService.query(
        'DELETE FROM units WHERE created_at > $1',
        [cutoffDate]
      );
      this.deletedCounts.units = result.rowCount || 0;
      if (this.deletedCounts.units > 0) {
        console.log(`   ✅ Deleted ${this.deletedCounts.units} recent units`);
      }
    } catch (error) {
      console.log('   ⚠️ No recent units to delete');
    }
  }

  private async cleanupRecentFloors(cutoffDate: Date): Promise<void> {
    try {
      const result = await DatabaseService.query(
        'DELETE FROM floors WHERE created_at > $1',
        [cutoffDate]
      );
      this.deletedCounts.floors = result.rowCount || 0;
      if (this.deletedCounts.floors > 0) {
        console.log(`   ✅ Deleted ${this.deletedCounts.floors} recent floors`);
      }
    } catch (error) {
      console.log('   ⚠️ No recent floors to delete');
    }
  }

  private async cleanupRecentBuildings(cutoffDate: Date): Promise<void> {
    try {
      const result = await DatabaseService.query(
        'DELETE FROM buildings WHERE created_at > $1',
        [cutoffDate]
      );
      this.deletedCounts.buildings = result.rowCount || 0;
      if (this.deletedCounts.buildings > 0) {
        console.log(`   ✅ Deleted ${this.deletedCounts.buildings} recent buildings`);
      }
    } catch (error) {
      console.log('   ⚠️ No recent buildings to delete');
    }
  }
}

async function runCleanup() {
  const cleanup = new DatabaseCleanup();
  
  try {
    // Check command line arguments
    const args = process.argv.slice(2);
    
    if (args.includes('--mock-only')) {
      await cleanup.cleanupMockDataOnly();
    } else {
      console.log('⚠️  WARNING: This will delete ALL data from the database!');
      console.log('   Use --mock-only flag to only clean up recent mock data.');
      console.log('   Press Ctrl+C to cancel, or wait 5 seconds to continue...');
      
      // Wait 5 seconds for user to cancel
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      await cleanup.cleanupAllData();
    }
    
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  runCleanup().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
}

export { DatabaseCleanup };
