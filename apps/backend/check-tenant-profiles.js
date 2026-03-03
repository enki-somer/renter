const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'renterdb',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

async function checkTenantProfiles() {
  try {
    const query = `
      SELECT 
        u.id as user_id,
        u.email_or_phone,
        u.name as user_name,
        u.phone as user_phone,
        u.role,
        u.status,
        r.id as renter_id,
        r.name as renter_name,
        r.phone as renter_phone,
        r.email as renter_email,
        CASE 
          WHEN r.profile_picture IS NOT NULL THEN 'Yes'
          ELSE 'No'
        END as has_profile_picture,
        r.profile_picture_mime_type,
        r.created_at as renter_created_at
      FROM users u
      LEFT JOIN renters r ON u.id = r.user_id
      WHERE u.role = 'tenant'
      ORDER BY u.created_at DESC;
    `;

    const result = await pool.query(query);
    
    console.log('\n=== Tenant Users Profile Status ===\n');
    console.log(`Total tenant users: ${result.rows.length}\n`);
    
    if (result.rows.length === 0) {
      console.log('No tenant users found.');
    } else {
      result.rows.forEach((row, index) => {
        console.log(`${index + 1}. User ID: ${row.user_id}`);
        console.log(`   Email/Phone: ${row.email_or_phone}`);
        console.log(`   User Name: ${row.user_name || 'N/A'}`);
        console.log(`   Status: ${row.status}`);
        console.log(`   Linked Renter: ${row.renter_id ? 'Yes' : 'No'}`);
        if (row.renter_id) {
          console.log(`   Renter Name: ${row.renter_name || 'N/A'}`);
          console.log(`   Has Profile Picture: ${row.has_profile_picture}`);
          if (row.profile_picture_mime_type) {
            console.log(`   Profile Picture Type: ${row.profile_picture_mime_type}`);
          }
        }
        console.log('');
      });
    }
    
    // Summary
    const withProfiles = result.rows.filter(r => r.has_profile_picture === 'Yes').length;
    const withoutProfiles = result.rows.length - withProfiles;
    const linkedToRenter = result.rows.filter(r => r.renter_id !== null).length;
    
    console.log('\n=== Summary ===');
    console.log(`Tenant users with profile pictures: ${withProfiles}`);
    console.log(`Tenant users without profile pictures: ${withoutProfiles}`);
    console.log(`Tenant users linked to renter records: ${linkedToRenter}`);
    console.log(`Tenant users not linked to renter records: ${result.rows.length - linkedToRenter}`);
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkTenantProfiles();
