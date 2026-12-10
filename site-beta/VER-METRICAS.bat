@echo off
rem Visitas, origem e cliques do site nos ultimos 7 dias (so leitura). Dois cliques.
cd /d "%~dp0"
call npm run metricas
if errorlevel 1 echo Nao consegui ler. Se pedir login, rode: npx wrangler login
pause
