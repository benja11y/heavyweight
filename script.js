// Heavyweight - Internationalized Legal Letter Generator

// Global variables
let imageData = null;
let firstLoad = true;
let currentLanguageData = null;
let availableLanguages = [];

// Core data - will be replaced by JSON data
let exampleRecipients = {};
let addresses = [];
let nameSources = {};
let fontFamily = [];
let variables = {};

// Translation System
async function loadLanguage(languageCode) {
    try {
        const response = await fetch(`data/${languageCode}.json`);
        if (!response.ok) {
            throw new Error(`Failed to load ${languageCode}`);
        }
        currentLanguageData = await response.json();
        
        // Update global data from JSON
        exampleRecipients = currentLanguageData.exampleRecipients;
        addresses = currentLanguageData.addresses;
        nameSources = currentLanguageData.nameSources;
        fontFamily = currentLanguageData.fontFamily;
        
        // Update variables with defaults, preserving current form values
        const defaults = currentLanguageData.defaultVariables;
        Object.keys(defaults).forEach(key => {
            if (variables[key] === undefined) {
                variables[key] = defaults[key];
            }
        });

        return currentLanguageData;
    } catch (error) {
        console.error('Error loading language:', error);
        throw error;
    }
}

function getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
}

function t(keyPath, fallback = null) {
    const value = getNestedValue(currentLanguageData?.ui, keyPath);
    return value || fallback || keyPath;
}

function tLetter(keyPath, fallback = null) {
    const value = getNestedValue(currentLanguageData?.letter, keyPath);
    return value || fallback || keyPath;
}

function updateAllText() {
    if (!currentLanguageData) return;

    // Update site header
    const siteTitle = document.querySelector('h1');
    if (siteTitle) siteTitle.textContent = t('siteTitle');
    
    const tagline = document.querySelector('h2 i');
    if (tagline) tagline.textContent = t('tagline');
    
    const description = document.querySelector('p[style*="text-align: center"]');
    if (description) {
        description.innerHTML = `${t('description')}<br/><br/>${t('watchPresentation')} <a href="https://video.rhizome.org/w/cWgMjxRWG824mcUQEjoPSA" target="_blank">the presentation</a> and ${t('readBlogPost')} <a href="https://kendraalbert.com/2025/07/21/lawyer-letters-without-lawyers.html" target="_blank">blog post</a>.`;
    }
    
    const learnMore = document.querySelector('p a[href="./about.html"]').parentNode;
    if (learnMore) learnMore.innerHTML = `<a href="./about.html">${t('learnMore')}</a>`;

    // Update buttons
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (key.startsWith('buttons.')) {
            element.textContent = t(key);
        } else if (key.startsWith('sections.')) {
            element.textContent = t(key);
        } else if (key.startsWith('labels.')) {
            element.textContent = t(key);
        } else if (key.startsWith('placeholders.')) {
            element.placeholder = t(key);
        }
    });

    // Update select options
    updateSelectOptions();
    
    // Update letter defaults
    variables.salutation = tLetter('defaultSalutation');
    variables.closing = tLetter('defaultClosing');
}

function updateSelectOptions() {
    if (!currentLanguageData) return;

    // Populate prefill select options
    const prefillSelect = document.getElementById('prefillSelect');
    if (prefillSelect && currentLanguageData.ui.selectOptions.prefillExamples) {
        // Clear existing options
        prefillSelect.innerHTML = '';
        
        // Add options from JSON
        Object.entries(currentLanguageData.ui.selectOptions.prefillExamples).forEach(([key, text]) => {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = text;
            prefillSelect.appendChild(option);
        });
        
        // Set default selection to 'custom'
        prefillSelect.value = 'custom';
    }

    // Populate name source select options
    const nameSourceSelect = document.getElementById('nameSourceInput');
    if (nameSourceSelect && currentLanguageData.ui.selectOptions.nameSources) {
        // Clear existing options
        nameSourceSelect.innerHTML = '';
        
        // Add options from JSON
        Object.entries(currentLanguageData.ui.selectOptions.nameSources).forEach(([key, text]) => {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = text;
            nameSourceSelect.appendChild(option);
        });
        
        // Set default selection to 'greenwich'
        nameSourceSelect.value = 'greenwich';
    }

    // Populate title select options
    const titleSelect = document.getElementById('userTitleInput');
    if (titleSelect && currentLanguageData.ui.selectOptions.titles) {
        // Clear existing options
        titleSelect.innerHTML = '';
        
        // Add options from JSON
        Object.entries(currentLanguageData.ui.selectOptions.titles).forEach(([key, text]) => {
            const option = document.createElement('option');
            option.value = key === 'mr' ? 'Mr.' : key === 'ms' ? 'Ms.' : key === 'mx' ? 'Mx.' : key;
            option.textContent = text;
            titleSelect.appendChild(option);
        });
        
        // Set default selection to 'Mr.'
        titleSelect.value = 'Mr.';
    }
}

// Language Discovery and Dropdown Population
async function discoverAvailableLanguages() {
    const knownLanguages = ['us-en', 'uk-en', 'es-es', 'fr-fr', 'de-de'];
    const discovered = [];
    
    for (const langCode of knownLanguages) {
        try {
            const response = await fetch(`data/${langCode}.json`, { method: 'HEAD' });
            if (response.ok) {
                discovered.push(langCode);
            }
        } catch (error) {
            console.log(`Language ${langCode} not available:`, error.message);
        }
    }
    
    return discovered;
}

async function populateLanguageDropdown() {
    availableLanguages = await discoverAvailableLanguages();
    const select = document.getElementById('languageSelect');
    
    // Clear existing options
    select.innerHTML = '';
    
    // Populate with discovered languages
    for (const langCode of availableLanguages) {
        try {
            // Load language metadata to get display name
            const response = await fetch(`data/${langCode}.json`);
            const langData = await response.json();
            
            const option = document.createElement('option');
            option.value = langCode;
            option.textContent = langData.meta.name;
            select.appendChild(option);
        } catch (error) {
            console.error(`Failed to load metadata for ${langCode}:`, error);
            // Fallback to basic display
            const option = document.createElement('option');
            option.value = langCode;
            option.textContent = langCode;
            select.appendChild(option);
        }
    }
    
    // Set default selection to us-en if available
    if (availableLanguages.includes('us-en')) {
        select.value = 'us-en';
    } else if (availableLanguages.length > 0) {
        select.value = availableLanguages[0];
    }
}

// Initialize application
async function initializeApp() {
    try {
        // Discover and populate language dropdown
        await populateLanguageDropdown();
        
        // Load default language (US English or first available)
        const defaultLang = availableLanguages.includes('us-en') ? 'us-en' : availableLanguages[0];
        await loadLanguage(defaultLang);
        
        // Initialize variables and setup
        let addressToUse = addresses[Math.floor(Math.random() * addresses.length)];
        variables.firmAddressLine1 = `${Math.floor(Math.random() * 10000)} ${addressToUse[0]}`;
        variables.firmAddressLine2 = `Floor ${15 * variables.snootiness + Math.floor(Math.random() * 30 + 1)}`;
        variables.firmAddressLine3 = `${addressToUse[1]}`;
        
        variables.firmPartnersNames = generateNames(3, variables.firmPartnersSource);
        
        // Update all text elements
        updateAllText();
        
        // Initialize UI
        makeHeader();
        makeRecipient();
        makeBody();
        makeFooter();
        updateInputNumbers();
        
        console.log('App initialized with language:', currentLanguageData.meta.name);
    } catch (error) {
        console.error('Failed to initialize app:', error);
        // Fall back to English if available
        if (currentLanguageData === null) {
            alert('Failed to load language data. Please refresh the page.');
        }
    }
}

// Form Functions
const prefillRecipient = (source) => {
    const example = exampleRecipients[source];
    if (!example && source !== 'custom') return;
    
    const fields = ['recipientInput', 'recipientAddressLine1Input', 'recipientAddressLine2Input', 
                   'recipientAddressLine3Input', 'reSubjectInput', 'textBodyInput'];
    
    if (source === 'custom') {
        fields.forEach(field => {
            const element = document.getElementById(field);
            if (element) element.value = '';
        });
    } else {
        document.getElementById('recipientInput').value = example.recipientName || '';
        document.getElementById('recipientAddressLine1Input').value = example.recipientAddressLine1 || '';
        document.getElementById('recipientAddressLine2Input').value = example.recipientAddressLine2 || '';
        document.getElementById('recipientAddressLine3Input').value = example.recipientAddressLine3 || '';
        document.getElementById('reSubjectInput').value = example.reSubject || '';
        document.getElementById('textBodyInput').value = example.textBody || '';
    }
    generatePDF();
};

const generateNames = (numNames, source) => {
    if (!nameSources[source]) {
        console.error('Name source not found:', source);
        return [];
    }
    
    const firstNames = nameSources[source].first;
    const lastNames = nameSources[source].last;

    let nameArr = [];
    for (let i = 0; i < numNames; i++) {
        let firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        let lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        nameArr.push(`${firstName} ${lastName}`);
    }
    variables.senderName = nameArr[Math.floor(Math.random() * nameArr.length)];
    return nameArr;
};

const changeNumberOfNames = () => {
    const targetNum = document.getElementById('nameNumberInput').value;
    console.log("in changeNumberOfNames with targetNum", targetNum, "and variables.firmPartnersNames.length", variables.firmPartnersNames.length);
    
    if (targetNum > variables.firmPartnersNames.length) {
        while (variables.firmPartnersNames.length < targetNum) {
            console.log("in while");
            variables.firmPartnersNames.push(generateNames(1, variables.firmPartnersSource)[0]);
        }
    } else {
        variables.firmPartnersNames = variables.firmPartnersNames.slice(0, targetNum);
    }
    console.log(variables.firmPartnersNames);
    variables.senderName = variables.firmPartnersNames[Math.floor(Math.random() * variables.firmPartnersNames.length)];
    
    generatePDF();
};

const changeSourceOfNames = () => {
    const targetSource = document.getElementById('nameSourceInput').value;
    console.log("in changeSourceOfNames with targetSource", targetSource);
    variables.firmPartnersSource = targetSource;
    variables.firmPartnersNames = generateNames(variables.firmPartnersNames.length, targetSource);
    variables.senderName = variables.firmPartnersNames[Math.floor(Math.random() * variables.firmPartnersNames.length)];
    generatePDF();
};

const updateVariables = () => {
    if (document.getElementById('reSubjectInput').value) variables.reSubject = document.getElementById('reSubjectInput').value;
    if (document.getElementById('textBodyInput').value) variables.textBody = document.getElementById('textBodyInput').value;
    if (document.getElementById('recipientInput').value) variables.recipientName = document.getElementById('recipientInput').value;
    if (document.getElementById('recipientAddressLine1Input').value) variables.recipientAddressLine1 = document.getElementById('recipientAddressLine1Input').value;
    if (document.getElementById('recipientAddressLine2Input').value) variables.recipientAddressLine2 = document.getElementById('recipientAddressLine2Input').value;
    if (document.getElementById('recipientAddressLine3Input').value) variables.recipientAddressLine3 = document.getElementById('recipientAddressLine3Input').value;
    if (document.getElementById('userTitleInput').value) variables.userTitle = document.getElementById('userTitleInput').value;
    if (document.getElementById('userNameInput').value) variables.userName = document.getElementById('userNameInput').value;

    variables.snootiness = document.getElementById('snootinessInput').value;
    variables.firmYear = new Date().getFullYear() - document.getElementById('firmAgeInput').value;
    variables.firmFloor = document.getElementById('firmFloorInput').value;
    variables.firmAddressLine2 = `${variables.firmFloor}${variables.firmFloor.endsWith('11') ? 'th' : variables.firmFloor.endsWith('12') ? 'th' : variables.firmFloor.endsWith('13') ? 'th' : variables.firmFloor.endsWith('1') ? 'st' : variables.firmFloor.endsWith('2') ? 'nd' : variables.firmFloor.endsWith('3') ? 'rd' : 'th'} Floor`;
};

const updateInputNumbers = () => {
    document.getElementById('snootinessNumber').innerHTML = variables.snootiness;
    document.getElementById('nameNumberNumber').innerHTML = variables.firmPartnersNames.length;
    document.getElementById('firmFloorNumber').innerHTML = variables.firmAddressLine2;
    document.getElementById('firmAgeNumber').innerHTML = `${document.getElementById('firmAgeInput').value} ${t('labels.years', 'years')}`;
};

// PDF Generation Functions
const makeHeader = () => {
    const header = document.getElementById('pageHeader');
    header.style.display = "flex";
    header.style.flexDirection = "column";
    header.style.justifyContent = "center";
    header.style.alignItems = "center";

    // Make the firm name the last names of each partner
    let firmName = variables.firmPartnersNames.reduce((acc, cur) => {
        return acc + cur.split(" ")[1] + ", ";
    }, "").toUpperCase().slice(0, -2);
    
    const lastCommaIndex = firmName.lastIndexOf(", ");
    console.log("lastCommaIndex", lastCommaIndex);
    if (lastCommaIndex !== -1) {
        firmName = firmName.slice(0, lastCommaIndex) + " &" + firmName.slice(lastCommaIndex + 1);
    }
    
    document.getElementById('firmName').innerHTML = firmName;
    document.getElementById('firmYear').innerHTML = `<i>Est. ${variables.firmYear}</i>`;
    document.getElementById('firmAddressLine1').innerHTML = variables.firmAddressLine1;
    document.getElementById('firmAddressLine2').innerHTML = variables.firmAddressLine2;
    document.getElementById('firmAddressLine3').innerHTML = variables.firmAddressLine3;

    const firmPartners = document.getElementById('firmPartners');
    firmPartners.innerHTML = "";
    
    variables.firmPartnersNames.forEach(partner => {
        const partnerDiv = document.createElement('p');
        partnerDiv.classList.add("firmPartner");
        partnerDiv.innerHTML = partner;
        firmPartners.appendChild(partnerDiv);
    });
};

const makeRecipient = () => {
    const recipientAddress = document.getElementById('recipientAddress');
    const recipientName = document.getElementById('recipientName');
    const salutation = document.getElementById('salutation');

    recipientAddress.innerHTML = variables.recipientAddressLine1 + "<br/>" + variables.recipientAddressLine2 + "<br/>" + variables.recipientAddressLine3;
    recipientName.innerHTML = variables.recipientName;
    salutation.innerHTML = variables.salutation;
};

const makeFooter = () => {
    document.getElementById('senderSignature').innerHTML = `${variables.senderName}7`;
    document.getElementById('senderName').innerHTML = variables.senderName;
};

const makeBody = () => {
    const reSubject = document.getElementById('reSubject');
    const salutation = document.getElementById('salutation');
    const textBody = document.getElementById('textBody');

    reSubject.innerHTML = `<b>${tLetter('subjectPrefix', 'Re:')} ${variables.reSubject}</b>`;
    salutation.innerHTML = variables.salutation;
    textBody.innerHTML = `${variables.textBody.replace(/\n/g, '<br/>')}`;
};

// Canvas and PDF functions
const splitCanvasIntoPages = (canvas) => {
    console.log("in splitCanvasIntoPages", typeof canvas);
    console.log("Canvas methods:", Object.getOwnPropertyNames(canvas.__proto__));
    
    const mainCanvasContext = canvas.getContext('2d');
    console.log("mainCanvasContext", mainCanvasContext);
    
    const mainCanvasImageData = mainCanvasContext.getImageData(0, 0, canvas.width, canvas.height);
    console.log("mainCanvasImageData", mainCanvasImageData);
    
    let maxIndivHeight = 2673;
    let padding = 180;
    let pageIncrement = maxIndivHeight - (padding * 2);

    let currentHeight = 0;
    const pages = [];
    const width = canvas.width;
    const height = canvas.height;
    const pageHeight = 3521;
    
    console.log(`canvas height: ${height}\nrenderTargetHeight: ${document.getElementById('renderTarget').offsetHeight}\ncanvas width: ${width}\nrenderTargetWidth: ${document.getElementById('renderTarget').offsetWidth}`);

    currentHeight = padding;
    let currentPage = 0;

    while (currentHeight < height) {
        let thisIncrement = pageIncrement;
        
        let rowStart = ((currentHeight + thisIncrement) * width * 4);
        let rowEnd = rowStart + (width * 4);
        let rowPixels = mainCanvasImageData.data.slice(rowStart, rowEnd);
        let isBlack = rowPixels.some(pixel => pixel !== 255);

        while (isBlack) {
            thisIncrement = thisIncrement - 1;
            rowStart = ((currentHeight + thisIncrement) * width * 4);
            rowEnd = rowStart + (width * 4);
            rowPixels = mainCanvasImageData.data.slice(rowStart, rowEnd);
            isBlack = rowPixels.some(pixel => pixel !== 255);
        }

        const page = document.createElement('canvas');
        page.width = width;
        page.height = maxIndivHeight;
        const ctx = page.getContext('2d');
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, width, maxIndivHeight);

        if (currentPage === 0) {
            ctx.drawImage(
                canvas,
                0, 0,
                width, thisIncrement + padding,
                0, 0,
                width, thisIncrement + padding
            );
        } else {
            ctx.drawImage(
                canvas,
                0, currentHeight,
                width, thisIncrement,
                0, 180,
                width, thisIncrement
            );
        }

        pages.push(page);
        currentHeight += thisIncrement;
        currentPage += 1;
    }

    return pages;
};

async function generatePDF() {
    updateVariables();
    updateInputNumbers();
    makeHeader();
    makeRecipient();
    makeBody();
    makeFooter();

    const content = document.getElementById('pageContent');
    const container = document.querySelector('.firmPartners');

    container.classList.remove('two-columns', 'three-columns', 'four-columns', 'five-columns');

    if (variables.firmPartnersNames.length > 50) {
        container.style.fontSize = '9px';
        container.classList.add('five-columns');
    } else if (variables.firmPartnersNames.length > 36) {
        container.style.fontSize = '9px';
        container.classList.add('four-columns');
    } else if (variables.firmPartnersNames.length > 20) {
        container.style.fontSize = '10px';
        container.classList.add('three-columns');
    } else if (variables.firmPartnersNames.length > 10) {
        container.style.fontSize = '10px';
        container.classList.add('two-columns');
    }

    const date = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const locale = currentLanguageData?.meta?.locale || 'en-US';
    document.getElementById('date').textContent = date.toLocaleDateString(locale, options);

    const renderTarget = document.getElementById('renderTarget');
    renderTarget.style.fontFamily = fontFamily[variables.snootiness - 1];
    renderTarget.innerHTML = document.getElementById("content").innerHTML;

    const canvas = await html2canvas(renderTarget, { scale: 2, autoPaging: 'text' });
    const pages = splitCanvasIntoPages(canvas);

    document.getElementById('output').innerHTML = "";

    pages.forEach((page, index) => {
        console.log("page", page);
        let imgData = page.toDataURL('image/jpeg', 1);
        const newImage = document.createElement('img');
        newImage.classList.add('pdfPreview');
        newImage.src = imgData;
        document.getElementById('output').appendChild(newImage);
    });

    if (firstLoad) {
        firstLoad = false;
        lockPreviewHeightOnce();
    }

    function lockPreviewHeightOnce() {
        const out = document.getElementById('output');
        const firstImg = out.querySelector('img');
        if (!firstImg) return;

        const setMinHeight = () => {
            out.style.minHeight = `${out.offsetHeight}px`;
        };

        if (firstImg.complete) {
            setMinHeight();
        } else {
            firstImg.onload = setMinHeight;
        }
    }
}

async function downloadPDF() {
    generatePDF();
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    const canvas = await html2canvas(renderTarget, { scale: 2 });
    const pages = splitCanvasIntoPages(canvas);

    pages.forEach((page, index) => {
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (page.height * pdfWidth) / page.width;
        let imgData = page.toDataURL('image/jpeg', 1);
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        if (index < pages.length - 1) {
            pdf.addPage();
        }
    });

    const stringifiedVariables = JSON.stringify(variables);
    pdf.addMetadata(stringifiedVariables, 'variables');
    pdf.save('DemandLetter_Final_2.pdf');
    fetch('https://wemakeinter.net/diyPixel/heavyweightPixel.php?event=pdfGenerated');
}

const uploadPDF = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf';
    input.onchange = async function() {
        const file = this.files[0];
        if (!file) return;

        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const text = new TextDecoder().decode(uint8Array);

        const variablesMatch = text.match(/<jspdf:metadata>([^<]*?)<\/jspdf:metadata>/);
        if (variablesMatch && variablesMatch[1]) {
            try {
                const variablesJson = JSON.parse(variablesMatch[1]);
                variables = variablesJson;
                console.log("variables", variables);
                
                document.getElementById('textBodyInput').value = variables.textBody;
                document.getElementById('firmAgeInput').value = new Date().getFullYear() - variables.firmYear;
                document.getElementById('snootinessInput').value = variables.snootiness;
                document.getElementById('firmFloorInput').value = variables.firmFloor;
                document.getElementById('nameSourceInput').value = variables.firmPartnersSource;
                document.getElementById('nameNumberInput').value = variables.firmPartnersNames.length;
                document.getElementById('recipientAddressLine1Input').value = variables.recipientAddressLine1;
                document.getElementById('recipientAddressLine2Input').value = variables.recipientAddressLine2;
                document.getElementById('recipientAddressLine3Input').value = variables.recipientAddressLine3;
                document.getElementById('recipientInput').value = variables.recipientName;
                document.getElementById('reSubjectInput').value = variables.reSubject;

                updateInputNumbers();
                makeHeader();
                makeRecipient();
                makeBody();
                makeFooter();
                generatePDF();
            } catch (e) {
                console.error('Failed to parse variables metadata:', e);
            }
        } else {
            console.log('No variables metadata found in PDF');
        }
    };
    input.click();
};

// Page setup functions
const setPreviewMaxHeight = () => {
    const inputs = document.getElementById('inputs');
    const height = inputs.offsetHeight;
    const preview = document.getElementById('output');
    if (window.innerWidth > 900) {
        preview.style.maxHeight = `${height + 20}px`;
        preview.style.height = `${height + 20}px`;
        preview.style.overflow = "auto";
    }
};

// Language change handler
async function handleLanguageChange() {
    const selectedLang = document.getElementById('languageSelect').value;
    const statusElement = document.getElementById('languageStatus');
    
    try {
        statusElement.textContent = 'Loading...';
        statusElement.className = 'status loading';
        
        await loadLanguage(selectedLang);
        updateAllText();
        generatePDF();
        
        statusElement.textContent = `Language updated to ${currentLanguageData.meta.name}`;
        statusElement.className = 'status success';
        
        setTimeout(() => {
            statusElement.textContent = '';
            statusElement.className = 'status';
        }, 3000);
    } catch (error) {
        statusElement.textContent = 'Failed to load language';
        statusElement.className = 'status error';
        console.error('Language change failed:', error);
    }
}

// Event listeners
window.onload = () => {
    // DIY analytics
    fetch('https://wemakeinter.net/diyPixel/heavyweightPixel.php?event=pageView').catch(() => {});
    
    // Initialize app
    initializeApp().then(() => {
        generatePDF();
        setPreviewMaxHeight();
    });
};

// Set up event listeners after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Language selector
    const updateLanguageBtn = document.getElementById('updateLanguageBtn');
    if (updateLanguageBtn) {
        updateLanguageBtn.addEventListener('click', handleLanguageChange);
    }
    
    // Form controls
    const snootinessInput = document.getElementById('snootinessInput');
    if (snootinessInput) snootinessInput.addEventListener('change', generatePDF);
    
    const nameNumberInput = document.getElementById('nameNumberInput');
    if (nameNumberInput) nameNumberInput.addEventListener('change', changeNumberOfNames);
    
    const firmFloorInput = document.getElementById('firmFloorInput');
    if (firmFloorInput) firmFloorInput.addEventListener('change', generatePDF);
    
    const nameSourceInput = document.getElementById('nameSourceInput');
    if (nameSourceInput) nameSourceInput.addEventListener('change', changeSourceOfNames);
    
    const firmAgeInput = document.getElementById('firmAgeInput');
    if (firmAgeInput) firmAgeInput.addEventListener('change', generatePDF);
    
    // Text inputs and textareas
    document.querySelectorAll('input[type="text"]').forEach(input => {
        input.addEventListener('input', generatePDF);
    });
    
    document.querySelectorAll('textarea').forEach(textarea => {
        textarea.addEventListener('input', generatePDF);
    });
});