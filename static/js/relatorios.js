// Relatorios.js

let monthlyChart, responseRateChart;

document.addEventListener("DOMContentLoaded", () => {
  initializeCharts();
  loadReportsData();
  setupExport();
});

function initializeCharts() {
  // Gráfico Mensal
  const monthlyCtx = document.getElementById("monthlyChart");
  if (monthlyCtx) {
    monthlyChart = new Chart(monthlyCtx, {
      type: "bar",
      data: {
        labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"],
        datasets: [
          {
            label: "Mensagens",
            data: [120, 190, 150, 220, 280, 240],
            backgroundColor: "#667eea",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
      },
    });
  }

  // Taxa de Resposta
  const responseCtx = document.getElementById("responseRateChart");
  if (responseCtx) {
    responseRateChart = new Chart(responseCtx, {
      type: "line",
      data: {
        labels: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
        datasets: [
          {
            label: "Taxa %",
            data: [85, 88, 82, 90, 87, 85, 83],
            borderColor: "#10b981",
            backgroundColor: "rgba(16, 185, 129, 0.1)",
            tension: 0.4,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
      },
    });
  }
}

async function loadReportsData() {
  const tbody = document.getElementById("reports-tbody");

  // Dados mockados
  const data = [
    { date: "02/01/2026", sent: 45, received: 38, rate: "84%", webhooks: 52 },
    { date: "01/01/2026", sent: 38, received: 32, rate: "84%", webhooks: 45 },
  ];

  tbody.innerHTML = data
    .map(
      (row) => `
        <tr>
            <td>${row.date}</td>
            <td>${row.sent}</td>
            <td>${row.received}</td>
            <td>${row.rate}</td>
            <td>${row.webhooks}</td>
        </tr>
    `
    )
    .join("");
}

function setupExport() {
  const exportBtn = document.getElementById("export-report");
  exportBtn?.addEventListener("click", () => {
    showToast("Relatório exportado com sucesso!", "success");
  });
}
