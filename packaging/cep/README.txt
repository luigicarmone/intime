IN TIME FOR PREMIERE 2025 (Windows)
For those who can't update Premiere. Creative Cloud isn't needed.
Works from 25.0 on. You don't need the .ccx file: you can delete it.

This is a trial version: use a COPY of your project and save before moving
the cuts.

Guide: https://luigicarmone.com/in-time?lang=en


INSTALL

1. Right-click the zip > "Extract All".
2. Close Premiere.
3. Double-click "Install In Time.bat". If Windows warns that the file is
   unknown: "More info" > "Run anyway".
4. Open Premiere and a project with a sequence, then go to
   Window > Extensions > In Time

"Install In Time.bat" copies In Time's folder among Adobe's extensions and
turns on a setting (PlayerDebugMode) that lets Premiere open unsigned panels:
it applies to all of them, so only install the ones you trust.
"Uninstall In Time.bat" removes everything.


BY HAND, IF THE .BAT DOESN'T WORK

1. Press Win+R, type  %APPDATA%\Adobe  and press Enter. Go into CEP and then
   extensions (create them if they don't exist).
2. Copy the folder com.luigicarmone.intime.cep there
3. Open "cmd" from the Start menu and paste this line:
   reg add HKCU\Software\Adobe\CSXS.12 /v PlayerDebugMode /t REG_SZ /d 1 /f
4. Open Premiere again.


USE IT

1. Put the song on an audio track (WAV, AIFF, MP3 or M4A). In Time listens to
   it and finds the beats on its own.
2. You see one off-beat cut at a time. "Move to the beat" fixes that one,
   "Move them all" fixes them all. Start with ONE and check that it's right.
3. If you change the edit, move the mouse over the panel: it refreshes.
4. To undo: click the timeline and press Ctrl+Z several times.
Some videos have no preview in the panel: everything else works the same.
When a new version is out, a strip appears at the top: press "Update now".
There's no zip to download again.


IF SOMETHING GOES WRONG

Send a screenshot, your Premiere version (Help > About) and the text you copy
with Settings > Copy technical report.
