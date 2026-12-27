@echo off
set "DST=%APPDATA%\Adobe\CEP\extensions\com.luigicarmone.intime.cep"
if exist "%DST%" rmdir /s /q "%DST%"
if exist "%APPDATA%\In Time CEP" rmdir /s /q "%APPDATA%\In Time CEP"
rem Other unsigned panels may need this setting: remove it only if the user says so.
choice /c SN /m "Vuoi anche bloccare di nuovo i pannelli non firmati? (N se ne usi altri)"
if errorlevel 2 goto done
reg delete "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /f
reg delete "HKCU\Software\Adobe\CSXS.12" /v PlayerDebugMode /f
:done
echo In Time e' stato tolto.
pause
