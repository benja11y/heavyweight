# Hardcoded Text in index.html

This document lists all text content that remains hardcoded in the HTML file and has not been internationalized with the `data-i18n` system.

## Meta Tags & Head Content

### Page Title & Meta Tags
- `<title>Heavyweight: Letters Taken Seriously</title>` (line 6)
- `<meta property="og:title" content="Heavyweight: Letters Taken Seriously - Free & Open Legal Letterhead Generator">` (line 11)
- `<meta property="og:description" content="Generate professional-looking demand letters with style and snootiness">` (line 12)
- `<meta property="og:url" content="https://heavyweight.cc">` (line 14)
- `<meta name="author" content="Morry 'WTTDOTM' Kolman & Kendra Albert">` (line 17)
- `<meta property="og:site_name" content="Heavyweight">` (line 19)

### Asset Paths
- All image paths are hardcoded (favicon, link preview images)
- Font import URLs are hardcoded
- CSS font family references are hardcoded

## Main Content

### Header Section Links
- `<a href="https://video.rhizome.org/w/cWgMjxRWG824mcUQEjoPSA" target="_blank">the presentation</a>` (line 451)
- `<a href="https://kendraalbert.com/2025/07/21/lawyer-letters-without-lawyers.html" target="_blank">blog post</a>` (line 451)
- `<a href="./about.html">about page</a>` (line 452)

## CSS Content

### Comments
- All CSS comments contain English text
- Font family names are hardcoded in CSS

### HTML Attributes
- `lang="en"` attribute on `<html>` tag (line 2)

## JavaScript Integration Points

### Event Handlers
- `onchange="prefillRecipient(this.value)"` (line 474)
- `onclick="generatePDF()"` (lines 454, 530)
- `onclick="downloadPDF()"` (line 455)
- `onclick="uploadPDF()"` (line 456)

## Notes

### Already Internationalized
- All form labels, buttons, and section headers use `data-i18n` attributes
- All placeholder text uses `data-i18n` attributes
- Main site title and tagline use `data-i18n` attributes
- All dropdown options are populated dynamically from JSON translation files

### Requires JavaScript Changes
- Language attribute could be updated dynamically based on selected language

### External Dependencies
- Font URLs and CDN links would remain hardcoded for functionality
- Asset paths (images, fonts) would typically remain hardcoded
- External link URLs to presentations/blog posts would need translation if content exists in other languages