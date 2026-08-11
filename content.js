// Miniblox Stats View + Block Highlight Content Script

// Inject the page-context implementation.
const script = document.createElement("script");
script.src = chrome.runtime.getURL("inject.js");
script.onload = () => script.remove();
(document.head || document.documentElement).appendChild(script);

function updateSwitchUI(row, enabled) {
    const button = row.querySelector('button[role="switch"], [role="switch"]');
    if (!button) return;
    button.setAttribute('aria-checked', enabled ? 'true' : 'false');   
    button.style.backgroundColor = enabled ? '#1c452d' : '#742a2a';
    button.style.justifyContent = enabled ? 'flex-start' : 'flex-end';
    const label = button.children[0];
    if (label) {
        label.textContent = enabled ? 'ON' : 'OFF';
    }
    const thumb = button.children[1];
    if (thumb) {
        thumb.style.left = enabled ? 'calc(100% - 1.2em)' : '0.15em';
    }
}

function stripReactInternals(element) {
    if (!element) return;
    const keys = Object.keys(element);
    keys.forEach(key => {
        if (key.startsWith('__react')) {
            delete element[key];
        }
    });
    
    const children = element.children;
    if (children) {
        for (let i = 0; i < children.length; i++) {
            stripReactInternals(children[i]);
        }
    }
}

function createColorPalette(storageKey, onChange) {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.alignItems = 'center';
    container.style.gap = '6px';
    container.style.flexWrap = 'wrap';

    const presetColors = [
        "#ffffff", // White
        "#000000", // Black
        "#ff3b3b", // Red
        "#39ff14", // Green
        "#00e5ff", // Aqua / Cyan
        "#ffe600", // Yellow
        "#ff00e5", // Purple / Pink
        "#ff8a00"  // Orange
    ];

    const buttons = [];

    const pickerWrapper = document.createElement('label');
    pickerWrapper.style.position = 'relative';
    pickerWrapper.style.width = '24px';
    pickerWrapper.style.height = '24px';
    pickerWrapper.style.borderRadius = '50%';
    pickerWrapper.style.border = '2px solid black';
    pickerWrapper.style.cursor = 'pointer';
    pickerWrapper.style.display = 'flex';
    pickerWrapper.style.alignItems = 'center';
    pickerWrapper.style.justifyContent = 'center';
    pickerWrapper.style.fontSize = '12px';
    pickerWrapper.style.boxSizing = 'border-box';

    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.style.position = 'absolute';
    colorInput.style.inset = '0';
    colorInput.style.width = '100%';
    colorInput.style.height = '100%';
    colorInput.style.opacity = '0';
    colorInput.style.cursor = 'pointer';

    pickerWrapper.appendChild(colorInput);
    pickerWrapper.appendChild(document.createTextNode('🎨'));

    function updateSelection() {
        const activeColor = (localStorage.getItem(storageKey) || "#ffffff").toLowerCase();
        
        let isPreset = false;
        buttons.forEach(btn => {
            const btnColor = btn.dataset.color.toLowerCase();
            const isSelected = btnColor === activeColor;
            if (isSelected) isPreset = true;

            btn.style.boxShadow = isSelected ? '0 0 0 2px #fff' : 'none';
            btn.style.outline = isSelected ? '1px solid black' : 'none';
        });

        colorInput.value = activeColor;
        if (!isPreset) {
            pickerWrapper.style.background = activeColor;
            pickerWrapper.style.boxShadow = '0 0 0 2px #fff';
            pickerWrapper.style.outline = '1px solid black';
        } else {
            pickerWrapper.style.background = 'linear-gradient(45deg, red, orange, yellow, green, blue, purple)';
            pickerWrapper.style.boxShadow = 'none';
            pickerWrapper.style.outline = 'none';
        }
    }

    presetColors.forEach(color => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.color = color;
        btn.style.width = '24px';
        btn.style.height = '24px';
        btn.style.borderRadius = '50%';
        btn.style.backgroundColor = color;
        btn.style.border = '2px solid black';
        btn.style.cursor = 'pointer';
        btn.style.padding = '0';
        btn.style.flexShrink = '0';
        btn.style.boxSizing = 'border-box';
        
        btn.addEventListener('click', () => {
            localStorage.setItem(storageKey, color);
            window.postMessage({ type: "MINIBLOX_PLAY_SOUND", sound: "random.click" }, "*");
            updateSelection();
            if (onChange) onChange(color);
            window.postMessage({ type: "MINIBLOX_REFRESH_BLOCK_HIGHLIGHT" }, "*");
        });

        container.appendChild(btn);
        buttons.push(btn);
    });

    colorInput.addEventListener('input', (e) => {
        const color = e.target.value;
        localStorage.setItem(storageKey, color);
        updateSelection();
        if (onChange) onChange(color);
        window.postMessage({ type: "MINIBLOX_REFRESH_BLOCK_HIGHLIGHT" }, "*");
    });

    container.appendChild(pickerWrapper);
    updateSelection();

    container.refreshUI = updateSelection;

    return container;
}

function cleanClonedRow(row, suffix) {
    stripReactInternals(row);

    const elementsWithId = row.querySelectorAll('[id]');
    elementsWithId.forEach(el => {
        el.id = el.id + '_' + suffix;
    });
    const labels = row.querySelectorAll('label[for]');
    labels.forEach(el => {
        const oldFor = el.getAttribute('for');
        if (oldFor) {
            el.setAttribute('for', oldFor + '_' + suffix);
        }
    });
}

function getExperimentalSection() {
    const headings = document.querySelectorAll('h2, h3, h1, .chakra-heading, [class*="Heading"]');
    for (const h of headings) {
        if (h.textContent.trim().toUpperCase() === "EXPERIMENTAL") return h.parentElement;
    }
    return null;
}

function createSettingsSection() {
    const experimentalSection = getExperimentalSection();
    if (!experimentalSection) return null;

    let section = document.getElementById("statsBlockHighlightSection");
    if (!section) {
        section = experimentalSection.cloneNode(true);
        section.id = "statsBlockHighlightSection";

        const heading = section.querySelector('h2, h3, h1, .chakra-heading, [class*="Heading"]');
        if (heading) heading.textContent = "EXTRA";

        const options = section.querySelector('.chakra-stack, [class*="chakra-stack"], div:nth-child(2)');
        if (options) options.innerHTML = "";

        experimentalSection.insertAdjacentElement("afterend", section);
    }
    return section;
}

function getOptionsContainer(section) {
    return section && section.querySelector('.chakra-stack, [class*="chakra-stack"], div:nth-child(2)');
}

function getOriginalOptionRow(experimentalSection) {
    return experimentalSection.querySelector('.chakra-stack > div, [class*="chakra-stack"] > div, div:nth-child(2) > div');
}

function ensureToggleRow(container, template, rowId, labelText, storageKey, defaultValue = true) {
    let row = document.getElementById(rowId);
    const getValue = () => {
        const stored = localStorage.getItem(storageKey);
        return stored === null ? defaultValue : stored === "true";
    };

    if (!row) {
        row = template.cloneNode(true);
        row.id = rowId;
        cleanClonedRow(row, rowId);

        const button = row.querySelector('button[role="switch"], [role="switch"]');
        if (button) {
            button.addEventListener("mouseenter", () => {
                button.style.backgroundColor = getValue() ? "#22543d" : "#9b2c2c";
            });
            button.addEventListener("mouseleave", () => {
                button.style.backgroundColor = getValue() ? "#1c452d" : "#742a2a";
            });
        }

        const texts = row.querySelectorAll("span, p, div");
        for (const el of texts) {
            if (el.children.length === 0 && el.textContent.trim() !== "") {
                el.textContent = labelText;
                break;
            }
        }

        row.style.cursor = "pointer";
        row.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const next = !getValue();
            localStorage.setItem(storageKey, String(next));
            updateSwitchUI(row, next);

            if (storageKey === "miniblox_blockhighlight") {
                window.postMessage({ type: "MINIBLOX_REFRESH_BLOCK_HIGHLIGHT" }, "*");
            }
        });
        container.appendChild(row);
    }

    updateSwitchUI(row, getValue());
}

function ensureColorRow(container, template) {
    const rowId = "blockHighlightColorRow";
    let row = document.getElementById(rowId);
    if (row) {
        const palette = row.querySelector("[data-color-palette]");
        if (palette && typeof palette.refreshUI === "function") palette.refreshUI();
        return;
    }

    row = template.cloneNode(true);
    row.id = rowId;
    cleanClonedRow(row, "blockhighlightcolor");

    const switchBtn = row.querySelector('button[role="switch"], [role="switch"]');
    if (switchBtn && switchBtn.parentElement) {
        const control = switchBtn.parentElement;
        control.innerHTML = "";
        const palette = createColorPalette("miniblox_blockhighlight_color");
        palette.setAttribute("data-color-palette", "");
        control.appendChild(palette);
    }

    const texts = row.querySelectorAll("span, p, div");
    for (const el of texts) {
        if (el.children.length === 0 && el.textContent.trim() !== "") {
            el.textContent = "Block Highlight Color";
            break;
        }
    }
    row.style.cursor = "default";
    container.appendChild(row);
}

function ensureThicknessRow(container, template) {
    const rowId = "blockHighlightThicknessRow";
    let row = document.getElementById(rowId);
    if (row && typeof row.refreshUI === "function") {
        row.refreshUI();
        return;
    }

    row = template.cloneNode(true);
    row.id = rowId;
    cleanClonedRow(row, "blockhighlightthickness");

    const texts = row.querySelectorAll("span, p, div");
    for (const el of texts) {
        if (el.children.length === 0 && el.textContent.trim() !== "") {
            el.textContent = "Block Highlight Thickness";
            break;
        }
    }

    const switchBtn = row.querySelector('button[role="switch"], [role="switch"]');
    if (!switchBtn || !switchBtn.parentElement) return;

    const control = switchBtn.parentElement;
    control.innerHTML = "";

    const valueSpan = document.createElement("p");
    valueSpan.className = "css-1cwkhm2";
    control.appendChild(valueSpan);

    const sliderWrapper = document.createElement("div");
    sliderWrapper.className = "chakra-slider__root css-1ryyl91";
    sliderWrapper.setAttribute("data-scope", "slider");
    sliderWrapper.setAttribute("data-part", "root");
    sliderWrapper.setAttribute("data-orientation", "horizontal");
    sliderWrapper.style.cssText = "--slider-thumb-width: 10px; --slider-thumb-height: 17px;";

    const trackControl = document.createElement("div");
    trackControl.className = "chakra-slider__control css-1ovrc0l";
    trackControl.setAttribute("data-scope", "slider");
    trackControl.setAttribute("data-part", "control");
    trackControl.setAttribute("data-orientation", "horizontal");
    trackControl.style.cssText = "touch-action:none;user-select:none;position:relative;";
    sliderWrapper.appendChild(trackControl);

    const track = document.createElement("div");
    track.className = "chakra-slider__track css-1dbmkvp";
    track.setAttribute("data-scope", "slider");
    track.setAttribute("data-part", "track");
    track.setAttribute("data-orientation", "horizontal");
    track.style.position = "relative";
    trackControl.appendChild(track);

    const range = document.createElement("div");
    range.className = "chakra-slider__range css-hlrct6";
    range.setAttribute("data-scope", "slider");
    range.setAttribute("data-part", "range");
    range.setAttribute("data-orientation", "horizontal");
    range.style.position = "absolute";
    range.style.left = "var(--slider-range-start)";
    range.style.right = "var(--slider-range-end)";
    track.appendChild(range);

    const thumb = document.createElement("div");
    thumb.className = "chakra-slider__thumb css-p2jxjp";
    thumb.setAttribute("data-scope", "slider");
    thumb.setAttribute("data-part", "thumb");
    thumb.setAttribute("data-orientation", "horizontal");
    thumb.setAttribute("role", "slider");
    thumb.style.position = "absolute";
    thumb.style.transform = "var(--slider-thumb-transform)";
    thumb.style.insetInlineStart = "var(--slider-thumb-offset-0)";
    trackControl.appendChild(thumb);

    control.appendChild(sliderWrapper);

    const min = 1, max = 4;
    const getValue = () => Math.max(min, Math.min(max, parseInt(localStorage.getItem("miniblox_blockhighlight_thickness") || "1")));

    function update(val) {
        const pct = (val - min) / (max - min);
        sliderWrapper.style.setProperty("--slider-thumb-offset-0", `calc(${pct * 100}% - -0.9px)`);
        sliderWrapper.style.setProperty("--slider-thumb-transform", "translateX(-50%)");
        sliderWrapper.style.setProperty("--slider-range-start", "0%");
        sliderWrapper.style.setProperty("--slider-range-end", `${(1 - pct) * 100}%`);
        valueSpan.textContent = `${val}px`;
    }

    let dragging = false;
    const setFromX = (clientX, playSound = true) => {
        const rect = track.getBoundingClientRect();
        let pct = (clientX - rect.left) / rect.width;
        pct = Math.max(0, Math.min(1, pct));
        const val = Math.max(min, Math.min(max, Math.round(min + pct * (max - min))));
        const current = getValue();
        if (val !== current) {
            localStorage.setItem("miniblox_blockhighlight_thickness", String(val));
            update(val);
            window.postMessage({ type: "MINIBLOX_REFRESH_BLOCK_HIGHLIGHT" }, "*");
        }
    };

    const onMove = e => dragging && setFromX(e.clientX, false);
    const onUp = () => {
        dragging = false;
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
    };
    sliderWrapper.addEventListener("mousedown", e => {
        dragging = true;
        setFromX(e.clientX);
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
    });

    row.refreshUI = () => update(getValue());
    row.style.cursor = "default";
    container.appendChild(row);
    row.refreshUI();
}

function injectStatsAndBlockHighlightSettings() {
    const experimentalSection = getExperimentalSection();
    if (!experimentalSection) return;

    const originalRow = getOriginalOptionRow(experimentalSection);
    if (!originalRow) return;

    const section = createSettingsSection();
    const container = getOptionsContainer(section);
    if (!container) return;

    ensureToggleRow(container, originalRow, "statsViewOptionRow", "Stats View", "miniblox_statsview", true);
    ensureToggleRow(container, originalRow, "blockHighlightOptionRow", "Block Highlight", "miniblox_blockhighlight", true);
    ensureColorRow(container, originalRow);
    ensureThicknessRow(container, originalRow);
}

const settingsObserver = new MutationObserver(() => injectStatsAndBlockHighlightSettings());
settingsObserver.observe(document.documentElement, { childList: true, subtree: true });
injectStatsAndBlockHighlightSettings();
