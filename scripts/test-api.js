/**
 * Test script for Plant Disease Detector API
 * Run with: node scripts/test-api.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_URL = 'http://localhost:3001';

// Sample test image (small green square - will test API flow)
// In real usage, you'd use actual plant leaf images
const SAMPLE_IMAGE_BASE64 = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMCwsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAoACgDASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAYHCAUJ/8QAKBAAAgEDAwQCAgMBAAAAAAAAAQIDBAURAAYhBxITMUFRImEIFHGR/8QAFgEBAQEAAAAAAAAAAAAAAAAABgUH/8QAKhEAAQIEAwgDAQAAAAAAAAAAAQIDAAQFESExUQYSE0FhcYGhscHR8P/aAAwDAQACEQMRAD8A9UdGjTTGjuDddPBVbj6a7Pr6WFQzu9zNO8QVSSQVgZwRwNYdD19aNb6e4J9j90M1VPaLq9trrfWNTyVNJPArvBI6cBipDKSvIyOPWqrs7+R3Qi/VsdJdr3U7buLEKtPuq1VFt8vGOFnkQQOfQ4kJ5+Na+iimttnSVYnJWCTccxiGVNQ2bqVJmIKDnge+s+kY0wdI9+U3UXYNl3RS5C3KjjqHgPDQTAYkjP7Rwyf1xpf1laHNJUJcm2IFgZj1rWVnGrAAAyTjgayrZD0p663u4UtLs3p1ea+qmkCJFFSPj9kkD8QCTj0ASST6GkzqL/K3oZsC6i2G5z3u6Bwkk1ot8k0Ubezl2CryODhS2OOedNdNtGZcLiZANjiMzAKq09K3NJTLEkZjnnEFDv8A7Kq22j3VZdl7hrNtXWWMzV1rpZaGrjZKV5BGEY8Ybn0BkZB99abNW5+5bZv7S0t1td+2xeLlZqxUc00tyMVwoXDKykNBIMHKsCOCSORq8bd6k7L3V1A3FsaxXQ3G+7eWJruiQyJDA0mSsatjDNwCceo3VhwdR6ntNUqbKVSklJAwxB6iMc2stKkyaW/MDGeX2PqEP+M3c1X1Y6gbz3xuGtq5LzWNQUFZGQsMTQU0T+AWALhQQ5bGcsSTpc/nxvTc2xui/Tq7bM3JdbFd6a73N3qrZVvTymMwwrkOhBIDe/Rzq+9ItmbT6c7OotsbNoYLdaKRCEiiwS7nJZ3Y8s7E5LHJJOq5uXb9l3hZqmxbjs1BerNVqEqKC40yTwTKCCBJG4KsAQDgg+9KaZLzNISZbBUBjof2LNXq0vNzCC6ALGDpr3M3/dDDbLpU2q60Nxo6h6espKlJYJonwySxuCGVgeDkYIOotrXvWvoJ/D96d3TZfTi1X64XG83fpdHSUULyyv8A2EGFVRknAAx8azz1/wD4z9Iem2w67dnT6wT7O3LRoZ7fW2Wumgp3l5x5qdX8LIQT+SIHI5BHJx9Hoh2klMhxCFoSpYwAFv8A2YSu0ky22VfaSBljFN/mGNJP83+id96obJ2tvHZlO1xv2x56iWosqEeWutU6xmeOL0fMjRRMq8nIZQOSD1vhN+9PKPZ/Q7pxDT7YsMWx905u00bGjh/qSeOikLVdSvKmVXeBlnQhmUqFB4Gtn9Vtl7Y3bZ4aHeFqoL3aqC4Ut0hpLnAs0IqqaVZoJSjAgtHIisrD0QPWmTd+yrBvuw1G3N2WO23ux1aqtRbrlSpUU0yjkB43BVgCARkHkA6jU/aWb2aS88klCrSncYl1bakzlPcdGSfiFev7Gp93bgud4qJN1bquW6bh4gircK2ASGFVJYIoVQqqCxJwo9k+hoyb92h/NLqDvDrHvHfOwL9sHYlNVmz0dnot0UlRWXJKWNI0nkMTyJEjMjMq9wJxyQOGD0an1Ktp6t1KFNgwDqFQJwAA0P/Z';

async function runTests() {
  console.log('🧪 Plant Disease Detector API Tests\n');
  console.log('='.repeat(50));
  
  let passed = 0;
  let failed = 0;

  // Test 1: Health Check (Home Page)
  console.log('\n📋 Test 1: Health Check (Home Page)');
  try {
    const response = await fetch(`${API_URL}/`);
    if (response.ok) {
      console.log('   ✅ PASSED - Server is running');
      passed++;
    } else {
      console.log('   ❌ FAILED - Server returned', response.status);
      failed++;
    }
  } catch (error) {
    console.log('   ❌ FAILED - Could not connect to server');
    console.log('   Error:', error.message);
    failed++;
  }

  // Test 2: Analyze API - Missing image
  console.log('\n📋 Test 2: Analyze API - Missing Image Validation');
  try {
    const response = await fetch(`${API_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const data = await response.json();
    
    if (response.status === 400 && data.error === 'Image data is required') {
      console.log('   ✅ PASSED - Correctly validates missing image');
      passed++;
    } else {
      console.log('   ❌ FAILED - Unexpected response:', data);
      failed++;
    }
  } catch (error) {
    console.log('   ❌ FAILED - Error:', error.message);
    failed++;
  }

  // Test 3: Analyze API - With sample image
  console.log('\n📋 Test 3: Analyze API - Full Analysis Flow');
  console.log('   ⏳ Sending image for analysis (this may take a few seconds)...');
  try {
    const startTime = Date.now();
    const response = await fetch(`${API_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: SAMPLE_IMAGE_BASE64,
        mimeType: 'image/jpeg',
        userNotes: 'Test analysis from automated test script',
      }),
    });
    const data = await response.json();
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    if (response.ok && data.success) {
      console.log(`   ✅ PASSED - Analysis completed in ${duration}s`);
      console.log('   📊 Results:');
      console.log(`      - Crop: ${data.data.cropType}`);
      console.log(`      - Disease: ${data.data.disease}`);
      console.log(`      - Confidence: ${data.data.confidence}%`);
      console.log(`      - Severity: ${data.data.severity}`);
      console.log(`      - Is Healthy: ${data.data.isHealthy}`);
      console.log(`      - ID saved: ${data.data.id}`);
      passed++;
    } else {
      console.log('   ❌ FAILED - Analysis failed:', data.error);
      console.log('   Full response:', JSON.stringify(data, null, 2));
      failed++;
    }
  } catch (error) {
    console.log('   ❌ FAILED - Error:', error.message);
    failed++;
  }

  // Test 4: History API
  console.log('\n📋 Test 4: History API');
  try {
    const response = await fetch(`${API_URL}/api/history`);
    const data = await response.json();
    
    if (response.ok && data.success && Array.isArray(data.data.analyses)) {
      console.log('   ✅ PASSED - History retrieved successfully');
      console.log(`   📊 Found ${data.data.pagination.total} analyses`);
      passed++;
    } else {
      console.log('   ❌ FAILED - Unexpected response:', data);
      failed++;
    }
  } catch (error) {
    console.log('   ❌ FAILED - Error:', error.message);
    failed++;
  }

  // Test 5: History API with filters
  console.log('\n📋 Test 5: History API - With Crop Filter');
  try {
    const response = await fetch(`${API_URL}/api/history?cropType=Tomato&page=1&limit=5`);
    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log('   ✅ PASSED - Filtered history works');
      console.log(`   📊 Found ${data.data.pagination.total} Tomato analyses`);
      passed++;
    } else {
      console.log('   ❌ FAILED - Unexpected response:', data);
      failed++;
    }
  } catch (error) {
    console.log('   ❌ FAILED - Error:', error.message);
    failed++;
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(50));
  console.log(`   ✅ Passed: ${passed}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📈 Total: ${passed + failed}`);
  console.log('='.repeat(50));

  if (failed === 0) {
    console.log('\n🎉 All tests passed! The API is working correctly.\n');
    process.exit(0);
  } else {
    console.log('\n⚠️ Some tests failed. Please check the errors above.\n');
    process.exit(1);
  }
}

// Run tests
runTests().catch(console.error);
