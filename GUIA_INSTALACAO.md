# 🚀 Guia de Instalação e Teste - INSTALEAD

## 📋 Pré-requisitos

### 1. Instalar Python (se não tiver)

**Opção 1 - Download Oficial:**

1. Acesse: https://www.python.org/downloads/
2. Baixe Python 3.8 ou superior
3. **IMPORTANTE:** Marque "Add Python to PATH" durante instalação
4. Instale normalmente

**Opção 2 - Microsoft Store:**

1. Abra a Microsoft Store
2. Procure por "Python 3.11" ou "Python 3.12"
3. Clique em "Obter/Instalar"

**Verificar instalação:**

```powershell
python --version
# ou
py --version
```

Deve mostrar algo como: `Python 3.11.x` ou `Python 3.12.x`

---

## 🔧 Instalação do INSTALEAD

### Passo 1: Instalar Dependências

Abra o PowerShell na pasta do projeto e execute:

```powershell
# Instalar dependências
pip install -r requirements.txt
```

Ou se `pip` não funcionar:

```powershell
python -m pip install -r requirements.txt
# ou
py -m pip install -r requirements.txt
```

**Dependências que serão instaladas:**

- Flask (servidor web)
- Requests (chamadas HTTP)
- SQLAlchemy (banco de dados)
- APScheduler (agendamento)
- python-dotenv (variáveis de ambiente)
- gunicorn (servidor produção)

---

### Passo 2: Inicializar Banco de Dados

```powershell
# Criar banco de dados SQLite
python manage.py init
```

✅ **Resultado esperado:**

```
🔧 Inicializando banco de dados...
✅ Banco de dados criado com sucesso!
```

**Arquivo criado:** `instagram_agent.db` (banco SQLite local)

---

### Passo 3: Adicionar Cliente de Teste

```powershell
python manage.py add-client
```

Você será solicitado a fornecer:

**Para TESTES locais (sem Instagram real):**

```
Nome da empresa: Minha Empresa Teste
Email: teste@instalead.com
Access Token: TEST_TOKEN_123456789
Instagram Account ID: 123456789
Page ID: 987654321
Keywords (separadas por vírgula): preço,orçamento,contato
Limite diário de mensagens (padrão 1000): 1000
```

✅ **Resultado esperado:**

```
✅ Cliente criado com sucesso!
==================================================
ID: 1
Nome: Minha Empresa Teste
Email: teste@instalead.com
Keywords: preço, orçamento, contato

🔑 API Key: sk_xxxxxxxxxxxxx
🔗 Webhook URL: /webhook/xxxxxxxxx
🔐 Verify Token: xxxxxxxxx
==================================================
```

**⚠️ IMPORTANTE:** Guarde a API Key e o Webhook URL!

---

### Passo 4: Iniciar Servidor

```powershell
python app.py
```

✅ **Resultado esperado:**

```
✅ Sistema multi-tenant inicializado
🚀 Iniciando servidor multi-tenant na porta 5000
 * Running on http://0.0.0.0:5000
```

O servidor estará rodando em: **http://localhost:5000**

---

## 🧪 Testando o Sistema

### Teste 1: Verificar Status do Servidor

**No navegador, acesse:**

```
http://localhost:5000/
```

**Ou via PowerShell (em outro terminal):**

```powershell
curl http://localhost:5000/
```

**Resposta esperada:**

```json
{
  "status": "online",
  "service": "Instagram Agent Multi-Tenant",
  "version": "2.0.0",
  "features": [...]
}
```

---

### Teste 2: Listar Clientes (API)

```powershell
curl http://localhost:5000/api/clients
```

**Resposta esperada:**

```json
[
  {
    "id": 1,
    "name": "Minha Empresa Teste",
    "email": "teste@instalead.com",
    "active": true,
    ...
  }
]
```

---

### Teste 3: Ver Estatísticas

**Via CLI:**

```powershell
python manage.py stats
# Digite o ID do cliente: 1
```

**Via API:**

```powershell
curl http://localhost:5000/api/clients/1/stats
```

---

### Teste 4: Health Check

```powershell
curl http://localhost:5000/api/health
```

**Resposta esperada:**

```json
{
  "status": "healthy",
  "total_clients": 1,
  "active_clients": 1
}
```

---

### Teste 5: Enviar Mensagem (Com API Key)

```powershell
curl -X POST http://localhost:5000/api/send-message `
  -H "X-API-Key: sk_sua_api_key_aqui" `
  -H "Content-Type: application/json" `
  -d '{\"recipient_id\": \"123\", \"message\": \"Olá teste!\"}'
```

**⚠️ Nota:** Este teste falhará sem credenciais reais do Instagram, mas validará a autenticação.

---

## 📊 Comandos CLI Úteis

```powershell
# Listar todos os clientes
python manage.py list-clients

# Ver estatísticas de um cliente
python manage.py stats

# Desativar cliente
python manage.py deactivate

# Resetar banco (CUIDADO - apaga tudo!)
python manage.py reset
```

---

## 🔍 Verificar se está tudo OK

### ✅ Checklist de Funcionamento

- [ ] Python instalado e no PATH
- [ ] Dependências instaladas (`pip list` mostra Flask, SQLAlchemy, etc)
- [ ] Banco de dados criado (`instagram_agent.db` existe)
- [ ] Pelo menos 1 cliente cadastrado
- [ ] Servidor rodando na porta 5000
- [ ] Rota `/` responde com status "online"
- [ ] API `/api/clients` lista clientes
- [ ] Health check retorna "healthy"

---

## 🐛 Resolução de Problemas Comuns

### Erro: "Python não encontrado"

**Solução:** Instale Python e adicione ao PATH

### Erro: "No module named 'flask'"

**Solução:**

```powershell
pip install -r requirements.txt
```

### Erro: "Port 5000 already in use"

**Solução:** Mude a porta no arquivo ou mate o processo:

```powershell
# Listar processos na porta 5000
netstat -ano | findstr :5000

# Matar processo (substitua PID)
taskkill /PID <numero_do_pid> /F
```

### Erro: "sqlite3.OperationalError"

**Solução:** Delete `instagram_agent.db` e rode `python manage.py init` novamente

---

## 🎯 Próximo Passo: Integrar Instagram Real

Para conectar com Instagram de verdade, você precisará:

1. **Facebook Developer App**

   - Criar app em: https://developers.facebook.com/
   - Configurar Instagram Graph API
   - Obter Access Token de longa duração

2. **Configurar Webhook**

   - URL pública (usar ngrok para testes)
   - Configurar no Facebook App

3. **Substituir credenciais de teste**
   - Editar cliente com tokens reais
   - Configurar keywords reais

---

## 📞 Suporte

Se algo não funcionar:

1. Verifique os logs no terminal
2. Confira se todas as dependências foram instaladas
3. Teste cada endpoint individualmente
4. Veja o arquivo `instagram_agent.db` foi criado

**Logs detalhados:** O servidor mostra todas as operações no console.
