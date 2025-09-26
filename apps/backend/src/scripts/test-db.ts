import { DatabaseService } from '../services/database.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function testDatabase() {
  console.log('🧪 Testing database connection...');
  
  try {
    // Test basic connection
    const isConnected = await DatabaseService.checkConnection();
    
    if (!isConnected) {
      console.log('❌ Database connection failed!');
      console.log('📋 Troubleshooting steps:');
      console.log('1. Make sure PostgreSQL is running');
      console.log('2. Check your .env file credentials');
      console.log('3. Verify database exists: renterdb');
      console.log('4. Check connection string format');
      process.exit(1);
    }
    
    console.log('✅ Database connection successful!');
    
    // Check if tables exist
    try {
      const result = await DatabaseService.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('buildings', 'floors', 'units', 'renters', 'leases', 'payments')
      `);
      
      const tables = result.rows.map(row => row.table_name);
      console.log('📊 Found tables:', tables);
      
      if (tables.length === 0) {
        console.log('⚠️  No tables found. Run: npm run init-db');
      } else if (tables.length < 6) {
        console.log('⚠️  Some tables missing. Run: npm run init-db');
      } else {
        console.log('✅ All tables exist!');
        
        // Get stats
        const stats = await DatabaseService.getStats();
        console.log('📈 Database stats:', stats);
      }
      
    } catch (error) {
      console.log('⚠️  Tables not initialized. Run: npm run init-db');
    }
    
    console.log('🎉 Database test completed!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
    console.log('\n📋 Check these settings in your .env file:');
    console.log('DB_HOST');
        console.log('DB_PORT');
        console.log('DB_NAME');
    console.log('DB_USER');
    console.log('DB_PASSWORD');
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  testDatabase();
}

export { testDatabase };
