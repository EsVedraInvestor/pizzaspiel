# Pizza Belegen Spiel 🍕

## Musik funktioniert nicht? Hier sind die Lösungen:

### Option 1: Lokalen Server starten (Empfohlen)
```bash
cd /Users/michaelrausch/dev-projects/Pizzaspiel
python3 server.py
```
Dann öffne: http://localhost:8000

### Option 2: Direktes Öffnen
Wenn du die index.html direkt öffnest (file://), könnte es CORS-Probleme geben.

### Debugging:
1. Öffne die Browser-Konsole (F12)
2. Schaue nach Fehlermeldungen
3. Die Musik sollte automatisch starten, wenn du das erste Mal klickst
4. Der Button zeigt an:
   - "🎵 Musik An" = Musik ist aus
   - "🎵 Musik Aus" = Musik läuft
   - "⚠️ Musik Fehler" = Ladefehler

### Bekannte Probleme:
- Chrome/Safari blockieren manchmal Autoplay
- file:// Protokoll kann Probleme mit MP3s verursachen
- Lösung: Verwende den Python-Server (Option 1)