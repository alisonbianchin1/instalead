# 🚀 Início Rápido - INSTALEAD

## ⚡ Configure em 3 minutos

### Passo 1: Inicializar Sistema

Clique duas vezes em: **`iniciar.bat`**

Ou execute no PowerShell:

```powershell
cd "c:\Users\PC GAMER\Desktop\testeapi-main"
python manage.py init
```

---

### Passo 2: Criar Cliente de Teste

```powershell
python manage.py add-client
```

**Preencha assim:**

```
Nome da empresa: Minha Empresa
Email: contato@minhaempresa.com
Access Token: TEST_TOKEN_12345
Instagram Account ID: 123456789
Page ID: 987654321
Keywords: preço,orcamento,contato,info
Limite diário: 1000
```

💾 **Guarde a API Key e Webhook URL que aparecerem!**

---

### Passo 3: Iniciar Servidor

```powershell
python app.py
```

**Deve aparecer:**

```
✅ Sistema multi-tenant inicializado
🚀 Iniciando servidor na porta 5000
 * Running on http://0.0.0.0:5000
```

⚠️ **Deixe este terminal aberto!**

---

### Passo 4: Testar (Novo Terminal)

**Abra OUTRO PowerShell** e execute:

**Teste 1 - Status:**

```powershell
curl http://localhost:5000/
```

**Teste 2 - Listar clientes:**

```powershell
curl http://localhost:5000/api/clients
```

**Teste 3 - Ver estatísticas:**

```powershell
curl http://localhost:5000/api/clients/1/stats
```

**Teste 4 - Health check:**

```powershell
curl http://localhost:5000/api/health
```

---

## 🧪 Teste Completo (Script Automático)

Clique duas vezes em: **`testar.bat`**

---

## 📋 Comandos Úteis

```powershell
# Ver todos os clientes
python manage.py list-clients

# Ver estatísticas de um cliente
python manage.py stats
# (Digite o ID quando pedir)

# Adicionar mais clientes
python manage.py add-client

# Parar servidor
# Ctrl + C no terminal do servidor
```

---

## 🎯 Testando Respostas Automáticas (Local)

O sistema está pronto para receber webhooks do Instagram!

**Para testar localmente sem Instagram:**

1. Simule um webhook POST para:

   ```
   POST http://localhost:5000/webhook/SEU_VERIFY_TOKEN
   ```

2. Use Postman/Insomnia ou PowerShell:

   ```powershell
   $body = @{
       entry = @(
           @{
               messaging = @(
                   @{
                       sender = @{ id = "123456" }
                       message = @{ text = "Olá, qual o preço?" }
                   }
               )
           }
       )
   } | ConvertTo-Json -Depth 10

   Invoke-RestMethod -Uri "http://localhost:5000/webhook/SEU_VERIFY_TOKEN" -Method Post -Body $body -ContentType "application/json"
   ```

---

## ✅ Checklist de Funcionamento

- [ ] Banco criado (arquivo `instagram_agent.db` existe)
- [ ] Cliente cadastrado
- [ ] Servidor rodando na porta 5000
- [ ] `/` retorna `{"status": "online"}`
- [ ] `/api/clients` mostra seu cliente
- [ ] `/api/health` retorna `{"status": "healthy"}`

---

## 🚀 Próximo: Conectar Instagram Real

Para conectar com Instagram de verdade:

1. Criar Facebook App em developers.facebook.com
2. Configurar Instagram Graph API
3. Obter Access Token de longa duração
4. Configurar webhook público (usar ngrok para testes)
5. Atualizar cliente com credenciais reais

**Quer ajuda com isso depois?** 😊
