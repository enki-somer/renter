import express from 'express';
import { body, validationResult } from 'express-validator';
import dotenv from 'dotenv';

dotenv.config();

// Simulate the exact validation from the routes
const validateUnitRequest = [
  body('floor_id').isUUID().withMessage('Invalid floor ID'),
  body('building_id').isUUID().withMessage('Invalid building ID'),
  body('unit_number').notEmpty().withMessage('Unit number is required'),
  body('unit_type').isIn(['apartment', 'shop', 'office']).withMessage('Invalid unit type'),
  body('unit_type_ar').notEmpty().withMessage('Arabic unit type is required'),
];

async function testFrontendRequest() {
  console.log('🧪 Testing Frontend Request Validation...\n');
  
  // Sample request data that the frontend might send
  const testRequests = [
    {
      name: 'Valid Request',
      data: {
        floor_id: 'a9814f75-2e2c-4b0c-9a56-bd0dc39886c6',
        building_id: 'a9096815-84fc-480b-afb9-50fa87a458cd',
        unit_number: '101',
        unit_type: 'apartment',
        unit_type_ar: 'شقة',
        area_sqm: 100,
        bedrooms: 2,
        bathrooms: 1,
        description: 'Test apartment',
        description_ar: 'شقة تجريبية',
        position_x: 50,
        position_y: 50,
        width: 100,
        height: 80
      }
    },
    {
      name: 'Request with empty strings',
      data: {
        floor_id: 'a9814f75-2e2c-4b0c-9a56-bd0dc39886c6',
        building_id: 'a9096815-84fc-480b-afb9-50fa87a458cd',
        unit_number: '101',
        unit_type: 'apartment',
        unit_type_ar: 'شقة',
        area_sqm: '',  // Empty string instead of number
        bedrooms: '',  // Empty string instead of number
        bathrooms: '', // Empty string instead of number
        description: '',
        description_ar: '',
      }
    },
    {
      name: 'Request with undefined values',
      data: {
        floor_id: 'a9814f75-2e2c-4b0c-9a56-bd0dc39886c6',
        building_id: 'a9096815-84fc-480b-afb9-50fa87a458cd',
        unit_number: '101',
        unit_type: 'apartment',
        unit_type_ar: 'شقة',
        area_sqm: undefined,
        bedrooms: undefined,
        bathrooms: undefined,
        description: undefined,
        description_ar: undefined,
        position_x: undefined,
        position_y: undefined,
        width: undefined,
        height: undefined
      }
    }
  ];

  for (const testRequest of testRequests) {
    console.log(`📋 Testing: ${testRequest.name}`);
    console.log('📤 Request data:', JSON.stringify(testRequest.data, null, 2));
    
    // Create a mock request object
    const mockReq = {
      body: testRequest.data
    } as express.Request;
    
    // Create a mock response object
    const mockRes = {} as express.Response;
    
    // Run validation
    try {
      for (const validator of validateUnitRequest) {
        await validator(mockReq, mockRes, () => {});
      }
      
      const errors = validationResult(mockReq);
      
      if (errors.isEmpty()) {
        console.log('✅ Validation passed\n');
      } else {
        console.log('❌ Validation failed:');
        errors.array().forEach(error => {
          console.log(`   • ${(error as any).path}: ${error.msg}`);
        });
        console.log('');
      }
      
    } catch (error) {
      console.log('❌ Validation error:', error);
      console.log('');
    }
  }
  
  console.log('🔍 Common Issues:');
  console.log('1. Empty strings ("") might fail validation');
  console.log('2. undefined values might be sent as strings');
  console.log('3. Number fields sent as strings');
  console.log('4. Missing required fields');
  console.log('5. Invalid UUID format');
}

// Run the test
if (require.main === module) {
  testFrontendRequest().then(() => {
    process.exit(0);
  }).catch(error => {
    console.error('Test failed:', error);
    process.exit(1);
  });
}

export { testFrontendRequest };
