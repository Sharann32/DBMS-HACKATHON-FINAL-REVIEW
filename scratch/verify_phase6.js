const fs = require('fs');

async function verify() {
  const baseUrl = "http://localhost:8000/api";
  let token = "";
  let userId = null;

  try {
    console.log("1. Logging in...");
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@settingshub.com", password: "adminPassword123!" })
    });
    
    if (!loginRes.ok) {
        console.log("Admin not found, registering...");
        const regRes = await fetch(`${baseUrl}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "Admin", email: "admin@settingshub.com", password: "adminPassword123!" })
        });
        const regData = await regRes.json();
        const loginRes2 = await fetch(`${baseUrl}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "admin@settingshub.com", password: "adminPassword123!" })
        });
        const loginData = await loginRes2.json();
        token = loginData.token;
        userId = loginData.id;
    } else {
        const loginData = await loginRes.json();
        token = loginData.token;
        userId = loginData.id;
    }
    console.log("Logged in. User ID:", userId);

    console.log("\n2. Updating settings to trigger history...");
    const updateRes = await fetch(`${baseUrl}/users/${userId}/settings`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        theme: "Dark",
        language: "Telugu",
        privateAccount: true,
        securityAlerts: false,
        dateFormat: "DD/MM/YYYY",
        timeFormat: "24h"
      })
    });
    console.log("Settings Update Status:", updateRes.status);
    
    // Wait for async history push
    await new Promise(r => setTimeout(r, 2000));

    console.log("Token payload:", JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString()));

    console.log("\n3. Fetching Settings History from Node.js via Gateway...");
    const historyRes = await fetch(`${baseUrl}/history/settings/${userId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const historyData = await historyRes.json();
    console.log("Settings History Response:", historyData);

    console.log("\n4. Creating a Snapshot...");
    const snapRes = await fetch(`${baseUrl}/history/snapshots`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        userId: userId,
        snapshot: { theme: "Dark", language: "Telugu" }
      })
    });
    const snapData = await snapRes.json();
    console.log("Snapshot Created:", snapData);

    console.log("\n5. Checking Admin Audit Logs (Expected to be empty initially based on backend logic)...");
    const auditRes = await fetch(`${baseUrl}/history/audit`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    
    if (auditRes.status === 403) {
      console.log("Access denied to audit logs (Not an admin?). Status:", auditRes.status);
    } else {
      const auditData = await auditRes.json();
      console.log(`Found ${auditData.length} audit records.`);
    }

  } catch (err) {
    console.error("Error during verification:", err);
  }
}

verify();
