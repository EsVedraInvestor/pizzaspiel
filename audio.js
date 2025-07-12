class AudioManager {
    constructor() {
        this.audioContext = null;
        this.musicGainNode = null;
        this.effectsGainNode = null;
        this.isPlaying = false;
        this.backgroundMusic = null;
        this.musicSource = null;
        
        this.initAudio();
    }
    
    initAudio() {
        try {
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            // AudioContext wird erst bei User-Interaktion erstellt
            this.audioContext = null;
            this.musicGainNode = null;
            this.effectsGainNode = null;
            
        } catch (e) {
            console.log('Web Audio API nicht unterstützt');
        }
    }
    
    ensureAudioContext() {
        if (!this.audioContext) {
            this.audioContext = new AudioContext();
            
            // Music volume control
            this.musicGainNode = this.audioContext.createGain();
            this.musicGainNode.gain.value = 0.3; // Etwas lauter für MP3
            this.musicGainNode.connect(this.audioContext.destination);
            
            // Effects volume control
            this.effectsGainNode = this.audioContext.createGain();
            this.effectsGainNode.gain.value = 0.3;
            this.effectsGainNode.connect(this.audioContext.destination);
            
            // Lade die Hintergrundmusik
            this.loadBackgroundMusic();
        }
        
        return this.audioContext;
    }
    
    loadBackgroundMusic() {
        if (!this.audioContext) return;
        
        // Versuche verschiedene Pfade für bessere Kompatibilität
        const musicPaths = [
            'pizza-music.mp3',
            './pizza-music.mp3',
            'file://' + window.location.pathname.replace(/[^\/]*$/, '') + 'pizza-music.mp3'
        ];
        
        const tryLoadMusic = (pathIndex = 0) => {
            if (pathIndex >= musicPaths.length) {
                console.error('Musik konnte von keinem Pfad geladen werden');
                window.dispatchEvent(new CustomEvent('musicLoadError', { 
                    detail: new Error('Alle Musikpfade fehlgeschlagen') 
                }));
                return;
            }
            
            const currentPath = musicPaths[pathIndex];
            console.log(`Versuche Musik zu laden von: ${currentPath}`);
            
            fetch(currentPath)
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    return response.arrayBuffer();
                })
                .then(data => this.audioContext.decodeAudioData(data))
                .then(buffer => {
                    this.backgroundMusic = buffer;
                    console.log('Musik erfolgreich geladen von:', currentPath);
                    // Dispatch custom event when music is loaded
                    window.dispatchEvent(new CustomEvent('musicLoaded'));
                })
                .catch(error => {
                    console.warn(`Fehler beim Laden von ${currentPath}:`, error.message);
                    // Versuche nächsten Pfad
                    tryLoadMusic(pathIndex + 1);
                });
        };
        
        tryLoadMusic();
    }
    
    startMusic() {
        // Stelle sicher, dass AudioContext existiert
        this.ensureAudioContext();
        
        if (!this.audioContext) {
            console.error('AudioContext konnte nicht erstellt werden');
            return false;
        }
        
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume().then(() => {
                console.log('AudioContext resumed');
            });
        }
        
        if (!this.backgroundMusic) {
            console.warn('Musik noch nicht geladen. Bitte warten...');
            // Versuche zu laden, falls noch nicht geschehen
            if (this.audioContext) {
                this.loadBackgroundMusic();
            }
            return false;
        }
        
        if (!this.isPlaying && this.backgroundMusic) {
            this.isPlaying = true;
            this.playBackgroundMusic();
            return true;
        }
        
        return false;
    }
    
    playBackgroundMusic() {
        if (this.musicSource) {
            this.musicSource.stop();
        }
        
        this.musicSource = this.audioContext.createBufferSource();
        this.musicSource.buffer = this.backgroundMusic;
        this.musicSource.loop = true; // Loop die Musik
        this.musicSource.connect(this.musicGainNode);
        
        this.musicSource.start(0);
        
        // Bei Ende neu starten (für den Fall, dass loop nicht funktioniert)
        this.musicSource.onended = () => {
            if (this.isPlaying) {
                this.playBackgroundMusic();
            }
        };
    }
    
    stopMusic() {
        this.isPlaying = false;
        if (this.musicSource) {
            this.musicSource.stop();
            this.musicSource = null;
        }
    }
    
    // FM Synthese Code auskommentiert, da wir jetzt MP3 verwenden
    /*
    playC64Music() {
        if (!this.audioContext || !this.isPlaying) return;
        
        const tempo = 128; // BPM für italienische Musik
        const stepTime = (60 / tempo) / 4; // 16tel Noten
        
        // Italienisch-inspirierte Melodie mit FM Synthese
        const patterns = {
            melody: [
                // Phrase 1 - Am - F - G - C (klassische italienische Progression)
                {note: 'E5', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'C5', steps: [0,0,1,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'A4', steps: [0,0,0,0, 1,0,1,0, 0,0,0,0, 0,0,0,0]},
                {note: 'G4', steps: [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]},
                {note: 'F4', steps: [0,0,0,0, 0,0,0,0, 0,0,1,0, 1,0,0,0]},
                {note: 'E4', steps: [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,1,0]},
                // Phrase 2
                {note: 'D5', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'C5', steps: [0,0,1,0, 1,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'B4', steps: [0,0,0,0, 0,0,1,0, 0,0,0,0, 0,0,0,0]},
                {note: 'A4', steps: [0,0,0,0, 0,0,0,0, 1,0,1,0, 0,0,0,0]},
                {note: 'G4', steps: [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,1,0]},
            ],
            bass: [
                // Smooth walking bass line
                {note: 'A2', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'E3', steps: [0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'F2', steps: [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]},
                {note: 'C3', steps: [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0]},
                {note: 'G2', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'D3', steps: [0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'C3', steps: [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]},
                {note: 'G2', steps: [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0]},
            ],
            harmony: [
                // Lush harmony pads - Am chord
                {note: 'A3', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'C4', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'E4', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                // F chord
                {note: 'F3', steps: [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]},
                {note: 'A3', steps: [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]},
                {note: 'C4', steps: [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]},
                // G chord
                {note: 'G3', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'B3', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                {note: 'D4', steps: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]},
                // C chord
                {note: 'C4', steps: [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0]},
                {note: 'E4', steps: [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0]},
                {note: 'G4', steps: [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0]},
            ]
        };
        
        // Sequencer
        this.sequencerInterval = setInterval(() => {
            if (!this.isPlaying) return;
            
            const stepIndex = this.currentStep % 16;
            const measureIndex = Math.floor(this.currentStep / 16) % 4;
            
            // Melodie mit FM Synthese
            patterns.melody.forEach(pattern => {
                if (pattern.steps[stepIndex]) {
                    this.playFMNote(pattern.note, 0.15, 0.4, 'melody');
                }
            });
            
            // Bass mit FM Synthese
            patterns.bass.forEach(pattern => {
                if (pattern.steps[stepIndex]) {
                    this.playFMNote(pattern.note, 0.2, 0.6, 'bass');
                }
            });
            
            // Harmony Pads mit FM Synthese
            patterns.harmony.forEach(pattern => {
                if (pattern.steps[stepIndex]) {
                    this.playFMNote(pattern.note, 0.08, 1.0, 'pad');
                }
            });
            
            this.currentStep++;
            if (this.currentStep >= 64) { // 4 Takte à 16 Steps
                this.currentStep = 0;
            }
            
        }, stepTime * 1000);
    }
    
    playFMNote(note, volume, duration, type) {
        const frequencies = {
            'F2': 87.31, 'G2': 98.00, 'A2': 110.00, 'B2': 123.47, 'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00,
            'A3': 220.00, 'B3': 246.94, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00,
            'A4': 440.00, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99
        };
        
        const now = this.audioContext.currentTime;
        const carrierFreq = frequencies[note] || 440;
        
        // FM Synthesis Setup
        const carrier = this.audioContext.createOscillator();
        const modulator = this.audioContext.createOscillator();
        const modulatorGain = this.audioContext.createGain();
        const carrierGain = this.audioContext.createGain();
        
        // FM Parameters based on instrument type
        let modFreqRatio, modIndex, filterFreq;
        switch(type) {
            case 'melody':
                modFreqRatio = 2; // Harmonic ratio
                modIndex = 3; // Modulation depth
                filterFreq = 3000;
                break;
            case 'bass':
                modFreqRatio = 0.5;
                modIndex = 2;
                filterFreq = 1000;
                break;
            case 'pad':
                modFreqRatio = 3.5;
                modIndex = 1.5;
                filterFreq = 2000;
                break;
        }
        
        // Filter for warmth
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = filterFreq;
        filter.Q.value = 2;
        
        // Connect FM synthesis chain
        modulator.frequency.value = carrierFreq * modFreqRatio;
        modulatorGain.gain.value = carrierFreq * modIndex;
        
        modulator.connect(modulatorGain);
        modulatorGain.connect(carrier.frequency);
        carrier.connect(filter);
        filter.connect(carrierGain);
        carrierGain.connect(this.musicGainNode);
        
        // Vibrato for melody
        if (type === 'melody') {
            const vibrato = this.audioContext.createOscillator();
            const vibratoGain = this.audioContext.createGain();
            vibrato.frequency.value = 4.5;
            vibratoGain.gain.value = 6;
            vibrato.connect(vibratoGain);
            vibratoGain.connect(carrier.frequency);
            vibrato.start(now);
            vibrato.stop(now + duration);
        }
        
        // ADSR Envelope
        carrierGain.gain.setValueAtTime(0, now);
        if (type === 'pad') {
            carrierGain.gain.linearRampToValueAtTime(volume, now + 0.1); // Slow attack for pads
            carrierGain.gain.linearRampToValueAtTime(volume * 0.7, now + duration * 0.5);
        } else {
            carrierGain.gain.linearRampToValueAtTime(volume, now + 0.02);
            carrierGain.gain.linearRampToValueAtTime(volume * 0.8, now + 0.1);
        }
        carrierGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        // Modulator envelope
        modulatorGain.gain.setValueAtTime(0, now);
        modulatorGain.gain.linearRampToValueAtTime(carrierFreq * modIndex, now + 0.01);
        if (type !== 'pad') {
            modulatorGain.gain.linearRampToValueAtTime(carrierFreq * modIndex * 0.5, now + duration * 0.3);
        }
        
        carrier.start(now);
        modulator.start(now);
        carrier.stop(now + duration);
        modulator.stop(now + duration);
    }
    */
    
    playC64Note(note, volume, waveform, duration) {
        const frequencies = {
            'A2': 110.00, 'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'G3': 196.00,
            'A3': 220.00, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'G4': 392.00,
            'A4': 440.00, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25
        };
        
        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        // C64 Style Filter
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 2000;
        filter.Q.value = 1;
        
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.musicGainNode);
        
        oscillator.type = waveform;
        oscillator.frequency.value = frequencies[note] || 440;
        
        // C64-style envelope
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(volume, now + 0.01);
        gainNode.gain.linearRampToValueAtTime(volume * 0.7, now + 0.03);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        oscillator.start(now);
        oscillator.stop(now + duration);
    }
    
    playIngredientSound(ingredientType) {
        this.ensureAudioContext();
        if (!this.audioContext) return;
        
        const now = this.audioContext.currentTime;
        
        // Italienisch inspirierte Akkorde für Zutaten-Sounds
        const notes = {
            'tomato': ['C4', 'E4', 'G4', 'C5'], // C major - bright
            'cheese': ['F4', 'A4', 'C5', 'F5'], // F major - warm
            'salami': ['A3', 'C4', 'E4', 'A4'], // A minor - rich
            'mushroom': ['D4', 'F4', 'A4', 'D5'], // D minor - earthy
            'pepper': ['G4', 'B4', 'D5', 'G5'], // G major - spicy
            'olive': ['E4', 'G4', 'B4', 'E5'], // E minor - mediterranean
            'basil': ['C5', 'E5', 'G5', 'C6'], // C major high - fresh
            'onion': ['F3', 'A3', 'C4', 'F4'] // F major low - deep
        };
        
        const arpeggio = notes[ingredientType] || ['C4', 'E4', 'G4', 'C5'];
        
        // Spiele sanftes italienisches Arpeggio
        arpeggio.forEach((note, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            
            filter.type = 'lowpass';
            filter.frequency.value = 3000; // Warmer sound
            filter.Q.value = 0.7;
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.effectsGainNode);
            
            oscillator.type = 'sine'; // Softer sound
            oscillator.frequency.value = this.getNoteFrequency(note);
            
            const startTime = now + (index * 0.05); // Slower arpeggio
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
            gainNode.gain.linearRampToValueAtTime(0.1, startTime + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.2);
        });
    }
    
    getNoteFrequency(note) {
        const frequencies = {
            'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94,
            'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
            'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
            'C6': 1046.50
        };
        return frequencies[note] || 440;
    }
    
    playButtonSound() {
        this.ensureAudioContext();
        if (!this.audioContext) return;
        
        const now = this.audioContext.currentTime;
        
        // C64 Blip Sound
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        filter.type = 'lowpass';
        filter.frequency.value = 1000;
        
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.effectsGainNode);
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(800, now);
        oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.05);
        
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        
        oscillator.start(now);
        oscillator.stop(now + 0.05);
    }
    
    playSuccessSound() {
        this.ensureAudioContext();
        if (!this.audioContext) return;
        
        const now = this.audioContext.currentTime;
        
        // Italienische Erfolgs-Fanfare "Bravo!"
        const melody = [
            {note: 'C4', time: 0},
            {note: 'E4', time: 0.08},
            {note: 'G4', time: 0.16},
            {note: 'C5', time: 0.24},
            {note: 'E5', time: 0.32},
            {note: 'G5', time: 0.40},
            {note: 'E5', time: 0.50},
            {note: 'C5', time: 0.55},
            {note: 'G5', time: 0.65}
        ];
        
        melody.forEach(({note, time}) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            
            filter.type = 'lowpass';
            filter.frequency.value = 5000;
            filter.Q.value = 0.5;
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.effectsGainNode);
            
            oscillator.type = 'triangle'; // Warmer sound
            oscillator.frequency.value = this.getNoteFrequency(note);
            
            const startTime = now + time;
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.02);
            gainNode.gain.linearRampToValueAtTime(0.2, startTime + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.25);
        });
    }
}