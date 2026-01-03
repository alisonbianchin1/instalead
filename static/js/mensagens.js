// Mensagens DM - Página de Visualização
let clientId = 1;
let allMensagens = [];
let filteredMensagens = [];

async function fetchMensagens() {
  try {
    const response = await fetch(
      `/api/mensagens?client_id=${clientId}&limit=100`
    );
    const data = await response.json();

    if (data.success) {
      allMensagens = data.mensagens;
      filteredMensagens = [...allMensagens];
      renderMensagens();
      updateStats();
      console.log("✅ Mensagens carregadas:", data.total);
    }
  } catch (error) {
    console.error("❌ Erro ao carregar mensagens:", error);
    showError();
  }
}

function renderMensagens() {
  const tbody = document.getElementById("mensagensTableBody");
  const countEl = document.getElementById("mensagemCount");

  if (!tbody) return;

  countEl.textContent = filteredMensagens.length;

  if (filteredMensagens.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" style="text-align: center; padding: 60px; color: #8b93b0;">
          <div style="font-size: 16px;">Nenhuma mensagem encontrada</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = "";

  filteredMensagens.forEach((msg, index) => {
    const tr = document.createElement("tr");

    // Tipo de mensagem com badge colorido
    let tipoBadge = "";
    if (msg.message_type === "dm") {
      tipoBadge =
        '<span style="background: #4f7cff20; color: #4f7cff; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">DM</span>';
    } else if (msg.message_type === "comment") {
      tipoBadge =
        '<span style="background: #00d97e20; color: #00d97e; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">Comentário</span>';
    } else if (msg.message_type === "story_mention") {
      tipoBadge =
        '<span style="background: #ff8c4220; color: #ff8c42; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">Story</span>';
    }

    // Status seguidor
    const seguidorIcon = msg.is_follower
      ? '<span style="color: #00d97e; font-size: 18px;">✓</span>'
      : '<span style="color: #8b93b0; font-size: 18px;">✗</span>';

    const segueIcon = msg.follows_back
      ? '<span style="color: #00d97e; font-size: 18px;">✓</span>'
      : '<span style="color: #8b93b0; font-size: 18px;">✗</span>';

    // Origem (anúncio ou orgânico)
    const origem =
      msg.ad_source || '<span style="color: #8b93b0;">Orgânico</span>';

    // Status de envio
    const statusBadge = msg.sent
      ? '<span style="color: #00d97e;">Enviada</span>'
      : '<span style="color: #ff4961;">Erro</span>';

    // Mensagem truncada
    const msgText = msg.message_text
      ? msg.message_text.length > 80
        ? msg.message_text.substring(0, 80) + "..."
        : msg.message_text
      : '<span style="color: #8b93b0;">Sem texto</span>';

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #4f7cff, #7c3aed); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 12px;">
            ${msg.user_name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style="font-weight: 500;">${msg.user_name}</div>
            <div style="font-size: 11px; color: #8b93b0;">${msg.recipient_id.substring(
              0,
              12
            )}...</div>
          </div>
        </div>
      </td>
      <td>${tipoBadge}</td>
      <td style="max-width: 300px;">
        <div style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${
          msg.message_text || ""
        }">
          ${msgText}
        </div>
      </td>
      <td style="text-align: center;">${seguidorIcon}</td>
      <td style="text-align: center;">${segueIcon}</td>
      <td>${origem}</td>
      <td>${statusBadge}</td>
      <td style="font-size: 13px; color: #8b93b0;">${msg.created_at}</td>
    `;

    tbody.appendChild(tr);
  });
}

function updateStats() {
  const enviadas = filteredMensagens.filter((m) => m.sent).length;
  const seguidores = filteredMensagens.filter((m) => m.is_follower).length;
  const anuncios = filteredMensagens.filter(
    (m) => m.ad_source && m.ad_source !== "Tráfego Orgânico"
  ).length;
  const organico = filteredMensagens.filter(
    (m) => !m.ad_source || m.ad_source === "Tráfego Orgânico"
  ).length;

  document.getElementById("statEnviadas").textContent = enviadas;
  document.getElementById("statSeguidores").textContent = seguidores;
  document.getElementById("statAnuncios").textContent = anuncios;
  document.getElementById("statOrganico").textContent = organico;
}

function applyFilters() {
  const filterType = document.getElementById("filterType").value;
  const filterFollower = document.getElementById("filterFollower").value;
  const filterSource = document.getElementById("filterSource").value;

  filteredMensagens = allMensagens.filter((msg) => {
    // Filtro de tipo
    if (filterType && msg.message_type !== filterType) return false;

    // Filtro de seguidor
    if (filterFollower === "true" && !msg.is_follower) return false;
    if (filterFollower === "false" && msg.is_follower) return false;

    // Filtro de origem
    if (
      filterSource === "ad" &&
      (!msg.ad_source || msg.ad_source === "Tráfego Orgânico")
    )
      return false;
    if (
      filterSource === "organic" &&
      msg.ad_source &&
      msg.ad_source !== "Tráfego Orgânico"
    )
      return false;

    return true;
  });

  renderMensagens();
  updateStats();
}

function clearFilters() {
  document.getElementById("filterType").value = "";
  document.getElementById("filterFollower").value = "";
  document.getElementById("filterSource").value = "";

  filteredMensagens = [...allMensagens];
  renderMensagens();
  updateStats();
}

function showError() {
  const tbody = document.getElementById("mensagensTableBody");
  tbody.innerHTML = `
    <tr>
      <td colspan="9" style="text-align: center; padding: 60px; color: #ff4961;">
        <div style="font-size: 16px;">Erro ao carregar mensagens</div>
      </td>
    </tr>
  `;
}

document.addEventListener("DOMContentLoaded", function () {
  console.log("🚀 Inicializando página de mensagens...");
  fetchMensagens();

  // Auto-refresh a cada 30 segundos
  setInterval(fetchMensagens, 30000);
});

window.mensagensAPI = {
  refresh: fetchMensagens,
  applyFilters: applyFilters,
  clearFilters: clearFilters,
  setClientId: (id) => {
    clientId = id;
    fetchMensagens();
  },
  openDatePicker: () => {
    const newRange = prompt(
      "Digite o período (ex: Últimos 7 dias, Últimos 30 dias):"
    );
    if (newRange) {
      document.getElementById("dateRangeText").textContent = newRange;
      fetchMensagens();
    }
  },
};
