// Detalhamento Avançado - Análise de Usuários
let clientId = 1;
let origemChartInstance = null;

async function fetchDetalhamento() {
  try {
    const response = await fetch(
      `/api/mensagens?client_id=${clientId}&limit=200`
    );
    const data = await response.json();

    if (data.success) {
      const mensagens = data.mensagens;
      processarDados(mensagens);
      console.log("✅ Dados de detalhamento carregados");
    }
  } catch (error) {
    console.error("❌ Erro ao carregar detalhamento:", error);
  }
}

function processarDados(mensagens) {
  // Agrupa por usuário
  const userMap = new Map();

  mensagens.forEach((msg) => {
    if (!userMap.has(msg.recipient_id)) {
      userMap.set(msg.recipient_id, {
        recipient_id: msg.recipient_id,
        user_name: msg.user_name,
        is_follower: msg.is_follower,
        follows_back: msg.follows_back,
        ad_source: msg.ad_source,
        message_types: new Set(),
        message_count: 0,
        last_interaction: msg.created_at,
      });
    }

    const user = userMap.get(msg.recipient_id);
    user.message_types.add(msg.message_type);
    user.message_count++;

    // Atualiza última interação
    const msgDate = new Date(msg.created_at.split(" ").reverse().join("-"));
    const lastDate = new Date(
      user.last_interaction.split(" ").reverse().join("-")
    );
    if (msgDate > lastDate) {
      user.last_interaction = msg.created_at;
    }
  });

  const users = Array.from(userMap.values());

  // Atualiza estatísticas
  updateStats(users);

  // Renderiza gráfico de origem
  updateOrigemChart(users);

  // Renderiza tabela
  renderUsersTable(users);
}

function updateStats(users) {
  const totalUsers = users.length;
  const followers = users.filter((u) => u.is_follower).length;
  const fromAds = users.filter(
    (u) => u.ad_source && u.ad_source !== "Tráfego Orgânico"
  ).length;
  const followsBack = users.filter((u) => u.follows_back).length;

  const followersPercent =
    totalUsers > 0 ? ((followers / totalUsers) * 100).toFixed(1) : 0;
  const adsPercent =
    totalUsers > 0 ? ((fromAds / totalUsers) * 100).toFixed(1) : 0;
  const followsBackPercent =
    totalUsers > 0 ? ((followsBack / totalUsers) * 100).toFixed(1) : 0;

  document.getElementById("statTotalUsers").textContent = totalUsers;
  document.getElementById("statFollowers").textContent = followers;
  document.getElementById("statFollowersPercent").textContent =
    followersPercent + "%";
  document.getElementById("statFromAds").textContent = fromAds;
  document.getElementById("statFromAdsPercent").textContent = adsPercent + "%";
  document.getElementById("statFollowsBack").textContent = followsBack;
  document.getElementById("statFollowsBackPercent").textContent =
    followsBackPercent + "%";
}

function updateOrigemChart(users) {
  const ctx = document.getElementById("origemChart");
  if (!ctx) return;

  // Agrupa por origem
  const origemMap = new Map();
  users.forEach((user) => {
    const origem = user.ad_source || "Tráfego Orgânico";
    origemMap.set(origem, (origemMap.get(origem) || 0) + 1);
  });

  // Ordena por quantidade
  const sortedOrigem = Array.from(origemMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8); // Top 8

  const labels = sortedOrigem.map((item) => item[0]);
  const values = sortedOrigem.map((item) => item[1]);

  // Cores para cada origem
  const colors = [
    "#4f7cff",
    "#00d97e",
    "#ff8c42",
    "#7c3aed",
    "#ff4961",
    "#00d4ff",
    "#ffd600",
    "#ff6b9d",
  ];

  if (origemChartInstance) origemChartInstance.destroy();

  origemChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Usuários",
          data: values,
          backgroundColor: colors.slice(0, labels.length),
          borderRadius: 8,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(15, 23, 42, 0.95)",
          padding: 12,
          callbacks: {
            label: (context) => `Usuários: ${context.parsed.y}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: {
            color: "#8b93b0",
            maxRotation: 45,
            minRotation: 45,
          },
        },
        y: {
          grid: { color: "rgba(255, 255, 255, 0.03)", drawBorder: false },
          ticks: {
            color: "#8b93b0",
            precision: 0,
          },
        },
      },
    },
  });
}

function renderUsersTable(users) {
  const tbody = document.getElementById("usersTableBody");
  if (!tbody) return;

  if (users.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 60px; color: #8b93b0;">
          <div style="font-size: 16px;">Nenhum usuário encontrado</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = "";

  // Ordena por última interação (mais recente primeiro)
  users.sort((a, b) => {
    const dateA = new Date(a.last_interaction.split(" ").reverse().join("-"));
    const dateB = new Date(b.last_interaction.split(" ").reverse().join("-"));
    return dateB - dateA;
  });

  users.forEach((user, index) => {
    const tr = document.createElement("tr");

    // Tipos de interação
    const tipos = Array.from(user.message_types)
      .map((type) => {
        if (type === "dm")
          return '<span style="background: #4f7cff20; color: #4f7cff; padding: 2px 8px; border-radius: 8px; font-size: 11px; margin-right: 4px;">DM</span>';
        if (type === "comment")
          return '<span style="background: #00d97e20; color: #00d97e; padding: 2px 8px; border-radius: 8px; font-size: 11px; margin-right: 4px;">Coment</span>';
        if (type === "story_mention")
          return '<span style="background: #ff8c4220; color: #ff8c42; padding: 2px 8px; border-radius: 8px; font-size: 11px;">Story</span>';
        return "";
      })
      .join("");

    // Status seguidor
    const seguidorBadge = user.is_follower
      ? '<span style="color: #00d97e; font-weight: 600;">Sim</span>' 
      : '<span style="color: #8b93b0;">Não</span>';
    
    const segueBadge = user.follows_back 
      ? '<span style="color: #00d97e; font-weight: 600;">Sim</span>' 
      : '<span style="color: #8b93b0;">Não</span>';
    const origemText = user.ad_source
      ? user.ad_source === "Tráfego Orgânico"
          ? '<span style="color: #00d97e;">Orgânico</span>'
          : `<span style="color: #ff8c42;">${user.ad_source}</span>`)
      : '<span style="color: #8b93b0;">Orgânico</span>';

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 36px; height: 36px; background: linear-gradient(135deg, #4f7cff, #7c3aed); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 14px;">
            ${user.user_name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style="font-weight: 500; margin-bottom: 2px;">${
              user.user_name
            }</div>
            <div style="font-size: 11px; color: #8b93b0;">${user.recipient_id.substring(
              0,
              16
            )}...</div>
          </div>
        </div>
      </td>
      <td>${tipos}</td>
      <td>${seguidorBadge}</td>
      <td>${segueBadge}</td>
      <td>${origemText}</td>
      <td style="text-align: center;">
        <span style="background: #4f7cff20; color: #4f7cff; padding: 4px 12px; border-radius: 12px; font-weight: 600;">
          ${user.message_count}
        </span>
      </td>
      <td style="font-size: 13px; color: #8b93b0;">${user.last_interaction}</td>
    `;

    tbody.appendChild(tr);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  console.log("🚀 Inicializando detalhamento avançado...");
  fetchDetalhamento();

  // Auto-refresh a cada 60 segundos
  setInterval(fetchDetalhamento, 60000);
});

window.detalhamentoAPI = {
  refresh: fetchDetalhamento,
  setClientId: (id) => {
    clientId = id;
    fetchDetalhamento();
  },
  openDatePicker: () => {
    const newRange = prompt('Digite o período (ex: Últimos 7 dias, Últimos 30 dias):');
    if (newRange) {
      document.getElementById('dateRangeText').textContent = newRange;
      fetchDetalhamento();
    }
  }
};
