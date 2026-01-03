// Configurações do Instagram

const clientId = localStorage.getItem("client_id") || "1";

// Carregar configurações ao iniciar
document.addEventListener("DOMContentLoaded", function () {
  carregarConfiguracoes();
  carregarKeywords();
  carregarAutoReply();
  gerarWebhookUrl();
});

// Carregar configurações salvas
async function carregarConfiguracoes() {
  try {
    const response = await fetch(`/api/client/${clientId}/config`);
    const config = await response.json();

    if (config.access_token) {
      document.getElementById("accessToken").value = config.access_token;
    }
    if (config.instagram_account_id) {
      document.getElementById("instagramAccountId").value =
        config.instagram_account_id;
    }
    if (config.page_id) {
      document.getElementById("pageId").value = config.page_id;
    }

    // Atualizar status da conexão
    if (config.access_token && config.instagram_account_id) {
      updateConnectionStatus(true);
    }
  } catch (error) {
    console.error("Erro ao carregar configurações:", error);
  }
}

// Carregar palavras-chave
async function carregarKeywords() {
  try {
    const response = await fetch(`/api/client/${clientId}/keywords`);
    const data = await response.json();

    if (data.keywords && data.keywords.length > 0) {
      document.getElementById("keywords").value = data.keywords.join(", ");
    }
  } catch (error) {
    console.error("Erro ao carregar keywords:", error);
  }
}

// Carregar configuração de auto-reply
async function carregarAutoReply() {
  try {
    const response = await fetch(`/api/client/${clientId}/auto-reply`);
    const data = await response.json();

    document.getElementById("autoReplyToggle").checked = data.enabled !== false;

    if (data.default_message) {
      document.getElementById("defaultMessage").value = data.default_message;
    }
  } catch (error) {
    console.error("Erro ao carregar auto-reply:", error);
  }
}

// Salvar credenciais
document
  .getElementById("credentialsForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const formData = {
      access_token: document.getElementById("accessToken").value,
      instagram_account_id: document.getElementById("instagramAccountId").value,
      page_id: document.getElementById("pageId").value,
    };

    try {
      const response = await fetch(`/api/client/${clientId}/config`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("Configurações salvas com sucesso!");
        updateConnectionStatus(true);
      } else {
        alert("Erro ao salvar configurações");
      }
    } catch (error) {
      console.error("Erro:", error);
      alert("Erro ao salvar configurações");
    }
  });

// Salvar palavras-chave
async function salvarKeywords() {
  const keywordsText = document.getElementById("keywords").value;
  const keywords = keywordsText
    .split(",")
    .map((k) => k.trim())
    .filter((k) => k.length > 0);

  try {
    const response = await fetch(`/api/client/${clientId}/keywords`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ keywords }),
    });

    if (response.ok) {
      alert("Palavras-chave salvas com sucesso!");
    } else {
      alert("Erro ao salvar palavras-chave");
    }
  } catch (error) {
    console.error("Erro:", error);
    alert("Erro ao salvar palavras-chave");
  }
}

// Salvar mensagem padrão
async function salvarMensagemPadrao() {
  const enabled = document.getElementById("autoReplyToggle").checked;
  const defaultMessage = document.getElementById("defaultMessage").value;

  try {
    const response = await fetch(`/api/client/${clientId}/auto-reply`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        enabled,
        default_message: defaultMessage,
      }),
    });

    if (response.ok) {
      alert("Configuração de resposta automática salva!");
    } else {
      alert("Erro ao salvar configuração");
    }
  } catch (error) {
    console.error("Erro:", error);
    alert("Erro ao salvar configuração");
  }
}

// Testar conexão
async function testarConexao() {
  const accessToken = document.getElementById("accessToken").value;
  const accountId = document.getElementById("instagramAccountId").value;

  if (!accessToken || !accountId) {
    alert("Preencha o Access Token e o Instagram Account ID primeiro");
    return;
  }

  try {
    const response = await fetch("/api/instagram/test-connection", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        access_token: accessToken,
        instagram_account_id: accountId,
      }),
    });

    const result = await response.json();

    if (result.success) {
      updateConnectionStatus(true);
      alert(
        `Conexão bem-sucedida!\n\nConta: ${result.username}\nSeguidores: ${result.followers_count}`
      );
    } else {
      updateConnectionStatus(false);
      alert(`Erro na conexão: ${result.message}`);
    }
  } catch (error) {
    console.error("Erro:", error);
    updateConnectionStatus(false);
    alert("Erro ao testar conexão");
  }
}

// Gerar URL do webhook
function gerarWebhookUrl() {
  const baseUrl = window.location.origin;
  const webhookUrl = `${baseUrl}/webhook/instagram`;
  document.getElementById("webhookUrl").textContent = webhookUrl;
}

// Copiar webhook URL
function copiarWebhook() {
  const webhookText = document.getElementById("webhookUrl").textContent;
  navigator.clipboard
    .writeText(webhookText)
    .then(() => {
      alert("URL copiada para a área de transferência!");
    })
    .catch((err) => {
      console.error("Erro ao copiar:", err);
    });
}

// Atualizar indicador de status
function updateConnectionStatus(connected) {
  const statusBadge = document.getElementById("connectionStatus");
  const statusText = document.getElementById("statusText");

  if (connected) {
    statusBadge.classList.remove("disconnected");
    statusBadge.classList.add("connected");
    statusText.textContent = "Conectado";
  } else {
    statusBadge.classList.remove("connected");
    statusBadge.classList.add("disconnected");
    statusText.textContent = "Desconectado";
  }
}
