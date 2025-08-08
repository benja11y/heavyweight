# Heavyweight - Agent Guidelines

## Project Overview
Internationalized HTML/CSS/JS application for generating legal letterhead PDFs. No build system or frameworks.

## File Structure
- `index.html` - Main application file with embedded CSS
- `script.js` - External JavaScript with i18n system
- `data/` - Translation files (JSON)
- `assets/` - Images and fonts
- `*.html` - Additional static pages (about.html, test pages)

## Internationalization
- **Translation system**: JSON-based with `t()` function
- **Language files**: `data/{country}-{language}.json` format
- **Supported languages**: English (US/UK), Spanish, French
- **Manual language switching**: Via "Update Language" button (not onChange)

## Code Style
- **Language**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **JavaScript**: Use `const`/`let`, arrow functions, template literals
- **CSS**: CSS Grid/Flexbox for layout, CSS variables for theming
- **Naming**: camelCase for JS variables/functions, kebab-case for CSS classes
- **Comments**: Minimal comments, self-documenting code preferred

## Development
- **No build process** - edit files directly
- **No package manager** - uses CDN dependencies (jsPDF, html2canvas)
- **No testing framework** - manual browser testing only
- **Deployment**: Static file hosting (GitHub Pages compatible)

## Key Functions
- `loadLanguage()` - Loads translation JSON files
- `t()` - Translation function for UI text
- `generatePDF()` - Main PDF generation
- `updateVariables()` - Form state management  
- `makeHeader()`, `makeRecipient()`, `makeBody()`, `makeFooter()` - Template rendering

## Browser Compatibility
Target modern browsers with canvas, PDF generation, and fetch API support.