@echo off
echo Instalando dependencias do INSTALEAD...
echo.

python.exe -m pip install flask==3.0.0
python.exe -m pip install requests==2.31.0
python.exe -m pip install python-dotenv==1.0.0
python.exe -m pip install APScheduler==3.10.4
python.exe -m pip install gunicorn==21.2.0
python.exe -m pip install SQLAlchemy==1.4.51

echo.
echo Instalacao concluida!
echo.
pause
