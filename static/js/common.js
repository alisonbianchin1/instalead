// Common.js - Funções compartilhadas entre páginas

const API_BASE = "http://localhost:5000/api";
let clientId = 1;

// Inicialização comum
document.addEventListener("DOMContentLoaded", () => {
  initializeSidebar();
  loadUserInfo();
});

// Sidebar Mobile
function initializeSidebar() {
  const menuToggle = document.getElementById("menu-toggle");
  const menuClose = document.getElementById("menu-close");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebar-overlay");

  menuToggle?.addEventListener("click", () => {
    sidebar.classList.add("active");
    overlay.classList.add("active");
  });

  menuClose?.addEventListener("click", closeSidebar);
  overlay?.addEventListener("click", closeSidebar);

  function closeSidebar() {
    sidebar.classList.remove("active");
    overlay.classList.remove("active");
  }
}

// Carrega Info do Usuário
async function loadUserInfo() {
  try {
    const response = await fetch(`${API_BASE}/clients/${clientId}`);
    const data = await response.json();

    if (response.ok) {
      const nameEl = document.getElementById("client-name");
      const emailEl = document.getElementById("client-email");
      const initialsEl = document.getElementById("user-initials");

      if (nameEl) nameEl.textContent = data.name;
      if (emailEl) emailEl.textContent = data.email;
      if (initialsEl) {
        const initials = data.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();
        initialsEl.textContent = initials;
      }
    }
  } catch (error) {
    console.error("Erro ao carregar info:", error);
  }
}

// Funções auxiliares
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("pt-BR");
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString("pt-BR");
}

function showToast(message, type = "info") {
  // Implementar toast notification
  console.log(`[${type}] ${message}`);
}
