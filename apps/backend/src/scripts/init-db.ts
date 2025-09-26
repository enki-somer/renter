import { DatabaseService } from '../services/database.service';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function initializeDatabase() {
  console.log('🚀 Starting database initialization...');
  
  try {
    // Check connection first
    const isConnected = await DatabaseService.checkConnection();
    if (!isConnected) {
      console.error('❌ Cannot connect to database. Please check your connection settings.');
      process.exit(1);
    }
    
    console.log('✅ Database connection successful');
    
    // Initialize schema
    await DatabaseService.initializeSchema();
    
    console.log('🎉 Database initialization completed successfully!');
    console.log('📊 You can now use the API endpoints to manage buildings, floors, and units.');
    
    // Show some stats
    const stats = await DatabaseService.getStats();
    console.log('📈 Current database stats:', stats);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  initializeDatabase();
}

export { initializeDatabase };
