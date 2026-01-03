@echo off
chcp 65001 > nul
echo ====================================
echo    INSTALEAD - Iniciando Sistema
echo ====================================
echo.

echo [1/4] Verificando Python...
python --version
if %errorlevel% neq 0 (
    echo ERRO: Python não encontrado!
    pause
    exit /b 1
)
echo.

echo [2/4] Inicializando banco de dados...
python manage.py init
echo.

echo [3/4] Pronto para criar cliente!
echo Execute: python manage.py add-client
echo.

echo [4/4] Para iniciar servidor:
echo Execute: python app.py
echo.
echo ====================================
echo    Configuracao concluida!
echo ====================================
pause
