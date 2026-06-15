const API = "http://localhost:8081/api";

async function verifyAuth() {
  console.log("1. Registering test user...");
  let res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "TestUser", email: "testuser@example.com", password: "Password123!" })
  });

  console.log("2. Logging in...");
  res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "testuser@example.com", password: "Password123!" })
  });
  const data = await res.json();
  const token = data.token;
  const userId = data.id;

  if (!token) throw new Error("Login failed, no token received");
  console.log("Login successful, token length: " + token.length);

  console.log("3. Accessing protected endpoint...");
  res = await fetch(`${API}/users/${userId}/settings`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (res.status !== 200) throw new Error("Protected endpoint access failed with status: " + res.status);
  console.log("Protected endpoint successful!");

  console.log("4. Attempting admin endpoint access (should fail)...");
  res = await fetch(`${API}/admin/stats`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (res.status === 200) throw new Error("Admin endpoint access succeeded, but it should be protected!");
  console.log("Admin endpoint failed as expected, status: " + res.status);

  console.log("5. Logging out all sessions...");
  res = await fetch(`${API}/users/${userId}/sessions`, {
    method: "DELETE",
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (res.status !== 200) throw new Error("Logout all sessions failed: " + res.status);
  console.log("Logout all sessions successful!");

  console.log("6. Testing revoked token...");
  res = await fetch(`${API}/users/${userId}/settings`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (res.status !== 401 && res.status !== 403) throw new Error("Access with revoked token succeeded, but should fail!");
  console.log("Revoked token blocked successfully!");

  console.log("ALL AUTHENTICATION FLOWS VERIFIED.");
}

verifyAuth().catch(e => console.error(e));
