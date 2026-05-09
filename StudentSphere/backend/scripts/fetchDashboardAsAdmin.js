const API = 'http://localhost:5000/api/admins';

async function run() {
  try {
    const loginResp = await fetch(`${API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'anjali@gmail.com', password: 'Admin@12345' }),
    });

    const loginData = await loginResp.json();
    console.log('Login status', loginResp.status);
    console.log('Login data', loginData);

    if (!loginResp.ok) return;
    const token = loginData.token || loginData?.token;
    if (!token) {
      console.log('No token received');
      return;
    }

    const dashResp = await fetch(`${API}/dashboard-stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const dashData = await dashResp.json();
    console.log('Dashboard status', dashResp.status);
    console.log('Dashboard data', JSON.stringify(dashData, null, 2));
  } catch (err) {
    console.error('Error', err);
  }
}

run();
