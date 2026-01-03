// Notificacoes.js

document.addEventListener("DOMContentLoaded", () => {
  loadNotifications();
  setupMarkAllRead();
});

async function loadNotifications() {
  const listEl = document.getElementById("notifications-list");

  // Dados mockados
  const notifications = [
    {
      id: 1,
      type: "webhook",
      title: "Novo webhook recebido",
      message: "Mensagem de @joaosilva",
      time: "5 min atrás",
      read: false,
    },
    {
      id: 2,
      type: "limit",
      title: "Limite de 80% atingido",
      message: "Você usou 800 de 1000 mensagens",
      time: "1 hora atrás",
      read: false,
    },
    {
      id: 3,
      type: "success",
      title: "Mensagem enviada com sucesso",
      message: "Resposta automática para @mariasantos",
      time: "2 horas atrás",
      read: true,
    },
  ];

  listEl.innerHTML = notifications
    .map(
      (notif) => `
        <div class="notification-item ${notif.read ? "" : "unread"}">
            <div class="notification-icon ${notif.type}">
                ${getNotificationIcon(notif.type)}
            </div>
            <div class="notification-content">
                <h4>${notif.title}</h4>
                <p>${notif.message}</p>
                <span class="notification-time">${notif.time}</span>
            </div>
        </div>
    `
    )
    .join("");
}

function getNotificationIcon(type) {
  const icons = {
    webhook: "🔔",
    limit: "⚠️",
    success: "✅",
    error: "❌",
  };
  return icons[type] || "📬";
}

function setupMarkAllRead() {
  const btn = document.querySelector(".btn-mark-all");
  btn?.addEventListener("click", () => {
    showToast("Todas as notificações foram marcadas como lidas", "success");
    loadNotifications();
  });
}
