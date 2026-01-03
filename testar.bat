@echo off
chcp 65001 > nul
echo ====================================
echo    INSTALEAD - Teste de API
echo ====================================
echo.

echo Testando servidor em http://localhost:5000
echo.

powershell -Command "try { $response = Invoke-RestMethod -Uri 'http://localhost:5000/' -Method Get; Write-Host '✓ Servidor online!' -ForegroundColor Green; Write-Host 'Service:' $response.service; Write-Host 'Version:' $response.version } catch { Write-Host '✗ Servidor offline' -ForegroundColor Red; Write-Host 'Execute: python app.py' }"

echo.
pause
