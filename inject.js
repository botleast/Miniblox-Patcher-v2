// Miniblox Stats View + Block Highlight Injected Script
(function() {
    "use strict";

    // Shared game-instance lookup
    function findGameInstance() {
        const candidates = [
            document.getElementById("root"),
            document.querySelector("canvas"),
            document.body,
            ...document.querySelectorAll("#root *")
        ];
        
        for (const el of candidates) {
            if (!el) continue;
            const keys = Object.keys(el);
            const fiberKey = keys.find(k => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$') || k.startsWith('__reactContainer$'));
            if (!fiberKey) continue;
            
            let fiber = el[fiberKey];
            while (fiber) {
                if (fiber.stateNode) {
                    if (typeof fiber.stateNode.queue === 'function' && typeof fiber.stateNode.connect === 'function') {
                        return fiber.stateNode;
                    }
                    if (fiber.stateNode.game && typeof fiber.stateNode.game.queue === 'function' && typeof fiber.stateNode.game.connect === 'function') {
                        return fiber.stateNode.game;
                    }
                }
                if (fiber.memoizedProps) {
                    if (fiber.memoizedProps.game && typeof fiber.memoizedProps.game.queue === 'function' && typeof fiber.memoizedProps.game.connect === 'function') {
                        return fiber.memoizedProps.game;
                    }
                    for (const propName in fiber.memoizedProps) {
                        const val = fiber.memoizedProps[propName];
                        if (val && typeof val === 'object' && typeof val.queue === 'function' && typeof val.connect === 'function') {
                            return val;
                        }
                    }
                }
                fiber = fiber.return;
            }
        }
        return null;
    }

    // Block Highlight
    function initBlockHighlight() {
        const scriptTag = document.querySelector('script[src*="/assets/index-"]');
        if (!scriptTag) {
            setTimeout(initBlockHighlight, 100);
            return;
        }

        import(scriptTag.src).then(module => {
            let playerControllerProto = null;

            for (const key in module) {
                try {
                    const exp = module[key];
                    if (typeof exp === "object" && exp && typeof exp.getTargetedBlockCoords === "function") {
                        playerControllerProto = Object.getPrototypeOf(exp);
                        break;
                    }
                    if (typeof exp === "function" && exp.prototype &&
                        typeof exp.prototype.getTargetedBlockCoords === "function") {
                        playerControllerProto = exp.prototype;
                        break;
                    }
                } catch (e) {}
            }

                                function applySelectBoxThickness(selectBox, thicknessVal, colorHex) {
                        const level = parseInt(thicknessVal || "1");
                        if (!selectBox._thickChildren || selectBox._thickLevel !== level) {
                            if (selectBox._thickChildren) {
                                selectBox._thickChildren.forEach(child => {
                                    selectBox.remove(child);
                                    if (child.material) child.material.dispose();
                                });
                            }
                            selectBox._thickChildren = [];
                            selectBox._thickLevel = level;

                            if (level > 1) {
                                const Box3HelperClass = selectBox.constructor;
                                const LineSegmentsClass = Object.getPrototypeOf(Box3HelperClass);
                                const LineBasicMaterialClass = selectBox.material.constructor;
                                const color = new selectBox.material.color.constructor(colorHex);
                                const d = 0.001; 
                                const localD = d * 2;
                                
                                const offsets = [];
                                if (level >= 2) {
                                    offsets.push([localD, 0, 0], [-localD, 0, 0], [0, localD, 0], [0, -localD, 0], [0, 0, localD], [0, 0, -localD]);
                                    const localD2 = localD * 0.7;
                                    offsets.push(
                                        [localD2, localD2, 0], [-localD2, localD2, 0], [localD2, -localD2, 0], [-localD2, -localD2, 0],
                                        [0, localD2, localD2], [0, -localD2, localD2], [0, localD2, -localD2], [0, -localD2, -localD2],
                                        [localD2, 0, localD2], [-localD2, 0, localD2], [localD2, 0, -localD2], [-localD2, 0, -localD2]
                                    );
                                    const localD3 = localD * 1.4;
                                    offsets.push([localD3, 0, 0], [-localD3, 0, 0], [0, localD3, 0], [0, -localD3, 0], [0, 0, localD3], [0, 0, -localD3]);
                                }
                                if (level >= 3) {
                                    const localD4 = localD * 1.7;
                                    offsets.push(
                                        [localD4, localD4, 0], [-localD4, localD4, 0], [localD4, -localD4, 0], [-localD4, -localD4, 0],
                                        [0, localD4, localD4], [0, -localD4, localD4], [0, localD4, -localD4], [0, -localD4, -localD4],
                                        [localD4, 0, localD4], [-localD4, 0, localD4], [localD4, 0, -localD4], [-localD4, 0, -localD4]
                                    );
                                    const localD5 = localD * 2.0;
                                    offsets.push(
                                        [localD5, localD5, localD5], [-localD5, localD5, localD5], [localD5, -localD5, localD5], [-localD5, -localD5, localD5],
                                        [localD5, localD5, -localD5], [-localD5, localD5, -localD5], [localD5, -localD5, -localD5], [-localD5, -localD5, -localD5]
                                    );
                                }
                                if (level >= 4) {
                                    const localD6 = localD * 2.4;
                                    offsets.push(
                                        [localD6, localD6, 0], [-localD6, localD6, 0], [localD6, -localD6, 0], [-localD6, -localD6, 0],
                                        [0, localD6, localD6], [0, -localD6, localD6], [0, localD6, -localD6], [0, -localD6, -localD6],
                                        [localD6, 0, localD6], [-localD6, 0, localD6], [localD6, 0, -localD6], [-localD6, 0, -localD6]
                                    );
                                    const localD7 = localD * 2.8;
                                    offsets.push([localD7, 0, 0], [-localD7, 0, 0], [0, localD7, 0], [0, -localD7, 0], [0, 0, localD7], [0, 0, -localD7]);
                                    const localD8 = localD * 3.1;
                                    offsets.push(
                                        [localD8, localD8, 0], [-localD8, localD8, 0], [localD8, -localD8, 0], [-localD8, -localD8, 0],
                                        [0, localD8, localD8], [0, -localD8, localD8], [0, localD8, -localD8], [0, -localD8, -localD8],
                                        [localD8, 0, localD8], [-localD8, 0, localD8], [localD8, 0, -localD8], [-localD8, 0, -localD8]
                                    );
                                }
                                offsets.forEach(offset => {
                                    const cloneMaterial = new LineBasicMaterialClass({ color: color, toneMapped: false });
                                    const clone = new LineSegmentsClass(selectBox.geometry, cloneMaterial);
                                    clone.position.set(offset[0], offset[1], offset[2]);
                                    selectBox.add(clone);
                                    selectBox._thickChildren.push(clone);
                                });
                            }
                        } else {
                            selectBox._thickChildren.forEach(child => {
                                if (child.material && child.material.color) {
                                    child.material.color.set(colorHex);
                                }
                            });
                        }
                    }
                    window.minibloxApplySelectBoxThickness = applySelectBoxThickness;

            if (playerControllerProto && typeof playerControllerProto.select === "function" &&
                !playerControllerProto.__statsBlockHighlightPatched) {
                playerControllerProto.__statsBlockHighlightPatched = true;
                const originalSelect = playerControllerProto.select;

                playerControllerProto.select = function() {
                    originalSelect.apply(this, arguments);

                    const game = window.miniblox;
                    if (game && game.player && game.player.selectBox) {
                        const selectBox = game.player.selectBox;

                        if (localStorage.getItem("miniblox_blockhighlight") === "false") {
                            selectBox.visible = false;
                            return;
                        }

                        selectBox.visible = true;
                        const color = localStorage.getItem("miniblox_blockhighlight_color") || "#ffffff";
                        if (selectBox.material && selectBox.material.color) {
                            selectBox.material.color.set(color);
                        }

                        const thickness = localStorage.getItem("miniblox_blockhighlight_thickness") || "1";
                        applySelectBoxThickness(selectBox, thickness, color);
                    }
                };
            }
        }).catch(() => setTimeout(initBlockHighlight, 1000));
    }

    // Stats View
        const originalMapSet = Map.prototype.set;
    Map.prototype.set = function(key, value) {
        if (value && typeof value === 'object' && 
            'text' in value && 'color' in value && 
            'x' in value && 'y' in value && 'z' in value && 
            'opacity' in value) {
            if (localStorage.getItem("miniblox_statsview") !== "false") {
                try {
                    const entityId = key;
                    const game = window.miniblox;
                    
                    if (game && game.world && game.world.entities) {
                        const entity = game.world.entities.get(entityId);
                        if (entity) {
                            let healthRaw = typeof entity.getHealth === 'function' ? entity.getHealth() : 20;
                            if (entity.id === game.player.id) {
                                healthRaw = game.player.getHealth();
                            }
                            const health = parseFloat(Number(healthRaw).toFixed(1));
                            let inventory = entity.inventory;
                            if (entity.id === game.player.id) {
                                inventory = game.player.inventory;
                            }

                            let sharpLvl = 0;
                            let totalProt = 0;

                            if (inventory) {
                                const activeIndex = inventory.currentItem !== undefined ? inventory.currentItem : 0;
                                const mainHandItem = Array.isArray(inventory.main) ? inventory.main[activeIndex] : null;
                                if (mainHandItem && mainHandItem.data && mainHandItem.data.ench && Array.isArray(mainHandItem.data.ench)) {
                                    const found = mainHandItem.data.ench.find(e => e.id === 16);
                                    if (found) sharpLvl = found.lvl;
                                }

                                if (Array.isArray(inventory.armor)) {
                                    inventory.armor.forEach(armorItem => {
                                        if (armorItem && armorItem.data && armorItem.data.ench && Array.isArray(armorItem.data.ench)) {
                                            const found = armorItem.data.ench.find(e => e.id === 0);
                                            if (found) totalProt += found.lvl;
                                        }
                                    });
                                }
                            }

                            if (totalProt > 20) totalProt = 20;

                            let statsText = `\\red\\❤️ ${health}`;
                            if (sharpLvl > 0) statsText += ` \\aqua\\⚔️ ${sharpLvl}`;
                            if (totalProt > 0) statsText += ` \\yellow\\🛡️ ${totalProt}`;

                            originalMapSet.call(this, entityId + "_stats", {
                                text: statsText,
                                color: "white",
                                x: value.x,
                                y: value.y - 0.28,
                                z: value.z,
                                opacity: value.opacity
                            });
                        }
                    }
                } catch (e) {
                }
            }
        }
        return originalMapSet.apply(this, arguments);
    };


    let statsHookApplied = false;
    const statsInterval = setInterval(() => {
        if (statsHookApplied) {
            clearInterval(statsInterval);
            return;
        }

        const game = findGameInstance();
        if (game) {
            window.miniblox = game;
            statsHookApplied = true;
        }
    }, 500);

    // Block Highlight refresh
    window.addEventListener("message", event => {
        if (!event.data || event.data.type !== "MINIBLOX_REFRESH_BLOCK_HIGHLIGHT") return;

        try {
            const game = window.miniblox || findGameInstance();
            if (!game || !game.player || !game.player.selectBox) return;

            window.miniblox = game;
            const selectBox = game.player.selectBox;

            if (localStorage.getItem("miniblox_blockhighlight") === "false") {
                selectBox.visible = false;
                return;
            }

            selectBox.visible = true;
            const color = localStorage.getItem("miniblox_blockhighlight_color") || "#ffffff";
            if (selectBox.material && selectBox.material.color) {
                selectBox.material.color.set(color);
            }

            const thickness = localStorage.getItem("miniblox_blockhighlight_thickness") || "1";
            if (typeof window.minibloxApplySelectBoxThickness === "function") {
                window.minibloxApplySelectBoxThickness(selectBox, thickness, color);
            }
        } catch (e) {}
    });
    setInterval(() => {
        if (!window.miniblox) {
            const game = findGameInstance();
            if (game) window.miniblox = game;
        }
    }, 1000);

    initBlockHighlight();
})();
