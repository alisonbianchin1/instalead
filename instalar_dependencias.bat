@echo off
chcp 65001 > nul
echo ====================================
echo    INSTALANDO DEPENDENCIAS
echo ====================================
echo.

echo Instalando Flask...
python -m pip install flask==3.0.0

echo Instalando Requests...
python -m pip install requests==2.31.0

echo Instalando SQLAlchemy...
python -m pip install SQLAlchemy==1.4.51

echo Instalando python-dotenv...
python -m pip install python-dotenv==1.0.0

echo Instalando APScheduler...
python -m pip install APScheduler==3.10.4

echo.
echo ====================================
echo    INSTALACAO CONCLUIDA!
echo ====================================
echo.
echo Agora execute: python manage.py init
echo.
pause
