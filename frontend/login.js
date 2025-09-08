const API_BASE_URL = "http://localhost:3000";

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const err = await response.json();
      loginError.textContent = err.message || "Login failed";
      loginError.style.display = "block";
      return;
    }

    const data = await response.json();
    localStorage.setItem("jwtToken", data.token);

    // Redirect to dashboard
    window.location.href = "index.html";
  } catch (error) {
    loginError.textContent = "Network error";
    loginError.style.display = "block";
  }
});
