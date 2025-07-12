class PizzaGame {
    constructor() {
        this.canvas = document.getElementById('pizzaCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.ingredients = [];
        this.placedIngredients = [];
        this.selectedIngredient = null;
        this.isDragging = false;
        
        this.pizzaRadius = 200;
        this.pizzaCenter = {
            x: this.canvas.width / 2,
            y: this.canvas.height / 2
        };
        
        // Audio Manager initialisieren
        this.audio = new AudioManager();
        
        this.initIngredients();
        this.setupEventListeners();
        this.drawPizza();
        
        // Keine automatische Musik mehr - muss manuell gestartet werden
    }
    
    initIngredients() {
        this.ingredientTypes = [
            { id: 'tomato', name: 'Tomate', color: '#FF6B6B', shape: 'circle' },
            { id: 'cheese', name: 'Käse', color: '#FFD93D', shape: 'shredded' },
            { id: 'salami', name: 'Salami', color: '#8B4513', shape: 'circle' },
            { id: 'mushroom', name: 'Pilze', color: '#8B7355', shape: 'mushroom' },
            { id: 'pepper', name: 'Paprika', color: '#4CAF50', shape: 'square' },
            { id: 'olive', name: 'Oliven', color: '#2E2E2E', shape: 'circle' },
            { id: 'basil', name: 'Basilikum', color: '#228B22', shape: 'leaf' },
            { id: 'onion', name: 'Zwiebeln', color: '#DDA0DD', shape: 'ring' }
        ];
        
        this.createIngredientUI();
    }
    
    createIngredientUI() {
        const grid = document.getElementById('ingredientsGrid');
        grid.innerHTML = '';
        
        this.ingredientTypes.forEach(ingredient => {
            const item = document.createElement('div');
            item.className = 'ingredient-item';
            item.draggable = true;
            item.dataset.ingredientId = ingredient.id;
            
            const preview = document.createElement('div');
            preview.style.width = '60px';
            preview.style.height = '60px';
            preview.style.margin = '0 auto 5px';
            preview.style.position = 'relative';
            
            this.drawIngredientPreview(preview, ingredient);
            
            const label = document.createElement('span');
            label.textContent = ingredient.name;
            
            item.appendChild(preview);
            item.appendChild(label);
            grid.appendChild(item);
            
            this.setupDragEvents(item, ingredient);
        });
    }
    
    drawIngredientPreview(container, ingredient) {
        const canvas = document.createElement('canvas');
        canvas.width = 60;
        canvas.height = 60;
        const ctx = canvas.getContext('2d');
        
        ctx.save();
        ctx.translate(30, 30);
        
        switch(ingredient.id) {
            case 'tomato':
                this.drawTomato(ctx, 0.5);
                break;
                
            case 'cheese':
                this.drawCheese(ctx, 0.5);
                break;
                
            case 'salami':
                this.drawSalami(ctx, 0.5);
                break;
                
            case 'mushroom':
                this.drawMushroom(ctx, 0.5);
                break;
                
            case 'pepper':
                this.drawPepper(ctx, 0.5);
                break;
                
            case 'olive':
                this.drawOlive(ctx, 0.5);
                break;
                
            case 'basil':
                this.drawBasil(ctx, 0.5);
                break;
                
            case 'onion':
                this.drawOnion(ctx, 0.5);
                break;
        }
        
        ctx.restore();
        container.appendChild(canvas);
    }
    
    setupDragEvents(element, ingredient) {
        // Desktop Drag & Drop
        element.addEventListener('dragstart', (e) => {
            this.selectedIngredient = ingredient;
            element.classList.add('dragging');
        });
        
        element.addEventListener('dragend', (e) => {
            element.classList.remove('dragging');
        });
        
        // Touch Events für iPad/Tablet
        element.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.selectedIngredient = ingredient;
            element.classList.add('dragging');
            
            const touch = e.touches[0];
            this.touchOffset = {
                x: touch.clientX,
                y: touch.clientY
            };
        });
        
        element.addEventListener('touchend', (e) => {
            e.preventDefault();
            element.classList.remove('dragging');
            
            if (this.selectedIngredient) {
                const touch = e.changedTouches[0];
                const rect = this.canvas.getBoundingClientRect();
                const x = touch.clientX - rect.left;
                const y = touch.clientY - rect.top;
                
                const distance = Math.sqrt(
                    Math.pow(x - this.pizzaCenter.x, 2) + 
                    Math.pow(y - this.pizzaCenter.y, 2)
                );
                
                if (distance <= this.pizzaRadius - 30) {
                    this.addIngredient(x, y, this.selectedIngredient);
                }
                
                this.selectedIngredient = null;
            }
        });
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        
        this.canvas.addEventListener('drop', (e) => {
            e.preventDefault();
            if (this.selectedIngredient) {
                const rect = this.canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const distance = Math.sqrt(
                    Math.pow(x - this.pizzaCenter.x, 2) + 
                    Math.pow(y - this.pizzaCenter.y, 2)
                );
                
                if (distance <= this.pizzaRadius - 30) {
                    this.addIngredient(x, y, this.selectedIngredient);
                }
            }
        });
        
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            for (let i = this.placedIngredients.length - 1; i >= 0; i--) {
                const ing = this.placedIngredients[i];
                const distance = Math.sqrt(
                    Math.pow(x - ing.x, 2) + 
                    Math.pow(y - ing.y, 2)
                );
                
                if (distance <= 30) {
                    this.placedIngredients.splice(i, 1);
                    this.redrawCanvas();
                    break;
                }
            }
        });
        
        document.getElementById('newPizzaBtn').addEventListener('click', () => {
            if (this.audio) {
                this.audio.playButtonSound();
            }
            this.resetPizza();
        });
        
        document.getElementById('saveBtn').addEventListener('click', () => {
            if (this.audio) {
                this.audio.playSuccessSound();
            }
            this.savePizza();
        });
        
        const musicToggle = document.getElementById('musicToggle');
        musicToggle.textContent = '🎵 Musik An';  // Set initial state
        
        // Listen for music load events
        window.addEventListener('musicLoaded', () => {
            console.log('Musik wurde erfolgreich geladen');
            musicToggle.disabled = false;
        });
        
        window.addEventListener('musicLoadError', (e) => {
            console.error('Musik konnte nicht geladen werden:', e.detail);
            musicToggle.textContent = '⚠️ Musik Fehler';
            musicToggle.disabled = true;
        });
        
        musicToggle.addEventListener('click', () => {
            if (this.audio) {
                if (this.audio.isPlaying) {
                    this.audio.stopMusic();
                    musicToggle.textContent = '🎵 Musik An';
                } else {
                    const started = this.audio.startMusic();
                    if (started) {
                        musicToggle.textContent = '🎵 Musik Aus';
                    } else {
                        console.warn('Musik konnte nicht gestartet werden');
                    }
                }
                this.audio.playButtonSound();
            }
        });
    }
    
    addIngredient(x, y, ingredient) {
        this.placedIngredients.push({
            x: x,
            y: y,
            type: ingredient,
            rotation: Math.random() * Math.PI * 2
        });
        
        // Sound abspielen
        if (this.audio) {
            this.audio.playIngredientSound(ingredient.id);
        }
        
        this.redrawCanvas();
    }
    
    drawPizza() {
        // Teller/Unterlage
        this.ctx.fillStyle = '#8B4513';
        this.ctx.beginPath();
        this.ctx.arc(this.pizzaCenter.x, this.pizzaCenter.y, this.pizzaRadius + 10, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Pizzateig
        const doughGradient = this.ctx.createRadialGradient(
            this.pizzaCenter.x - this.pizzaRadius/3, 
            this.pizzaCenter.y - this.pizzaRadius/3, 
            0,
            this.pizzaCenter.x, 
            this.pizzaCenter.y, 
            this.pizzaRadius
        );
        doughGradient.addColorStop(0, '#FFEAA7');
        doughGradient.addColorStop(0.7, '#FFE4B5');
        doughGradient.addColorStop(1, '#DDA86A');
        
        this.ctx.fillStyle = doughGradient;
        this.ctx.beginPath();
        this.ctx.arc(this.pizzaCenter.x, this.pizzaCenter.y, this.pizzaRadius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Kruste
        this.ctx.strokeStyle = '#CD853F';
        this.ctx.lineWidth = 8;
        this.ctx.beginPath();
        this.ctx.arc(this.pizzaCenter.x, this.pizzaCenter.y, this.pizzaRadius - 4, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // Tomatensoße mit realistischer Textur
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(this.pizzaCenter.x, this.pizzaCenter.y, this.pizzaRadius - 20, 0, Math.PI * 2);
        this.ctx.clip();
        
        // Basis-Soße
        const sauceGradient = this.ctx.createRadialGradient(
            this.pizzaCenter.x, 
            this.pizzaCenter.y, 
            0,
            this.pizzaCenter.x, 
            this.pizzaCenter.y, 
            this.pizzaRadius - 20
        );
        sauceGradient.addColorStop(0, '#DC143C');
        sauceGradient.addColorStop(0.5, '#FF6347');
        sauceGradient.addColorStop(1, '#CD5C5C');
        
        this.ctx.fillStyle = sauceGradient;
        this.ctx.fillRect(
            this.pizzaCenter.x - this.pizzaRadius, 
            this.pizzaCenter.y - this.pizzaRadius, 
            this.pizzaRadius * 2, 
            this.pizzaRadius * 2
        );
        
        // Unregelmäßige Soßenflecken für Textur
        for (let i = 0; i < 30; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * (this.pizzaRadius - 40);
            const x = this.pizzaCenter.x + Math.cos(angle) * distance;
            const y = this.pizzaCenter.y + Math.sin(angle) * distance;
            const size = Math.random() * 30 + 10;
            
            const spotGradient = this.ctx.createRadialGradient(x, y, 0, x, y, size);
            spotGradient.addColorStop(0, 'rgba(178, 34, 34, 0.4)');
            spotGradient.addColorStop(1, 'rgba(178, 34, 34, 0)');
            
            this.ctx.fillStyle = spotGradient;
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Kleine dunkle Flecken für mehr Tiefe
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * (this.pizzaRadius - 50);
            const x = this.pizzaCenter.x + Math.cos(angle) * distance;
            const y = this.pizzaCenter.y + Math.sin(angle) * distance;
            const size = Math.random() * 15 + 5;
            
            this.ctx.fillStyle = 'rgba(139, 0, 0, 0.2)';
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Oregano/Gewürz-Punkte
        this.ctx.fillStyle = 'rgba(34, 139, 34, 0.6)';
        for (let i = 0; i < 40; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * (this.pizzaRadius - 30);
            const x = this.pizzaCenter.x + Math.cos(angle) * distance;
            const y = this.pizzaCenter.y + Math.sin(angle) * distance;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 1, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    drawIngredient(ing) {
        this.ctx.save();
        this.ctx.translate(ing.x, ing.y);
        this.ctx.rotate(ing.rotation);
        
        const scale = 1.5;
        
        switch(ing.type.id) {
            case 'tomato':
                this.drawTomato(this.ctx, scale);
                break;
                
            case 'cheese':
                this.drawCheese(this.ctx, scale);
                break;
                
            case 'salami':
                this.drawSalami(this.ctx, scale);
                break;
                
            case 'mushroom':
                this.drawMushroom(this.ctx, scale);
                break;
                
            case 'pepper':
                this.drawPepper(this.ctx, scale);
                break;
                
            case 'olive':
                this.drawOlive(this.ctx, scale);
                break;
                
            case 'basil':
                this.drawBasil(this.ctx, scale);
                break;
                
            case 'onion':
                this.drawOnion(this.ctx, scale);
                break;
        }
        
        this.ctx.restore();
    }
    
    drawTomato(ctx, scale) {
        const size = 35 * scale;
        
        const gradient = ctx.createRadialGradient(-size/4, -size/4, 0, 0, 0, size);
        gradient.addColorStop(0, '#FF6B6B');
        gradient.addColorStop(0.7, '#E74C3C');
        gradient.addColorStop(1, '#C0392B');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#8B0000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.arc(-size/3, -size/3, size/4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#F39C12';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            const x = Math.cos(angle) * size * 0.3;
            const y = Math.sin(angle) * size * 0.3;
            ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
        }
        ctx.fill();
    }
    
    drawCheese(ctx, scale) {
        ctx.globalAlpha = 0.8;
        
        for (let i = 0; i < 25; i++) {
            const x = (Math.random() - 0.5) * 60 * scale;
            const y = (Math.random() - 0.5) * 60 * scale;
            const w = (Math.random() * 6 + 4) * scale;
            const h = (Math.random() * 15 + 10) * scale;
            const angle = Math.random() * Math.PI;
            
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            
            const gradient = ctx.createLinearGradient(0, -h/2, 0, h/2);
            gradient.addColorStop(0, '#FFEB3B');
            gradient.addColorStop(0.5, '#FFD93D');
            gradient.addColorStop(1, '#F9A825');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(-w/2, -h/2, w, h);
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.fillRect(-w/2, -h/2, w/3, h);
            
            ctx.restore();
        }
        
        ctx.globalAlpha = 1;
    }
    
    drawSalami(ctx, scale) {
        const size = 35 * scale;
        
        const gradient = ctx.createRadialGradient(-size/4, -size/4, 0, 0, 0, size);
        gradient.addColorStop(0, '#D2691E');
        gradient.addColorStop(0.5, '#A0522D');
        gradient.addColorStop(1, '#8B4513');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#5D4037';
        ctx.lineWidth = 2 * scale;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = '#FFE4E1';
        const spots = [
            {x: -size*0.4, y: -size*0.3, r: size*0.15},
            {x: size*0.3, y: size*0.4, r: size*0.12},
            {x: -size*0.2, y: size*0.3, r: size*0.1},
            {x: size*0.4, y: -size*0.2, r: size*0.08},
            {x: 0, y: 0, r: size*0.1}
        ];
        
        spots.forEach(spot => {
            ctx.beginPath();
            ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.fillStyle = 'rgba(139, 69, 19, 0.3)';
        ctx.beginPath();
        ctx.arc(size/4, size/4, size * 0.8, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawMushroom(ctx, scale) {
        const capSize = 25 * scale;
        
        const capGradient = ctx.createRadialGradient(0, -5 * scale, 0, 0, -5 * scale, capSize);
        capGradient.addColorStop(0, '#D2B48C');
        capGradient.addColorStop(0.6, '#A0826D');
        capGradient.addColorStop(1, '#8B7355');
        
        ctx.fillStyle = capGradient;
        ctx.beginPath();
        ctx.ellipse(0, -5 * scale, capSize, capSize * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#6B5D54';
        ctx.lineWidth = 1.5 * scale;
        ctx.beginPath();
        ctx.ellipse(0, -5 * scale, capSize, capSize * 0.8, 0, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = '#FAEBD7';
        ctx.beginPath();
        ctx.moveTo(-8 * scale, 5 * scale);
        ctx.lineTo(-6 * scale, 20 * scale);
        ctx.lineTo(6 * scale, 20 * scale);
        ctx.lineTo(8 * scale, 5 * scale);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#D2B48C';
        ctx.lineWidth = 1 * scale;
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(-capSize/3, -10 * scale, capSize/3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawPepper(ctx, scale) {
        const size = 30 * scale;
        
        ctx.save();
        ctx.rotate(Math.PI / 4);
        
        const gradient = ctx.createLinearGradient(-size, -size, size, size);
        gradient.addColorStop(0, '#4CAF50');
        gradient.addColorStop(0.5, '#388E3C');
        gradient.addColorStop(1, '#2E7D32');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-size, -size/2);
        ctx.lineTo(-size/2, -size);
        ctx.lineTo(size/2, -size);
        ctx.lineTo(size, -size/2);
        ctx.lineTo(size, size/2);
        ctx.lineTo(size/2, size);
        ctx.lineTo(-size/2, size);
        ctx.lineTo(-size, size/2);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#1B5E20';
        ctx.lineWidth = 2 * scale;
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.moveTo(-size * 0.6, -size * 0.6);
        ctx.lineTo(-size * 0.3, -size * 0.6);
        ctx.lineTo(-size * 0.6, -size * 0.3);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
    
    drawOlive(ctx, scale) {
        const size = 20 * scale;
        
        const gradient = ctx.createRadialGradient(-size/3, -size/3, 0, 0, 0, size);
        gradient.addColorStop(0, '#4A4A4A');
        gradient.addColorStop(0.7, '#2E2E2E');
        gradient.addColorStop(1, '#1A1A1A');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(0, 0, size, size * 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.4, size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.arc(-size/2, -size/2, size/3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawBasil(ctx, scale) {
        const size = 35 * scale;
        
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.bezierCurveTo(size*0.5, -size*0.8, size*0.7, -size*0.3, size*0.6, size*0.3);
        ctx.bezierCurveTo(size*0.5, size*0.7, size*0.2, size*0.8, 0, size*0.8);
        ctx.bezierCurveTo(-size*0.2, size*0.8, -size*0.5, size*0.7, -size*0.6, size*0.3);
        ctx.bezierCurveTo(-size*0.7, -size*0.3, -size*0.5, -size*0.8, 0, -size);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#006400';
        ctx.lineWidth = 2 * scale;
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.8);
        ctx.lineTo(0, size * 0.6);
        ctx.stroke();
        
        ctx.strokeStyle = '#228B22';
        ctx.lineWidth = 1 * scale;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-size * 0.3, -size * 0.2);
        ctx.moveTo(0, 0);
        ctx.lineTo(size * 0.3, -size * 0.2);
        ctx.moveTo(0, size * 0.3);
        ctx.lineTo(-size * 0.2, size * 0.4);
        ctx.moveTo(0, size * 0.3);
        ctx.lineTo(size * 0.2, size * 0.4);
        ctx.stroke();
        
        const gradient = ctx.createLinearGradient(-size, -size, size, size);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.fill();
    }
    
    drawOnion(ctx, scale) {
        const size = 30 * scale;
        
        ctx.strokeStyle = '#DDA0DD';
        ctx.lineWidth = 8 * scale;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.strokeStyle = 'rgba(221, 160, 221, 0.6)';
        ctx.lineWidth = 6 * scale;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.7, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.strokeStyle = 'rgba(221, 160, 221, 0.3)';
        ctx.lineWidth = 4 * scale;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.strokeStyle = '#BA55D3';
        ctx.lineWidth = 1 * scale;
        ctx.setLineDash([3 * scale, 3 * scale]);
        ctx.beginPath();
        ctx.arc(0, 0, size * 1.1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    
    redrawCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawPizza();
        
        this.placedIngredients.forEach(ing => {
            this.drawIngredient(ing);
        });
    }
    
    resetPizza() {
        this.placedIngredients = [];
        this.redrawCanvas();
    }
    
    savePizza() {
        const link = document.createElement('a');
        link.download = 'meine-pizza.png';
        link.href = this.canvas.toDataURL();
        link.click();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = new PizzaGame();
    // Für Debugging verfügbar machen
    window.game = game;
});