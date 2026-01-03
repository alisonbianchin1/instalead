# Script para instalar dependencias usando Python da Microsoft Store
# Execute este script para configurar o projeto

Write-Host "Configurando Python do projeto..." -ForegroundColor Cyan
Write-Host ""

# Usar py launcher que funciona melhor com Microsoft Store Python
Write-Host "Testando Python..." -ForegroundColor Yellow
py --version

Write-Host ""
Write-Host "Instalando dependencias..." -ForegroundColor Yellow
py -m pip install -r requirements.txt

Write-Host ""
Write-Host "Pronto para usar!" -ForegroundColor Green
