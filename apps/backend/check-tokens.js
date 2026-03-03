// Quick script to check FCM tokens in database
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function checkTokens() {
  try {
    const result = await pool.query(`
      SELECT 
        id,
        user_id,
        platform,
        device_type,
        device_name,
        LEFT(token, 30) || '...' as token_preview,
        is_active,
        created_at,
        last_used_at
      FROM fcm_tokens
      WHERE is_active = true
      ORDER BY created_at DESC
      LIMIT 10
    `);

    console.log('\n📱 Active FCM Tokens:\n');
    console.table(result.rows);
    
    console.log(`\nTotal active tokens: ${result.rows.length}`);
    
    // Check for recent tokens (last 5 minutes)
    const recentResult = await pool.query(`
      SELECT COUNT(*) as count
      FROM fcm_tokens
      WHERE created_at > NOW() - INTERVAL '5 minutes'
    `);
    
    console.log(`\nTokens registered in last 5 minutes: ${recentResult.rows[0].count}`);
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkTokens();

