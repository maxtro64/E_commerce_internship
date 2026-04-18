
async function testAnalytics() {
  try {
    const response = await fetch('http://127.0.0.1:5052/api/admin/stats', {
      headers: {
        'Accept': 'application/json'
        // Note: No auth token here, but looking at AdminController it has [Authorize(Roles="Admin")].
        // So this might fail with 401/403.
      }
    });
    const data = await response.json();
    console.log('Stats Response:', JSON.stringify(data, null, 2));
    
    const revenueRes = await fetch('http://127.0.0.1:5052/api/admin/analytics/revenue');
    const revenueData = await revenueRes.json();
    console.log('Revenue Response:', JSON.stringify(revenueData, null, 2));
  } catch (error) {
    console.error('Fetch error:', error);
  }
}

testAnalytics();
