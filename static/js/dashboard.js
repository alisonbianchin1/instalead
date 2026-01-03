// Glassmorphism Dashboard - Chart.js Configuration
let clientId = 1;
let mainChartInstance = null;
let genderDonutInstance = null;
let sparklineInstances = {};

Chart.defaults.color = "#8b93b0";
Chart.defaults.borderColor = "rgba(255, 255, 255, 0.05)";
Chart.defaults.font.family =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

async function fetchDashboardData() {
  try {
    const response = await fetch(
      `/api/dashboard/metrics?client_id=${clientId}`
    );
    const data = await response.json();

    if (data.success) {
      updateDashboard(data);
      console.log("✅ Dashboard data loaded successfully");
    }
  } catch (error) {
    console.error("❌ Failed to fetch dashboard data:", error);
  }
}

function updateDashboard(data) {
  updateMetricsCards(data.metrics);
  updateSparklines(data.metrics);
  updateMainChart(data.main_chart);
  updateGenderDonut(data.gender_data);
  updateKeywordsTable(data.keywords);
  updateCampaignsTable(data.campaigns);

  if (data.client && data.client.name) {
    const companyNameEl = document.querySelector(".company-name");
    if (companyNameEl) companyNameEl.textContent = data.client.name;
  }
}

function updateMetricsCards(metrics) {
  const cards = [
    "investimento",
    "conversoes",
    "custo_conversao",
    "cliques",
    "cpc_medio",
  ];
  const metricCards = document.querySelectorAll(".metric-card");

  metricCards.forEach((card, index) => {
    const key = cards[index];
    const metric = metrics[key];

    const valueEl = card.querySelector(".metric-value");
    const changeEl = card.querySelector(".metric-change");

    if (valueEl) {
      if (
        key.includes("investimento") ||
        key.includes("custo") ||
        key.includes("cpc")
      ) {
        valueEl.textContent = `R$ ${metric.value.toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
        })}`;
      } else {
        valueEl.textContent = metric.value.toLocaleString("pt-BR", {
          maximumFractionDigits: 1,
        });
      }
    }

    if (changeEl) {
      const arrow = metric.change >= 0 ? "↑" : "↓";
      changeEl.textContent = `${arrow} ${Math.abs(metric.change)}%`;
      changeEl.className =
        "metric-change " +
        (metric.change > 0
          ? "positive"
          : metric.change < 0
          ? "negative"
          : "neutral");
    }
  });
}

function updateSparklines(metrics) {
  const sparklineData = {
    sparkline1: { color: "#00d97e", data: metrics.investimento.sparkline },
    sparkline2: { color: "#4f7cff", data: metrics.conversoes.sparkline },
    sparkline3: { color: "#ff4961", data: metrics.custo_conversao.sparkline },
    sparkline4: { color: "#ff8c42", data: metrics.cliques.sparkline },
    sparkline5: { color: "#7c3aed", data: metrics.cpc_medio.sparkline },
  };

  Object.keys(sparklineData).forEach((id) => {
    if (sparklineInstances[id]) sparklineInstances[id].destroy();
    sparklineInstances[id] = createSparkline(
      id,
      sparklineData[id].color,
      sparklineData[id].data
    );
  });
}

function createSparkline(canvasId, color, data) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;

  return new Chart(ctx, {
    type: "line",
    data: {
      labels: Array(10).fill(""),
      datasets: [
        {
          data: data,
          borderColor: color,
          borderWidth: 2,
          fill: true,
          backgroundColor: (context) => {
            const ctx = context.chart.ctx;
            const gradient = ctx.createLinearGradient(0, 0, 0, 40);
            gradient.addColorStop(0, `${color}40`);
            gradient.addColorStop(1, `${color}00`);
            return gradient;
          },
          tension: 0.4,
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: { x: { display: false }, y: { display: false } },
    },
  });
}

function updateMainChart(chartData) {
  const ctx = document.getElementById("mainChart");
  if (!ctx) return;

  if (mainChartInstance) mainChartInstance.destroy();

  mainChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: chartData.labels,
      datasets: [
        {
          label: "Investimento",
          data: chartData.datasets.investimento,
          borderColor: "#00d97e",
          backgroundColor: createGradient("#00d97e"),
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: "#00d97e",
          pointBorderColor: "#0a0e27",
          pointBorderWidth: 2,
        },
        {
          label: "Conversões",
          data: chartData.datasets.conversoes,
          borderColor: "#4f7cff",
          backgroundColor: createGradient("#4f7cff"),
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: "#4f7cff",
          pointBorderColor: "#0a0e27",
          pointBorderWidth: 2,
        },
        {
          label: "Custo por Conversão",
          data: chartData.datasets.custo_conversao,
          borderColor: "#ff8c42",
          backgroundColor: createGradient("#ff8c42"),
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: "#ff8c42",
          pointBorderColor: "#0a0e27",
          pointBorderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(15, 23, 42, 0.95)",
          titleColor: "#ffffff",
          bodyColor: "#e8eaed",
          borderColor: "rgba(255, 255, 255, 0.1)",
          borderWidth: 1,
          padding: 12,
        },
      },
      scales: {
        x: {
          grid: { color: "rgba(255, 255, 255, 0.03)", drawBorder: false },
          ticks: { color: "#8b93b0", font: { size: 11 } },
        },
        y: {
          grid: { color: "rgba(255, 255, 255, 0.03)", drawBorder: false },
          ticks: {
            color: "#8b93b0",
            font: { size: 11 },
            callback: (value) => "R$ " + value.toFixed(0),
          },
        },
      },
    },
  });
}

function createGradient(color) {
  return (context) => {
    const ctx = context.chart.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, 280);
    const rgb = color.replace("#", "");
    const r = parseInt(rgb.substr(0, 2), 16);
    const g = parseInt(rgb.substr(2, 2), 16);
    const b = parseInt(rgb.substr(4, 2), 16);
    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.2)`);
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    return gradient;
  };
}

function updateGenderDonut(genderData) {
  const ctx = document.getElementById("genderDonut");
  if (!ctx) return;

  if (genderDonutInstance) genderDonutInstance.destroy();

  genderDonutInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: genderData.labels,
      datasets: [
        {
          data: genderData.values,
          backgroundColor: ["#00d97e", "#4f7cff", "#8b93b0"],
          borderColor: "#0a0e27",
          borderWidth: 3,
          hoverOffset: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "70%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(15, 23, 42, 0.95)",
          callbacks: {
            label: (context) => context.label + ": " + context.parsed + "%",
          },
        },
      },
    },
  });
}

function updateKeywordsTable(keywords) {
  const tableBody = document.querySelector(".keywords-table");
  if (!tableBody) return;

  const header = tableBody.querySelector(".table-header");
  tableBody.innerHTML = "";
  if (header) tableBody.appendChild(header);

  keywords.forEach((item) => {
    const row = document.createElement("div");
    row.className = "table-row";
    row.innerHTML = `<span>${item.keyword}</span><span>${item.cliques}</span><span>${item.conversoes}</span>`;
    tableBody.appendChild(row);
  });
}

function updateCampaignsTable(campaigns) {
  const tbody = document.querySelector(".modern-table tbody");
  if (!tbody) return;

  tbody.innerHTML = "";

  campaigns.forEach((campaign, index) => {
    const tr = document.createElement("tr");
    let indicator = "";
    if (campaign.status === "active")
      indicator = '<span class="campaign-indicator green"></span>';
    if (campaign.status === "warning")
      indicator = '<span class="campaign-indicator yellow"></span>';

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${indicator}${campaign.name}</td>
      <td class="highlight-blue">R$ ${campaign.investimento.toFixed(2)}</td>
      <td>${campaign.conversoes}</td>
      <td>R$ ${campaign.custo_conversao.toFixed(2)}</td>
      <td>${campaign.taxa_conversao}%</td>
    `;
    tbody.appendChild(tr);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  console.log("🚀 Initializing dashboard...");
  fetchDashboardData();
  setInterval(fetchDashboardData, 30000);

  document.querySelectorAll(".glass-card").forEach((card) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(20px)";
    card.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    setTimeout(() => {
      card.style.opacity = "1";
      card.style.transform = "translateY(0)";
    }, 100);
  });
});

window.dashboardAPI = {
  refresh: () => fetchDashboardData(),
  fetchData: fetchDashboardData,
  setClientId: (id) => {
    clientId = id;
    fetchDashboardData();
  },
  copyData: async () => {
    try {
      const response = await fetch(
        `/api/dashboard/metrics?client_id=${clientId}`
      );
      const data = await response.json();
      const text = `RELATÓRIO META ADS\nInvestimento: R$ ${data.metrics.investimento.value.toFixed(
        2
      )}`;
      await navigator.clipboard.writeText(text);
      alert("✅ Dados copiados!");
    } catch (error) {
      alert("❌ Erro ao copiar");
    }
  },
  exportData: async () => {
    try {
      const response = await fetch(
        `/api/dashboard/metrics?client_id=${clientId}`
      );
      const data = await response.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dashboard-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert("❌ Erro ao exportar");
    }
  },
  changeView: (view) => alert(`Visualização: ${view}`),
  openDatePicker: () => alert("Seletor de data em desenvolvimento"),
};
