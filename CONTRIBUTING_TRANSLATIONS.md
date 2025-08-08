# Contributing Translations to Heavyweight

Thank you for your interest in translating Heavyweight into your language! This guide will help you create and contribute translations.

## Quick Start

1. **Check existing translations** in the `data/` directory to see if your language already exists
2. **Copy the base file** `data/us-en.json` as a starting point
3. **Translate all user-facing strings** while preserving the JSON structure
4. **Test your translation** by loading it in the application
5. **Submit your translation** via a GitHub Pull Request

## Translation Files Structure

Translation files are stored in `data/` directory with the naming convention: `{country}-{language}.json`

Examples:
- `us-en.json` - English (United States)
- `uk-en.json` - English (United Kingdom) 
- `es-es.json` - Spanish (Spain)
- `fr-fr.json` - French (France)

## File Structure

Each translation file contains several main sections:

### Meta Information
```json
"meta": {
  "country": "ES",
  "language": "es", 
  "locale": "es-ES",
  "name": "Español (España)",
  "dateFormat": "DD/MM/YYYY",
  "addressFormat": ["line1", "line2", "city", "postal_code"]
}
```

### UI Translations
```json
"ui": {
  "siteTitle": "Heavyweight",
  "tagline": "Your translated tagline here",
  "buttons": {
    "updatePdf": "Actualizar PDF",
    // ... more button labels
  }
}
```

### Letter Content
```json
"letter": {
  "defaultSalutation": "A quien corresponda,",
  "defaultClosing": "Atentamente,",
  "subjectPrefix": "Asunto:"
}
```

### Example Recipients & Data
- `exampleRecipients` - Pre-filled example letters
- `addresses` - Sample addresses for your country
- `nameSources` - Name databases (can reuse existing ones)

## Translation Guidelines

### 1. Cultural Adaptation
- Adapt addresses to your country's format
- Use appropriate legal language and formality levels
- Adjust example scenarios to be locally relevant

### 2. Legal Terminology
- Use proper legal terminology for your jurisdiction
- Ensure letter closings are appropriate for formal legal correspondence
- Adapt example letter content to local legal standards

### 3. Technical Considerations
- Keep all JSON keys in English (only translate values)
- Preserve placeholder patterns like `[Your Name]` in templates
- Maintain the structure of arrays and objects
- Test special characters and encoding

### 4. Address Formats
Different countries have different address formats. Update the `addressFormat` array to match your country's standard:

- US: `["line1", "line2", "city, state zip"]`
- UK: `["line1", "line2", "city", "postal_code"]` 
- France: `["line1", "line2", "postal_code city"]`

### 5. Date Formats
Set the appropriate `dateFormat` for your locale:
- US: `"MM/DD/YYYY"`
- Europe: `"DD/MM/YYYY"`
- ISO: `"YYYY-MM-DD"`

## Testing Your Translation

1. **Local Testing**: Place your file in the `data/` directory
2. **Add to selector**: Update the language selector in `index.html` to include your language
3. **Load and test**: Use the "Update Language" button to test all strings
4. **Check formatting**: Ensure dates, addresses, and text display correctly
5. **Test PDF generation**: Verify that PDFs generate properly with your language

## Example Letter Adaptation

When translating example letters, consider:

### Landlord Letters
- Reference local tenant/landlord laws
- Use appropriate legal remedies for your jurisdiction
- Adapt deposit/rent terminology

### Workplace Letters  
- Reference local employment law
- Use appropriate wage/hour terminology
- Adapt to local workplace rights

### Consumer Complaints
- Reference local consumer protection laws
- Use appropriate company examples for your country
- Adapt refund/complaint procedures

## Submitting Your Translation

1. **Fork the repository** on GitHub
2. **Create a new branch** for your translation: `git checkout -b add-spanish-translation`
3. **Add your translation file** to the `data/` directory
4. **Update the language selector** in `index.html` if needed
5. **Test thoroughly** - ensure no broken strings or formatting issues
6. **Create a Pull Request** with:
   - Clear title: "Add [Language] ([Country]) translation"
   - Description of what you translated
   - Notes about any cultural adaptations made

## Translation Status

| Language | Country | Status | Contributor |
|----------|---------|---------|-------------|
| English | US | ✅ Complete | Built-in |
| English | UK | ✅ Complete | Built-in |
| Spanish | Spain | 🚧 In Progress | - |
| French | France | 🚧 In Progress | - |

## Need Help?

- **Questions?** Open an issue on GitHub
- **Technical Issues?** Check the console for JSON parsing errors
- **Translation Questions?** Ask in the discussions section

## Recognition

All translation contributors will be credited in the project README and in the application's about section.

Thank you for helping make Heavyweight accessible to more people worldwide! 🌍