// Miniblox Stats View Content Script

const script = document.createElement("script");
script.src = chrome.runtime.getURL("inject.js");
script.onload = () => script.remove();
(document.head || document.documentElement).appendChild(script);

function updateSwitchUI(row, enabled) {
    const button = row.querySelector('button[role="switch"], [role="switch"]');
    if (!button) return;
    button.setAttribute('aria-checked', enabled ? 'true' : 'false');
    button.style.backgroundColor = enabled ? '#124a28' : '#511111';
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

function setupClonedButton(button, storageKey) {
    if (!button) return;
    button.style.transition = 'background-color 0.15s ease, justify-content 0.15s ease';

    button.addEventListener('mouseenter', () => {
        const isCurrentlyEnabled = localStorage.getItem(storageKey) !== "false";
        button.style.backgroundColor = isCurrentlyEnabled ? '#22543d' : '#9b2c2c'; // green.700 / red.700
    });
    
    button.addEventListener('mouseleave', () => {
        const isCurrentlyEnabled = localStorage.getItem(storageKey) !== "false";
        button.style.backgroundColor = isCurrentlyEnabled ? '#1c452d' : '#742a2a'; // green.800 / red.800
    });
}

function injectStatsBlockHighlightSettings() {
    const headings = document.querySelectorAll('h2, h3, h1, .chakra-heading, [class*="Heading"]');
    let experimentalHeading = null;
    for (const h of headings) {
        if (h.textContent.trim().toUpperCase() === 'EXPERIMENTAL') {
            experimentalHeading = h;
            break;
        }
    }
    
    if (!experimentalHeading) return;
    
    const experimentalSection = experimentalHeading.parentElement;
    if (!experimentalSection) return;
    
    const extraId = 'extraSettingsSection';
    let extraSection = document.getElementById(extraId);
    
    const originalOptionRow = experimentalSection.querySelector('.chakra-stack > div, [class*="chakra-stack"] > div, div:nth-child(2) > div');
    if (!originalOptionRow) return;

    if (!extraSection) {
        extraSection = experimentalSection.cloneNode(true);
        extraSection.id = extraId;
        
        const cloneHeading = extraSection.querySelector('h2, h3, h1, .chakra-heading, [class*="Heading"]');
        if (cloneHeading) {
            cloneHeading.textContent = 'EXTRA';
        }
        
        const optionsContainer = extraSection.querySelector('.chakra-stack, [class*="chakra-stack"], div:nth-child(2)');
        if (optionsContainer) {
            optionsContainer.innerHTML = '';
        }
        experimentalSection.insertAdjacentElement('afterend', extraSection);
    }
    
    const optionsContainer = extraSection.querySelector('.chakra-stack, [class*="chakra-stack"], div:nth-child(2)');
    if (!optionsContainer) return;
    
    function ensureOptionRow(rowId, labelText, storageKey, suffix, defaultVal = true) {
        let row = document.getElementById(rowId);
        
        const getVal = () => {
            const stored = localStorage.getItem(storageKey);
            if (stored === null) return defaultVal;
            return stored === "true";
        };
        const currentEnabled = getVal();
        
        if (row) {
            const button = row.querySelector('button[role="switch"], [role="switch"]');
            if (button && (button.getAttribute('aria-checked') === 'true') !== currentEnabled) {
                updateSwitchUI(row, currentEnabled);
            }
        } else {
            row = originalOptionRow.cloneNode(true);
            row.id = rowId;
            cleanClonedRow(row, suffix);
            
            const button = row.querySelector('button[role="switch"], [role="switch"]');
            if (button) setupClonedButton(button, storageKey);
            
            const texts = row.querySelectorAll('span, p, div');
            for (const el of texts) {
                if (el.children.length === 0 && el.textContent.trim() !== '') {
                    el.textContent = labelText;
                    break;
                }
            }
            
            row.style.cursor = 'pointer';
            row.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const enabled = getVal();
                localStorage.setItem(storageKey, !enabled ? "true" : "false");
                updateSwitchUI(row, !enabled);
                window.postMessage({ type: "MINIBLOX_PLAY_SOUND", sound: "random.click" }, "*");
                window.postMessage({ type: "MINIBLOX_REFRESH_BLOCK_HIGHLIGHT" }, "*");
            });
            updateSwitchUI(row, currentEnabled);
            optionsContainer.appendChild(row);
        }
    }
    
    function ensureColorPaletteRow(rowId, labelText, storageKey, suffix) {
        let row = document.getElementById(rowId);
        if (row) {
            const palette = row.querySelector('[data-color-palette]');
            if (palette && typeof palette.refreshUI === 'function') {
                palette.refreshUI();
            }
        } else {
            row = originalOptionRow.cloneNode(true);
            row.id = rowId;
            cleanClonedRow(row, suffix);
            
            const switchBtn = row.querySelector('button[role="switch"], [role="switch"]');
            if (switchBtn) {
                const controlContainer = switchBtn.parentElement;
                if (controlContainer) {
                    controlContainer.innerHTML = '';
                    const palette = createColorPalette(storageKey);
                    palette.setAttribute('data-color-palette', '');
                    controlContainer.appendChild(palette);
                }
            }
            
            const texts = row.querySelectorAll('span, p, div');
            for (const el of texts) {
                if (el.children.length === 0 && el.textContent.trim() !== '') {
                    el.textContent = labelText;
                    break;
                }
            }
            
            row.style.cursor = 'default';
            optionsContainer.appendChild(row);
        }
    }

    function createFallbackSliderRow(originalOptionRow, rowId, labelText, storageKey, suffix, min, max, defaultValue, valueFormat, step = 1) {
        const row = originalOptionRow.cloneNode(true);
        row.id = rowId;
        cleanClonedRow(row, suffix);
        
        const texts = row.querySelectorAll('span, p, div');
        for (const el of texts) {
            if (el.children.length === 0 && el.textContent.trim() !== '') {
                el.textContent = labelText;
                break;
            }
        }
        
        const switchBtn = row.querySelector('button[role="switch"], [role="switch"]');
        if (!switchBtn) return null;
        
        const controlContainer = switchBtn.parentElement;
        if (!controlContainer) return null;
        
        controlContainer.innerHTML = '';
        controlContainer.className = 'css-1x7s3ct'; 
        
        const valueSpan = document.createElement('p');
        valueSpan.className = 'css-1cwkhm2';
        controlContainer.appendChild(valueSpan);
        
        const sliderWrapper = document.createElement('div');
        sliderWrapper.className = 'chakra-slider__root css-1ryyl91';
        sliderWrapper.setAttribute('data-scope', 'slider');
        sliderWrapper.setAttribute('data-part', 'root');
        sliderWrapper.setAttribute('data-orientation', 'horizontal');
        sliderWrapper.style.cssText = '--slider-thumb-width: 10px; --slider-thumb-height: 17px;';
        
        const controlTrack = document.createElement('div');
        controlTrack.className = 'chakra-slider__control css-1ovrc0l';
        controlTrack.setAttribute('data-scope', 'slider');
        controlTrack.setAttribute('data-part', 'control');
        controlTrack.setAttribute('data-orientation', 'horizontal');
        controlTrack.style.cssText = 'touch-action: none; user-select: none; position: relative;';
        sliderWrapper.appendChild(controlTrack);
        
        const track = document.createElement('div');
        track.className = 'chakra-slider__track css-1dbmkvp';
        track.setAttribute('data-scope', 'slider');
        track.setAttribute('data-part', 'track');
        track.setAttribute('data-orientation', 'horizontal');
        track.style.position = 'relative';
        controlTrack.appendChild(track);
        
        const filledTrack = document.createElement('div');
        filledTrack.className = 'chakra-slider__range css-hlrct6';
        filledTrack.setAttribute('data-scope', 'slider');
        filledTrack.setAttribute('data-part', 'range');
        filledTrack.setAttribute('data-orientation', 'horizontal');
        filledTrack.style.position = 'absolute';
        filledTrack.style.left = 'var(--slider-range-start)';
        filledTrack.style.right = 'var(--slider-range-end)';
        track.appendChild(filledTrack);
        
        const thumb = document.createElement('div');
        thumb.className = 'chakra-slider__thumb css-p2jxjp';
        thumb.setAttribute('data-scope', 'slider');
        thumb.setAttribute('data-part', 'thumb');
        thumb.setAttribute('data-orientation', 'horizontal');
        thumb.setAttribute('role', 'slider');
        thumb.style.position = 'absolute';
        thumb.style.transform = 'var(--slider-thumb-transform)';
        thumb.style.insetInlineStart = 'var(--slider-thumb-offset-0)';
        controlTrack.appendChild(thumb);
        
        controlContainer.appendChild(sliderWrapper);
        row.style.cursor = 'default';
        
        function updateSliderUI(val) {
            const pct = (val - min) / (max - min);
            const pctStr = (pct * 100) + '%';
            const offsetStr = `calc(${pct * 100}% - -0.9px)`;
            const endPctStr = ((1 - pct) * 100) + '%';
            
            sliderWrapper.style.setProperty('--slider-thumb-offset-0', offsetStr);
            sliderWrapper.style.setProperty('--slider-thumb-transform', 'translateX(-50%)');
            sliderWrapper.style.setProperty('--slider-range-start', '0%');
            sliderWrapper.style.setProperty('--slider-range-end', endPctStr);
            
            valueSpan.textContent = valueFormat(val);
        }
        
        const initialVal = parseInt(localStorage.getItem(storageKey) || defaultValue);
        updateSliderUI(initialVal);
        
        let valAtDragStart = initialVal;
        let valueHasChangedDuringDrag = false;
        
        function handleValueChange(clientX, playSound) {
            const rect = track.getBoundingClientRect();
            let pct = (clientX - rect.left) / rect.width;
            pct = Math.max(0, Math.min(1, pct));
            
            let val = min + pct * (max - min);
            val = Math.round((val - min) / step) * step + min;
            val = Math.max(min, Math.min(max, val));
            
            const currentVal = parseInt(localStorage.getItem(storageKey) || defaultValue);
            
            if (val !== currentVal) {
                localStorage.setItem(storageKey, val.toString());
                updateSliderUI(val);
                if (playSound) {
                    window.postMessage({ type: "MINIBLOX_PLAY_SOUND", sound: "random.click" }, "*");
                }
                if (storageKey === 'miniblox_blockhighlight_thickness') {
                    window.postMessage({ type: "MINIBLOX_REFRESH_BLOCK_HIGHLIGHT" }, "*");
                }
            }
        }
        
        let isDragging = false;
        
        const onMouseDown = (e) => {
            isDragging = true;
            valAtDragStart = parseInt(localStorage.getItem(storageKey) || defaultValue);
            valueHasChangedDuringDrag = false;
            
            const rect = track.getBoundingClientRect();
            let pct = (e.clientX - rect.left) / rect.width;
            pct = Math.max(0, Math.min(1, pct));
            
            let clickedVal = min + pct * (max - min);
            clickedVal = Math.round((clickedVal - min) / step) * step + min;
            clickedVal = Math.max(min, Math.min(max, clickedVal));
            
            handleValueChange(e.clientX, clickedVal !== valAtDragStart);
            
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        };
        
        const onMouseMove = (e) => {
            if (isDragging) {
                const currentVal = parseInt(localStorage.getItem(storageKey) || defaultValue);
                const rect = track.getBoundingClientRect();
                let pct = (e.clientX - rect.left) / rect.width;
                pct = Math.max(0, Math.min(1, pct));
                
                let targetVal = min + pct * (max - min);
                targetVal = Math.round((targetVal - min) / step) * step + min;
                targetVal = Math.max(min, Math.min(max, targetVal));
                
                if (targetVal !== currentVal) {
                    valueHasChangedDuringDrag = true;
                    handleValueChange(e.clientX, false);
                }
            }
        };
        
        const onMouseUp = () => {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            
            if (valueHasChangedDuringDrag) {
                const finalVal = parseInt(localStorage.getItem(storageKey) || defaultValue);
                if (finalVal !== valAtDragStart) {
                    window.postMessage({ type: "MINIBLOX_PLAY_SOUND", sound: "random.click" }, "*");
                }
            }
        };
        
        sliderWrapper.addEventListener('mousedown', onMouseDown);
        
        const onTouchStart = (e) => {
            if (!e.touches[0]) return;
            isDragging = true;
            valAtDragStart = parseInt(localStorage.getItem(storageKey) || defaultValue);
            valueHasChangedDuringDrag = false;
            
            const rect = track.getBoundingClientRect();
            let pct = (e.touches[0].clientX - rect.left) / rect.width;
            pct = Math.max(0, Math.min(1, pct));
            
            let clickedVal = min + pct * (max - min);
            clickedVal = Math.round((clickedVal - min) / step) * step + min;
            clickedVal = Math.max(min, Math.min(max, clickedVal));
            handleValueChange(e.touches[0].clientX, clickedVal !== valAtDragStart);
            document.addEventListener('touchmove', onTouchMove);
            document.addEventListener('touchend', onTouchEnd);
        };
        
        const onTouchMove = (e) => {
            if (isDragging && e.touches[0]) {
                const currentVal = parseInt(localStorage.getItem(storageKey) || defaultValue);
                const rect = track.getBoundingClientRect();
                let pct = (e.touches[0].clientX - rect.left) / rect.width;
                pct = Math.max(0, Math.min(1, pct));
                
                let targetVal = min + pct * (max - min);
                targetVal = Math.round((targetVal - min) / step) * step + min;
                targetVal = Math.max(min, Math.min(max, targetVal));
                
                if (targetVal !== currentVal) {
                    valueHasChangedDuringDrag = true;
                    handleValueChange(e.touches[0].clientX, false);
                }
            }
        };
        
        const onTouchEnd = () => {
            isDragging = false;
            document.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('touchend', onTouchEnd);
            
            if (valueHasChangedDuringDrag) {
                const finalVal = parseInt(localStorage.getItem(storageKey) || defaultValue);
                if (finalVal !== valAtDragStart) {
                    window.postMessage({ type: "MINIBLOX_PLAY_SOUND", sound: "random.click" }, "*");
                }
            }
        };
        
        sliderWrapper.addEventListener('touchstart', onTouchStart, { passive: true });
        
        row.refreshUI = () => {
            const val = parseInt(localStorage.getItem(storageKey) || defaultValue);
            updateSliderUI(val);
        };
        
        return row;
    }

    function ensureSliderRow(rowId, labelText, storageKey, suffix, min = 1, max = 4, defaultValue = "1", valueFormat = (val) => val + 'px', step = 1) {
        let row = document.getElementById(rowId);
        if (row) {
            if (typeof row.refreshUI === 'function') {
                row.refreshUI();
            }
        } else {
            row = createFallbackSliderRow(originalOptionRow, rowId, labelText, storageKey, suffix, min, max, defaultValue, valueFormat, step);
            if (row) {
                optionsContainer.appendChild(row);
            }
        }
    }
    
    ensureOptionRow('statsViewOptionRow', 'Stats View', 'miniblox_statsview', 'statsview', true);
    
    ensureOptionRow('blockHighlightOptionRow', 'Block Highlight', 'miniblox_blockhighlight', 'blockhighlight', true);
    
    ensureColorPaletteRow('blockHighlightColorRow', 'Block Highlight Color', 'miniblox_blockhighlight_color', 'blockhighlightcolor');

    ensureSliderRow('blockHighlightThicknessRow', 'Block Highlight Thickness', 'miniblox_blockhighlight_thickness', 'blockhighlightthickness');

    ensureOptionRow('statsViewOptionRow', 'Stats View', 'miniblox_statsview', 'statsview', true);
    ensureOptionRow('blockHighlightOptionRow', 'Block Highlight', 'miniblox_blockhighlight', 'blockhighlight', true);
    ensureColorPaletteRow('blockHighlightColorRow', 'Block Highlight Color', 'miniblox_blockhighlight_color', 'blockhighlightcolor');
    ensureSliderRow('blockHighlightThicknessRow', 'Block Highlight Thickness', 'miniblox_blockhighlight_thickness', 'blockhighlightthickness');
}
setInterval(() => {
    try {
        injectStatsBlockHighlightSettings();
    } catch (e) {
    }
}, 500);
