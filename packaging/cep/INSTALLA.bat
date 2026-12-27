@echo off
setlocal
set "SRC=%~dp0com.luigicarmone.intime.cep"
set "DST=%APPDATA%\Adobe\CEP\extensions\com.luigicarmone.intime.cep"
if not exist "%SRC%\CSXS\manifest.xml" (
  echo Non trovo la cartella di In Time.
  echo Prima estrai tutto lo zip: tasto destro, "Estrai tutto". Poi riprova.
  pause
  exit /b 1
)
if exist "%DST%" rmdir /s /q "%DST%"
xcopy "%SRC%" "%DST%\" /E /I /Y /Q
if errorlevel 1 (
  echo Copia non riuscita. Chiudi Premiere e riprova.
  pause
  exit /b 1
)
rem Lets Premiere open panels that are not signed, for this user only.
reg add "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /t REG_SZ /d 1 /f
if errorlevel 1 goto regfail
reg add "HKCU\Software\Adobe\CSXS.12" /v PlayerDebugMode /t REG_SZ /d 1 /f
if errorlevel 1 goto regfail
echo.
echo Fatto. Riapri Premiere: Finestra, Estensioni, In Time.
pause
exit /b 0
:regfail
echo Non riesco a scrivere nel registro: segui i passaggi a mano nel LEGGIMI.
pause
exit /b 1
