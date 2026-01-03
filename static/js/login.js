// Login Page JavaScript

// Switch between login and register tabs
function switchTab(tab) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const tabButtons = document.querySelectorAll(".tab-btn");

  tabButtons.forEach((btn) => btn.classList.remove("active"));

  if (tab === "login") {
    loginForm.classList.add("active");
    registerForm.classList.remove("active");
    tabButtons[0].classList.add("active");
  } else {
    registerForm.classList.add("active");
    loginForm.classList.remove("active");
    tabButtons[1].classList.add("active");
  }
}

// Handle Login Form Submit
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (data.success) {
      // Store session token
      localStorage.setItem("auth_token", data.token);
      localStorage.setItem("client_id", data.client_id);

      // Redirect to dashboard
      window.location.href = "/dashboard";
    } else {
      alert(data.message || "Erro ao fazer login. Verifique suas credenciais.");
    }
  } catch (error) {
    console.error("Login error:", error);
    alert("Erro ao conectar com o servidor. Tente novamente.");
  }
});

// Handle Register Form Submit
document
  .getElementById("registerForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("registerName").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById(
      "registerConfirmPassword"
    ).value;

    if (password !== confirmPassword) {
      alert("As senhas não coincidem!");
      return;
    }

    if (password.length < 8) {
      alert("A senha deve ter no mínimo 8 caracteres!");
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (data.success) {
        alert("Conta criada com sucesso! Faça login para continuar.");
        switchTab("login");
        document.getElementById("loginEmail").value = email;
      } else {
        alert(data.message || "Erro ao criar conta. Tente novamente.");
      }
    } catch (error) {
      console.error("Register error:", error);
      alert("Erro ao conectar com o servidor. Tente novamente.");
    }
  });
