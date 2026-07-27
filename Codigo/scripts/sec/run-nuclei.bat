@echo off
SETLOCAL ENABLEDELAYEDEXPANSION

REM =====================================================
REM Configuracao
REM =====================================================
SET SCRIPT_DIR=%~dp0
SET OUTPUT_DIR=%SCRIPT_DIR%..\..\..\Documentacao\security\nuclei
SET TARGET_BACK=http://host.docker.internal:8080
SET TARGET_FRONT=http://host.docker.internal:5173

REM =====================================================
REM Geracao de timestamp
REM =====================================================
FOR /F "usebackq" %%i IN (`powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"`) DO SET TIMESTAMP=%%i

IF NOT EXIST "%OUTPUT_DIR%" MKDIR "%OUTPUT_DIR%"

ECHO.
ECHO =====================================
ECHO NUCLEI SECURITY SCAN
ECHO =====================================
ECHO.

REM =====================================================
REM Verificar se os targets estao no ar antes de escanear
REM =====================================================
ECHO [1/3] Verificando targets...

powershell -NoProfile -Command "try { $t = New-Object Net.Sockets.TcpClient; $t.Connect('localhost', 8080); $t.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
IF ERRORLEVEL 1 (
    ECHO.
    ECHO ERRO: Backend ^(localhost:8080^) nao esta respondendo.
    ECHO Suba a aplicacao antes de executar este script.
    EXIT /B 1
)
ECHO   [OK] Backend ^(localhost:8080^)

powershell -NoProfile -Command "try { $t = New-Object Net.Sockets.TcpClient; $t.Connect('localhost', 5173); $t.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
IF ERRORLEVEL 1 (
    ECHO.
    ECHO ERRO: Frontend ^(localhost:5173^) nao esta respondendo.
    ECHO Suba a aplicacao antes de executar este script.
    EXIT /B 1
)
ECHO   [OK] Frontend ^(localhost:5173^)

REM =====================================================
REM Scan do backend
REM =====================================================
ECHO.
ECHO [2/3] Executando scan no backend...

docker run --rm ^
  --add-host=host.docker.internal:host-gateway ^
  -v "%OUTPUT_DIR%:/results" ^
  projectdiscovery/nuclei ^
  -u %TARGET_BACK% ^
  -as ^
  -severity medium,high,critical ^
  -json-export /results/nuclei-report-back-%TIMESTAMP%.json

SET NUCLEI_EXIT=%ERRORLEVEL%
IF %NUCLEI_EXIT% GEQ 2 (
    ECHO AVISO: Nuclei retornou erro de execucao no backend ^(exit code %NUCLEI_EXIT%^).
) ELSE (
    ECHO Relatorio backend: %OUTPUT_DIR%\nuclei-report-back-%TIMESTAMP%.json
)

REM =====================================================
REM Scan do frontend
REM =====================================================
ECHO.
ECHO [3/3] Executando scan no frontend...

docker run --rm ^
  --add-host=host.docker.internal:host-gateway ^
  -v "%OUTPUT_DIR%:/results" ^
  projectdiscovery/nuclei ^
  -u %TARGET_FRONT% ^
  -t http/misconfiguration,http/exposures,http/vulnerabilities ^
  -severity medium,high,critical ^
  -json-export /results/nuclei-report-front-%TIMESTAMP%.json

SET NUCLEI_EXIT=%ERRORLEVEL%
IF %NUCLEI_EXIT% GEQ 2 (
    ECHO AVISO: Nuclei retornou erro de execucao no frontend ^(exit code %NUCLEI_EXIT%^).
) ELSE (
    ECHO Relatorio frontend: %OUTPUT_DIR%\nuclei-report-front-%TIMESTAMP%.json
)

ECHO.
ECHO =====================================
ECHO PROCESSO FINALIZADO
ECHO =====================================
ECHO.
PAUSE