# 🎨 Dashboard INSTALEAD - Guia de Uso

## 📊 Dashboard Web Criado!

O dashboard foi instalado com sucesso no sistema INSTALEAD.

---

## 🚀 Como Acessar

### 1. Certifique-se que o servidor está rodando:

```powershell
python app.py
```

### 2. Abra o navegador e acesse:

```
http://localhost:5000/dashboard
```

---

## ✨ Funcionalidades do Dashboard

### 📈 Cards de Estatísticas

- **Total de Mensagens**: Todas as mensagens enviadas
- **Mensagens Hoje**: Contador do dia atual
- **Webhooks Recebidos**: Total de eventos do Instagram
- **Limite Restante**: Quanto você ainda pode enviar hoje

### 📋 Informações do Cliente

- Nome e email
- Instagram Account ID
- Status (Ativo/Inativo)
- Auto-Reply (Ativo/Desativado)
- Limite diário configurado

### 🔑 Palavras-Chave Monitoradas

Visualização de todas as keywords configuradas para resposta automática

### 📊 Barra de Progresso

- Mostra uso do limite diário
- Muda de cor conforme uso:
  - Verde: 0-70%
  - Laranja: 70-90%
  - Vermelho: 90-100%

### 🔄 Atualização Automática

- Dashboard se atualiza a cada 30 segundos
- Mostra horário da última atualização

---

## 🎨 Design

- Interface moderna e responsiva
- Gradiente roxo/azul
- Cards com efeito hover
- Totalmente mobile-friendly

---

## 🔧 Personalização

### Trocar Cliente no Dashboard:

No console do navegador (F12):

```javascript
dashboard.switchClient(2); // Troca para cliente ID 2
```

### Forçar Atualização:

```javascript
dashboard.refresh();
```

### Parar Auto-Refresh:

```javascript
dashboard.stopAutoRefresh();
```

### Reiniciar Auto-Refresh:

```javascript
dashboard.startAutoRefresh();
```

---

## 📱 Screenshots

O dashboard possui:

- Header com nome do cliente e status online
- 4 cards de métricas principais
- Seção de informações detalhadas
- Lista de palavras-chave com tags coloridas
- Barra de progresso visual
- Seção de atividade recente (pronta para expansão)
- Footer com versão do sistema

---

## 🔜 Próximas Melhorias

Funcionalidades que podemos adicionar:

1. **Gráficos**

   - Linha temporal de mensagens
   - Pizza de tipos de interação
   - Barras de horários de pico

2. **Filtros**

   - Por período
   - Por tipo de mensagem
   - Por status

3. **Configurações**

   - Editar keywords
   - Ativar/desativar auto-reply
   - Ajustar limite diário

4. **Chat em Tempo Real**

   - Ver conversas ao vivo
   - Responder manualmente
   - Histórico completo

5. **Multi-Cliente**
   - Seletor de clientes
   - Comparação entre contas
   - Dashboard agregado

---

## 🐛 Resolução de Problemas

### Dashboard não carrega?

1. Verifique se o servidor está rodando
2. Acesse http://localhost:5000/ para confirmar
3. Veja o console do navegador (F12) para erros

### Dados não aparecem?

1. Verifique se há clientes cadastrados
2. Execute: `python manage.py list-clients`
3. Veja os logs do servidor

### Erro CORS?

Se estiver acessando de outro domínio, precisaremos adicionar CORS headers.

---

## 📞 Testando Agora

1. **Pare o servidor** (Ctrl+C no terminal)
2. **Reinicie**: `python app.py`
3. **Abra**: http://localhost:5000/dashboard
4. **Veja suas métricas em tempo real!**

---

**Quer adicionar mais funcionalidades ao dashboard?** 🚀
