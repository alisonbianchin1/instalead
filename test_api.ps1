# Script de Teste - INSTALEAD API
# Execute este script para testar todas as rotas da API

Write-Host "🧪 Testando API do INSTALEAD" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

$BASE_URL = "http://localhost:5000"

# Teste 1: Status do servidor
Write-Host "📡 Teste 1: Verificando status do servidor..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/" -Method Get
    Write-Host "✅ Servidor online!" -ForegroundColor Green
    Write-Host "   Service: $($response.service)" -ForegroundColor Gray
    Write-Host "   Version: $($response.version)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Servidor offline ou não respondendo" -ForegroundColor Red
    Write-Host "   Certifique-se que rodou: python app.py" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Teste 2: Health Check
Write-Host "🏥 Teste 2: Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$BASE_URL/api/health" -Method Get
    Write-Host "✅ Sistema saudável!" -ForegroundColor Green
    Write-Host "   Total de clientes: $($health.total_clients)" -ForegroundColor Gray
    Write-Host "   Clientes ativos: $($health.active_clients)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Erro no health check" -ForegroundColor Red
}

Write-Host ""

# Teste 3: Listar clientes
Write-Host "👥 Teste 3: Listando clientes..." -ForegroundColor Yellow
try {
    $clients = Invoke-RestMethod -Uri "$BASE_URL/api/clients" -Method Get
    
    if ($clients.Count -eq 0) {
        Write-Host "⚠️  Nenhum cliente cadastrado" -ForegroundColor Yellow
        Write-Host "   Execute: python manage.py add-client" -ForegroundColor Yellow
    } else {
        Write-Host "✅ $($clients.Count) cliente(s) encontrado(s)" -ForegroundColor Green
        foreach ($client in $clients) {
            Write-Host ""
            Write-Host "   Cliente ID: $($client.id)" -ForegroundColor Cyan
            Write-Host "   Nome: $($client.name)" -ForegroundColor Gray
            Write-Host "   Email: $($client.email)" -ForegroundColor Gray
            Write-Host "   Ativo: $($client.active)" -ForegroundColor Gray
            Write-Host "   Mensagens hoje: $($client.messages_sent_today)/$($client.daily_message_limit)" -ForegroundColor Gray
        }
    }
} catch {
    Write-Host "❌ Erro ao listar clientes" -ForegroundColor Red
}

Write-Host ""

# Teste 4: Estatísticas (se houver clientes)
Write-Host "📊 Teste 4: Verificando estatísticas..." -ForegroundColor Yellow
try {
    $clients = Invoke-RestMethod -Uri "$BASE_URL/api/clients" -Method Get
    
    if ($clients.Count -gt 0) {
        $clientId = $clients[0].id
        $stats = Invoke-RestMethod -Uri "$BASE_URL/api/clients/$clientId/stats" -Method Get
        
        Write-Host "✅ Estatísticas do cliente $clientId" -ForegroundColor Green
        Write-Host "   Nome: $($stats.name)" -ForegroundColor Gray
        Write-Host "   Total de mensagens: $($stats.total_messages)" -ForegroundColor Gray
        Write-Host "   Mensagens hoje: $($stats.messages_today)" -ForegroundColor Gray
        Write-Host "   Webhooks recebidos: $($stats.webhooks_received)" -ForegroundColor Gray
        Write-Host "   Limite restante: $($stats.limit_remaining)" -ForegroundColor Gray
    } else {
        Write-Host "⚠️  Sem clientes para estatísticas" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Erro ao buscar estatísticas" -ForegroundColor Red
}

Write-Host ""
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "✅ Testes concluídos!" -ForegroundColor Green
Write-Host ""
Write-Host "💡 Para adicionar um cliente:" -ForegroundColor Cyan
Write-Host "   python manage.py add-client" -ForegroundColor White
Write-Host ""
Write-Host "💡 Para ver todos os comandos:" -ForegroundColor Cyan
Write-Host "   python manage.py" -ForegroundColor White
Write-Host ""
