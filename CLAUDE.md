# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"Pizza Belegen Spiel" - An interactive pizza-making game for children built with vanilla JavaScript and HTML5 Canvas. Features drag-and-drop ingredients, Italian-themed music, and support for desktop and touch/tablet devices.

## Development Setup

### Local Server (Required)

The game MUST be run through a local server to avoid CORS issues with the MP3 audio file:

```bash
# Option 1: Python (recommended)
python3 -m http.server 8000
# Then open http://localhost:8000

# Option 2: Node.js (requires npx)
npx http-server -p 8000

# Option 3: PHP (if available)
php -S localhost:8000
```

**Note**: Opening `index.html` directly with `file://` protocol will cause audio loading failures.

### Testing

No automated tests are currently configured. Playwright is listed as a dependency in package.json but no test files exist yet.

To set up tests in the future, create test files and update the test script in package.json.

### Development

No build step required - the game uses vanilla JavaScript. Simply edit the files and refresh the browser.

## Architecture

### Core Components

**Three-file architecture:**

1. **game.js** - Main game logic and rendering
   - `PizzaGame` class manages game state and canvas operations
   - Component-based ingredient system with custom drawing methods
   - Handles both desktop (drag/drop) and touch events
   - Canvas-based rendering for pizza base and ingredients

2. **audio.js** - Audio system using Web Audio API
   - `AudioManager` class with lazy AudioContext initialization
   - MP3 background music with loop functionality
   - Procedural sound effects using oscillators and FM synthesis
   - Italian-themed musical chords for ingredient placement

3. **index.html + style.css** - UI structure and styling
   - Responsive layout with CSS Grid for ingredients panel
   - Mobile-optimized with touch-action controls

### Key Design Patterns

**Lazy Audio Initialization**: AudioContext is created only on user interaction to comply with browser autoplay policies. The `ensureAudioContext()` method is called before any audio operation.

**Event-Driven Architecture**: Uses custom events (`musicLoaded`, `musicLoadError`) for cross-component communication between audio system and UI.

**Canvas Coordinate System**: Pizza center at (300, 300), radius 200px. Ingredients placed within radius-30px boundary to stay on pizza.

**Ingredient Placement**: Each ingredient has:
- Type-specific drawing method (`drawTomato`, `drawCheese`, etc.)
- Random rotation for natural appearance
- Musical chord assignment for audio feedback
- Preview rendering in ingredients panel

## Audio System Notes

**Music Loading Strategy**: The audio manager tries multiple file paths sequentially to handle different deployment scenarios. Music must be loaded before playback can start.

**Sound Architecture**:
- Music uses `musicGainNode` (volume: 0.3)
- Effects use `effectsGainNode` (volume: 0.3)
- Italian chord progressions mapped to ingredients (e.g., tomato = C major, salami = A minor)

**Button State Management**:
- "🎵 Musik An" = music stopped
- "🎵 Musik Aus" = music playing
- "⚠️ Musik Fehler" = load error

## Common Development Tasks

### Adding New Ingredients

1. Add ingredient definition to `ingredientTypes` array in game.js:initIngredients()
2. Create drawing method `draw[Name](ctx, scale)` following pattern in game.js
3. Add case in `drawIngredient()` and `drawIngredientPreview()`
4. Define musical chord in audio.js:playIngredientSound() `notes` object

### Modifying Audio

**Background music**: Replace `pizza-music.mp3` (currently loops automatically)

**Ingredient sounds**: Edit chord progressions in `audio.js` line 376-385

**Button sounds**: Modify `playButtonSound()` or `playSuccessSound()` methods

### Canvas Drawing

All custom drawing uses 2D canvas context with:
- Gradients for depth and lighting effects
- `ctx.save()` / `ctx.restore()` for transform isolation
- Relative sizing with scale parameter for preview vs. full-size rendering

## BMAD Framework

The `.bmad-*` directories contain development guidelines and agent workflows but are NOT actively used by the current codebase:

- `.bmad-2d-phaser-game-dev/` - Phaser 3 + TypeScript guidelines (for reference only; current game uses vanilla JS)
- `.bmad-core/` - Project management patterns
- `.bmad-infrastructure-devops/` - Deployment workflows

The development-guidelines.md describes TypeScript/Phaser patterns that could be used for future migration or new features, but the current implementation is vanilla JavaScript.

## Browser Compatibility

**Tested for**:
- Desktop browsers (Chrome, Firefox, Safari)
- iPad/tablet touch events
- Mobile devices via responsive CSS

**Known Issues**:
- Chrome/Safari may block autoplay - requires user interaction to start music
- `file://` protocol causes CORS errors - must use local server

## Performance Considerations

- Canvas redraws on ingredient placement only (not continuous rendering)
- Static pizza base drawn once, ingredients layered on top
- Audio uses object pooling via Web Audio API's buffer reuse
- Touch events use `preventDefault()` to avoid scroll interference
