import { REGIONAL_DATA, GLOBAL_SCENARIOS } from './data.js';

class Geographic25DDioramaSim {
    constructor() {
        this.currentCountryKey = 'india';
        this.activeScenarioKey = 'amazon_deforestation';
        this.activeMode = 'custom'; // 'custom' (default) or 'scenarios'
        this.countryData = REGIONAL_DATA[this.currentCountryKey];

        // Controls
        this.controls = {
            forest: 0.95,
            fossil: 1.40,
            industry: 1.30,
            ocean: 0.95
        };

        // 50-Year Simulation state (2026 to 2075)
        this.simState = {
            startYear: 2026,
            endYear: 2075,
            currentYear: 2026,
            isRunning: false,
            hasRunOnce: false,
            playbackSpeed: 1.0,
            yearProgress: 0,

            // Cumulative model values
            co2Ppm: 422,
            forestGtC: 7.2,
            fossilEmissionsGtC: 2.8,
            industryEmissionsGtC: 1.4,
            oceanAbsorptionGtC: 0.9,
            oceanPh: 8.12,
            netBalanceGtC: 1.9
        };

        // Canvas & visual rendering
        this.canvas = document.getElementById('dioramaCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.smokePuffs = [];
        this.treeSlots = [];
        this.hoveredItem = null;
        this.mousePos = { x: -100, y: -100 };
        this.tickCounter = 0;
        this.animFrameId = null;

        // Viewport transform (auto fit-to-bounds)
        this.viewport = {
            scale: 1.0,
            offsetX: 0,
            offsetY: 0
        };

        // Marine fish
        this.marineFish = [
            { speed: 0.022, angle: 0, radRatio: 0.45, color: '#0284c7', size: 8 },
            { speed: 0.016, angle: Math.PI * 0.7, radRatio: 0.55, color: '#f59e0b', size: 6.5 },
            { speed: 0.020, angle: Math.PI * 1.3, radRatio: 0.35, color: '#06b6d4', size: 7.5 }
        ];

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.setupDOMEventListeners();
        this.loadCountry('india');
        this.setMode('custom');
        this.startRenderLoop();
    }

    resizeCanvas() {
        const wrapper = this.canvas.parentElement;
        if (!wrapper) return;
        const rect = wrapper.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);
        this.cssWidth = rect.width;
        this.cssHeight = rect.height;

        const padX = 24;
        const padY = 24;
        const availW = Math.max(100, this.cssWidth - padX * 2);
        const availH = Math.max(100, this.cssHeight - padY * 2);
        
        this.viewport.scale = Math.min(availW / 800, availH / 600) * 0.88;
        this.viewport.offsetX = (this.cssWidth - 800 * this.viewport.scale) / 2;
        this.viewport.offsetY = (this.cssHeight - 600 * this.viewport.scale) / 2 + 10;
    }

    setMode(mode) {
        this.activeMode = mode;
        const tabScen = document.getElementById('tabScenariosBtn');
        const tabCust = document.getElementById('tabCustomBtn');
        const viewScen = document.getElementById('scenariosView');
        const viewCust = document.getElementById('customView');

        if (mode === 'scenarios') {
            tabScen.classList.add('active');
            tabCust.classList.remove('active');
            viewScen.classList.remove('hidden');
            viewCust.classList.add('hidden');
            this.loadScenario(this.activeScenarioKey || 'amazon_deforestation');
        } else {
            tabCust.classList.add('active');
            tabScen.classList.remove('active');
            viewCust.classList.remove('hidden');
            viewScen.classList.add('hidden');
        }
    }

    loadScenario(scenarioKey) {
        this.activeScenarioKey = scenarioKey;
        const scenario = GLOBAL_SCENARIOS[scenarioKey];
        if (!scenario) return;

        const scenarioSelect = document.getElementById('scenarioSelect');
        if (scenarioSelect) scenarioSelect.value = scenarioKey;

        // Switch country if scenario targets a specific region
        if (scenario.country) {
            this.currentCountryKey = scenario.country;
            this.countryData = REGIONAL_DATA[scenario.country];
            this.generateTreeSlots();
            this.updateHeaderAndTagline();
        }

        this.controls.forest = scenario.forest;
        this.controls.fossil = scenario.fossil;
        this.controls.industry = scenario.industry;
        this.controls.ocean = scenario.ocean;

        this.updateScenarioDetailsCard(scenario);
        this.syncSliderInputsToControls();
        this.resetSimulation();
        this.simState.hasRunOnce = false;
        this.recalculateCarbonModel();
    }

    updateScenarioDetailsCard(scenario) {
        const country = REGIONAL_DATA[scenario.country];
        document.getElementById('scenTargetBadge').textContent = `📍 Region: ${country.flag} ${country.name}`;
        
        const typeBadge = document.getElementById('scenTypeBadge');
        if (scenario.id === 'green_transition') {
            typeBadge.textContent = 'Clean Transition';
            typeBadge.style.background = '#dcfce7';
            typeBadge.style.color = '#15803d';
        } else {
            typeBadge.textContent = 'Ecological Crisis';
            typeBadge.style.background = '#fee2e2';
            typeBadge.style.color = '#b91c1c';
        }

        document.getElementById('scenTitle').textContent = scenario.name;
        document.getElementById('scenDesc').textContent = scenario.desc;

        // Lever breakdown preview values
        document.getElementById('scenForestVal').textContent = `${Math.round(scenario.forest * 100)}% (${scenario.forest > 1.2 ? 'Reforest' : scenario.forest < 0.8 ? 'Deforest' : 'Balanced'})`;
        document.getElementById('scenFossilVal').textContent = `${Math.round(scenario.fossil * 100)}% (${scenario.fossil > 1.2 ? 'Heavy' : scenario.fossil < 0.8 ? 'Phase-out' : 'Moderate'})`;
        document.getElementById('scenIndustryVal').textContent = `${Math.round(scenario.industry * 100)}% (${scenario.industry > 1.2 ? 'Intensive' : scenario.industry < 0.8 ? 'Clean' : 'Balanced'})`;
        document.getElementById('scenOceanVal').textContent = `${Math.round(scenario.ocean * 100)}% (${scenario.ocean > 1.2 ? 'Protected' : scenario.ocean < 0.8 ? 'Stressed' : 'Natural'})`;
    }

    loadCountry(key) {
        this.currentCountryKey = key;
        this.countryData = REGIONAL_DATA[key];
        
        const defaults = this.countryData.currentDefaults;
        this.controls.forest = defaults.forest;
        this.controls.fossil = defaults.fossil;
        this.controls.industry = defaults.industry;
        this.controls.ocean = defaults.ocean;

        this.syncSliderInputsToControls();
        this.resetSimulation();
        this.simState.hasRunOnce = false;
        this.generateTreeSlots();
        this.updateHeaderAndTagline();
        this.recalculateCarbonModel();
    }

    syncSliderInputsToControls() {
        const fEl = document.getElementById('forestRange');
        const fosEl = document.getElementById('fossilRange');
        const indEl = document.getElementById('industryRange');
        const oEl = document.getElementById('oceanRange');

        if (fEl) fEl.value = this.controls.forest;
        if (fosEl) fosEl.value = this.controls.fossil;
        if (indEl) indEl.value = this.controls.industry;
        if (oEl) oEl.value = this.controls.ocean;

        this.updateBadgeLabel('forestValBadge', this.controls.forest, (v) => {
            if (v < 0.75) return 'Heavy Deforestation';
            if (v < 1.0) return 'Tree Loss';
            if (v <= 1.1) return 'Balanced Forest';
            if (v <= 1.4) return 'Reforestation';
            return 'Dense Forest Canopy';
        });

        this.updateBadgeLabel('fossilValBadge', this.controls.fossil, (v) => {
            if (v < 0.6) return 'Clean Phase-out';
            if (v < 1.0) return 'Reduced Mining';
            if (v <= 1.2) return 'Moderate Fuel Use';
            if (v <= 1.5) return 'Heavy Rigs & Coal';
            return 'Maximum Extraction';
        });

        this.updateBadgeLabel('industryValBadge', this.controls.industry, (v) => {
            if (v < 0.6) return '100% Renewables';
            if (v < 1.0) return 'Clean Low Smoke';
            if (v <= 1.2) return 'Standard Industry';
            if (v <= 1.5) return 'Heavy Smokestacks';
            return 'Dense Industrial Smog';
        });

        this.updateBadgeLabel('oceanValBadge', this.controls.ocean, (v) => {
            if (v < 0.75) return 'Acidified / Bleached Reefs';
            if (v < 1.0) return 'Stressed Water';
            if (v <= 1.1) return 'Natural Blue Sink';
            if (v <= 1.4) return 'Protected Blue Sink';
            return 'Crystal Water & Living Reefs';
        });

        this.updateActivePills('forest', this.controls.forest);
        this.updateActivePills('fossil', this.controls.fossil);
        this.updateActivePills('industry', this.controls.industry);
        this.updateActivePills('ocean', this.controls.ocean);
    }

    updateBadgeLabel(badgeId, val, labelFn) {
        const badge = document.getElementById(badgeId);
        if (badge) {
            badge.textContent = `${labelFn(val)} (${Math.round(val * 100)}%)`;
        }
    }

    updateHeaderAndTagline() {
        document.getElementById('regionFlag').textContent = this.countryData.flag;
        document.getElementById('regionName').textContent = this.countryData.name;
        document.getElementById('regionTagline').textContent = this.countryData.tagline;
        document.getElementById('countrySelect').value = this.currentCountryKey;
    }

    isPointInsideBoundary(px, py, boundary) {
        let inside = false;
        const n = boundary.length;
        for (let i = 0, j = n - 1; i < n; j = i++) {
            const xi = boundary[i].x, yi = boundary[i].y;
            const xj = boundary[j].x, yj = boundary[j].y;
            const intersect = ((yi > py) !== (yj > py)) &&
                (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    }

    generateTreeSlots() {
        this.treeSlots = [];
        const forestZones = this.countryData.resourceZones.filter(z => z.type === 'forest');
        const boundary = this.countryData.boundary;

        forestZones.forEach((zone) => {
            const maxTrees = zone.density || 24;
            let added = 0;
            let attempts = 0;

            while (added < maxTrees && attempts < maxTrees * 5) {
                attempts++;
                const angle = added * 2.39996 + attempts * 0.45;
                const dist = Math.sqrt((added + 0.5) / maxTrees) * (zone.radius * 0.85);
                const tx = zone.x + Math.cos(angle) * dist;
                const ty = zone.y + Math.sin(angle) * dist;

                if (this.isPointInsideBoundary(tx, ty, boundary)) {
                    this.treeSlots.push({
                        zoneId: zone.id,
                        zoneName: zone.name,
                        x: tx,
                        y: ty,
                        scale: 0.9 + (added % 3) * 0.15,
                        localOrder: added,
                        maxZoneTrees: maxTrees,
                        type: (added % 3 === 0) ? 'pine' : 'deciduous'
                    });
                    added++;
                }
            }
        });
    }

    setupDOMEventListeners() {
        // Mode Switcher Tab Listeners
        document.getElementById('tabScenariosBtn').addEventListener('click', () => {
            this.setMode('scenarios');
        });

        document.getElementById('tabCustomBtn').addEventListener('click', () => {
            this.setMode('custom');
        });

        document.getElementById('customizeScenarioBtn').addEventListener('click', () => {
            this.setMode('custom');
            const countrySelect = document.getElementById('countrySelect');
            if (countrySelect) countrySelect.value = this.currentCountryKey;
        });

        const scenarioSelect = document.getElementById('scenarioSelect');
        if (scenarioSelect) {
            scenarioSelect.addEventListener('change', (e) => {
                this.loadScenario(e.target.value);
            });
        }

        const countrySelect = document.getElementById('countrySelect');
        countrySelect.addEventListener('change', (e) => {
            this.loadCountry(e.target.value);
        });

        this.bindSlider('forestRange', 'forestValBadge', 'forest', (v) => {
            if (v < 0.75) return 'Heavy Deforestation';
            if (v < 1.0) return 'Tree Loss';
            if (v <= 1.1) return 'Balanced Forest';
            if (v <= 1.4) return 'Reforestation';
            return 'Dense Forest Canopy';
        });

        this.bindSlider('fossilRange', 'fossilValBadge', 'fossil', (v) => {
            if (v < 0.6) return 'Clean Phase-out';
            if (v < 1.0) return 'Reduced Mining';
            if (v <= 1.2) return 'Moderate Fuel Use';
            if (v <= 1.5) return 'Heavy Rigs & Coal';
            return 'Maximum Extraction';
        });

        this.bindSlider('industryRange', 'industryValBadge', 'industry', (v) => {
            if (v < 0.6) return '100% Renewables';
            if (v < 1.0) return 'Clean Low Smoke';
            if (v <= 1.2) return 'Standard Industry';
            if (v <= 1.5) return 'Heavy Smokestacks';
            return 'Dense Industrial Smog';
        });

        this.bindSlider('oceanRange', 'oceanValBadge', 'ocean', (v) => {
            if (v < 0.75) return 'Acidified / Bleached Reefs';
            if (v < 1.0) return 'Stressed Water';
            if (v <= 1.1) return 'Natural Blue Sink';
            if (v <= 1.4) return 'Protected Blue Sink';
            return 'Crystal Water & Living Reefs';
        });

        document.querySelectorAll('.quick-tick').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.target;
                const value = parseFloat(btn.dataset.val);
                const rangeEl = document.getElementById(`${target}Range`);
                if (rangeEl) {
                    rangeEl.value = value;
                    rangeEl.dispatchEvent(new Event('input'));
                }
            });
        });

        const runBtn = document.getElementById('runSimBtn');
        runBtn.addEventListener('click', () => {
            if (this.simState.isRunning) {
                this.pauseSimulation();
            } else {
                if (this.simState.currentYear >= this.simState.endYear) {
                    this.resetSimulation();
                }
                this.startSimulation();
            }
        });

        document.getElementById('resetSimBtn').addEventListener('click', () => {
            if (this.activeMode === 'scenarios' && this.activeScenarioKey && GLOBAL_SCENARIOS[this.activeScenarioKey]) {
                this.loadScenario(this.activeScenarioKey);
            } else {
                this.loadCountry(this.currentCountryKey);
            }
        });

        document.getElementById('stepSimBtn').addEventListener('click', () => {
            this.simState.hasRunOnce = true;
            this.stepSimulation(1);
        });

        const speedBtn = document.getElementById('speedToggleBtn');
        speedBtn.addEventListener('click', () => {
            const speeds = [1.0, 2.0, 4.0];
            const curIdx = speeds.indexOf(this.simState.playbackSpeed);
            const nextSpeed = speeds[(curIdx + 1) % speeds.length];
            this.simState.playbackSpeed = nextSpeed;
            document.getElementById('speedLabel').textContent = `${nextSpeed}x`;
        });

        document.querySelectorAll('.timeline-year-node').forEach(node => {
            node.addEventListener('click', () => {
                const targetYear = parseInt(node.dataset.year, 10);
                this.simState.currentYear = targetYear;
                this.simState.yearProgress = 0;
                this.simState.hasRunOnce = true;
                this.recalculateCarbonModel();
                this.updateTimelineUI();
            });
        });

        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mousePos = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
            this.checkHoveredZone();
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.hoveredItem = null;
        });
    }

    bindSlider(sliderId, badgeId, controlKey, labelFn) {
        const slider = document.getElementById(sliderId);
        slider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            this.controls[controlKey] = val;
            this.updateBadgeLabel(badgeId, val, labelFn);
            this.recalculateCarbonModel();
            this.updateActivePills(controlKey, val);
        });
    }

    updateActivePills(controlKey, val) {
        const container = document.querySelector(`.sleek-lever-card[data-category="${controlKey}"]`);
        if (!container) return;
        
        const ticks = Array.from(container.querySelectorAll('.quick-tick'));
        let closestTick = null;
        let minDiff = Infinity;

        ticks.forEach(tick => {
            tick.style.fontWeight = '600';
            tick.style.color = '#94a3b8';
            const pVal = parseFloat(tick.dataset.val);
            const diff = Math.abs(pVal - val);
            if (diff < minDiff) {
                minDiff = diff;
                closestTick = tick;
            }
        });

        if (closestTick) {
            closestTick.style.fontWeight = '800';
            closestTick.style.color = '#0f172a';
        }
    }

    checkHoveredZone() {
        if (!this.countryData) return;
        const scale = this.viewport.scale;
        const offsetX = this.viewport.offsetX;
        const offsetY = this.viewport.offsetY;

        const vx = (this.mousePos.x - offsetX) / scale;
        const vy = (this.mousePos.y - offsetY) / scale;

        let found = null;

        // Check if mouse is on land resource zones
        for (const zone of this.countryData.resourceZones) {
            const dist = Math.hypot(vx - zone.x, vy - zone.y);
            if (dist < zone.radius + 16) {
                found = { 
                    type: 'resource', 
                    zone: zone, 
                    screenX: zone.x * scale + offsetX, 
                    screenY: zone.y * scale + offsetY 
                };
                break;
            }
        }

        // If not over land resource, check if over any of the 3 regional ocean bodies
        if (!found && this.countryData.oceanZones && vy > 160) {
            let closestOcean = null;
            let minOceanDist = Infinity;

            for (const ocean of this.countryData.oceanZones) {
                const dist = Math.hypot(vx - ocean.x, vy - ocean.y);
                if (dist < ocean.radius * 1.35 && dist < minOceanDist) {
                    minOceanDist = dist;
                    closestOcean = ocean;
                }
            }

            if (closestOcean) {
                found = { 
                    type: 'ocean', 
                    ocean: closestOcean, 
                    screenX: this.mousePos.x, 
                    screenY: this.mousePos.y 
                };
            }
        }

        this.hoveredItem = found;
    }

    /* Interconnected Carbon Model Calculations */
    recalculateCarbonModel() {
        const base = this.countryData.baseline;
        const yearElapsed = this.simState.currentYear - this.simState.startYear;

        // 1. Emission Fluxes:
        this.simState.fossilEmissionsGtC = +(base.fossilEmissionsGtC * this.controls.fossil).toFixed(2);
        this.simState.industryEmissionsGtC = +(base.industryEmissionsGtC * this.controls.industry).toFixed(2);
        const totalAnnualEmissions = this.simState.fossilEmissionsGtC + this.simState.industryEmissionsGtC;

        // 2. Forest Pool:
        const forestFactor = this.controls.forest;
        const estimatedAtmosphericStress = (this.controls.fossil > 1.3 && yearElapsed > 15) ? 0.88 : 1.0;
        const annualForestGrowthRate = (forestFactor - 1.0) * 0.12;
        const cumulativeForestMultiplier = Math.max(0.1, (1.0 + annualForestGrowthRate * (yearElapsed / 2.0)) * estimatedAtmosphericStress);
        this.simState.forestGtC = +(base.forestGtC * cumulativeForestMultiplier).toFixed(2);

        // 3. Sinks & Removals:
        const forestUptakeRate = (this.simState.forestGtC / base.forestGtC) * 1.5;
        const oceanUptakeRate = +(base.oceanAbsorptionGtC * this.controls.ocean * (1.0 - (yearElapsed / 100) * 0.08)).toFixed(2);
        this.simState.oceanAbsorptionGtC = oceanUptakeRate;

        const totalAnnualSinks = forestUptakeRate + oceanUptakeRate;

        // 4. Net Carbon Balance (GtC/yr):
        const annualNetCarbonFlux = totalAnnualEmissions - totalAnnualSinks;
        this.simState.netBalanceGtC = +annualNetCarbonFlux.toFixed(2);

        // 5. Atmospheric CO2 Accumulation:
        const accumulatedCO2Delta = annualNetCarbonFlux * yearElapsed * 0.55;
        this.simState.co2Ppm = Math.max(330, Math.round(base.co2Ppm + accumulatedCO2Delta));

        // 6. Ocean Buffering & Acidification:
        const oceanProtectionBuffer = (this.controls.ocean - 1.0) * 0.22;
        const excessAtmosphericCO2Stress = Math.max(0, (this.simState.co2Ppm - 430) / 180) * (yearElapsed / 50) * 0.35;
        
        const rawPh = base.oceanPh + oceanProtectionBuffer - excessAtmosphericCO2Stress;
        this.simState.oceanPh = Math.max(7.55, Math.min(8.30, +rawPh.toFixed(2)));

        this.updateTelemetryDOM();
    }

    updateTelemetryDOM() {
        const base = this.countryData.baseline;

        // Atmospheric CO2
        const co2El = document.getElementById('metricCo2');
        const co2DeltaEl = document.getElementById('deltaCo2');
        co2El.textContent = this.simState.co2Ppm;
        const co2Diff = this.simState.co2Ppm - base.co2Ppm;
        if (co2Diff > 5) {
            co2DeltaEl.className = 'metric-delta delta-up-bad';
            co2DeltaEl.innerHTML = `▲ +${co2Diff} ppm (Warming Smog)`;
        } else if (co2Diff < -5) {
            co2DeltaEl.className = 'metric-delta delta-down-good';
            co2DeltaEl.innerHTML = `▼ ${co2Diff} ppm (Cooling Clean)`;
        } else {
            co2DeltaEl.className = 'metric-delta delta-neutral';
            co2DeltaEl.innerHTML = `● Baseline (422 ppm)`;
        }

        // Forest Carbon
        const forestEl = document.getElementById('metricForest');
        const forestDeltaEl = document.getElementById('deltaForest');
        forestEl.textContent = this.simState.forestGtC;
        const forestDiff = +(this.simState.forestGtC - base.forestGtC).toFixed(1);
        if (forestDiff > 0.3) {
            forestDeltaEl.className = 'metric-delta delta-up-good';
            forestDeltaEl.innerHTML = `▲ +${forestDiff} GtC (Trees Growing)`;
        } else if (forestDiff < -0.3) {
            forestDeltaEl.className = 'metric-delta delta-down-bad';
            forestDeltaEl.innerHTML = `▼ ${forestDiff} GtC (Trees Removed)`;
        } else {
            forestDeltaEl.className = 'metric-delta delta-neutral';
            forestDeltaEl.innerHTML = `● Initial Forest`;
        }

        // Total Emissions
        const emissEl = document.getElementById('metricEmissions');
        const emissDeltaEl = document.getElementById('deltaEmissions');
        const totalEmiss = +(this.simState.fossilEmissionsGtC + this.simState.industryEmissionsGtC).toFixed(1);
        emissEl.textContent = totalEmiss;
        const baseEmiss = base.fossilEmissionsGtC + base.industryEmissionsGtC;
        const emissDiff = +(totalEmiss - baseEmiss).toFixed(1);
        if (emissDiff > 0.4) {
            emissDeltaEl.className = 'metric-delta delta-up-bad';
            emissDeltaEl.innerHTML = `▲ +${emissDiff} GtC/yr (Dense Smoke)`;
        } else if (emissDiff < -0.4) {
            emissDeltaEl.className = 'metric-delta delta-down-good';
            emissDeltaEl.innerHTML = `▼ ${emissDiff} GtC/yr (Clean)`;
        } else {
            emissDeltaEl.className = 'metric-delta delta-neutral';
            emissDeltaEl.innerHTML = `● Standard Rate`;
        }

        // Ocean Uptake & pH
        const oceanEl = document.getElementById('metricOcean');
        const oceanDeltaEl = document.getElementById('deltaOcean');
        oceanEl.textContent = `${this.simState.oceanAbsorptionGtC}`;
        
        if (this.simState.oceanPh < 7.95) {
            oceanDeltaEl.className = 'metric-delta delta-down-bad';
            oceanDeltaEl.innerHTML = `⚠️ pH ${this.simState.oceanPh} (Acidified Water)`;
        } else if (this.simState.oceanPh >= 8.15) {
            oceanDeltaEl.className = 'metric-delta delta-up-good';
            oceanDeltaEl.innerHTML = `🌊 pH ${this.simState.oceanPh} (Protected Blue Sink)`;
        } else {
            oceanDeltaEl.className = 'metric-delta delta-neutral';
            oceanDeltaEl.innerHTML = `🌊 pH ${this.simState.oceanPh} (Healthy)`;
        }

        // Net Carbon Balance
        const netEl = document.getElementById('metricNet');
        const netDeltaEl = document.getElementById('deltaNet');
        netEl.textContent = (this.simState.netBalanceGtC > 0 ? `+${this.simState.netBalanceGtC}` : `${this.simState.netBalanceGtC}`);
        if (this.simState.netBalanceGtC > 0.8) {
            netDeltaEl.className = 'metric-delta delta-up-bad';
            netDeltaEl.innerHTML = `🔥 Rapid Carbon Accumulation`;
        } else if (this.simState.netBalanceGtC < -0.2) {
            netDeltaEl.className = 'metric-delta delta-up-good';
            netDeltaEl.innerHTML = `🌿 Net Carbon Removal`;
        } else {
            netDeltaEl.className = 'metric-delta delta-neutral';
            netDeltaEl.innerHTML = `⚖️ Balanced Equilibrium`;
        }

        // 5. Live Chemical Reaction Rates: Combustion, Photosynthesis, Ocean Dissolution
        const totalEmissVal = +(this.simState.fossilEmissionsGtC + this.simState.industryEmissionsGtC).toFixed(1);
        const forestSinkVal = +((this.simState.forestGtC / base.forestGtC) * 1.5).toFixed(1);
        const oceanSinkVal = +this.simState.oceanAbsorptionGtC.toFixed(1);
        const totalSinksVal = +(forestSinkVal + oceanSinkVal).toFixed(1);

        const rxCombEl = document.getElementById('rxRateCombustion');
        const rxForestEl = document.getElementById('rxRateForest');
        const rxOceanEl = document.getElementById('rxRateOcean');
        const eqBadgeEl = document.getElementById('eqDeltaStatusBadge');

        if (rxCombEl) rxCombEl.textContent = `+${totalEmissVal} GtC/yr`;
        if (rxForestEl) rxForestEl.textContent = `-${forestSinkVal} GtC/yr`;
        if (rxOceanEl) rxOceanEl.textContent = `-${oceanSinkVal} GtC/yr`;

        // 6. Explicit CO2 Excess vs Less Tracker
        const co2ExcessBox = document.getElementById('co2ExcessBox');
        const excessIcon = document.getElementById('excessIcon');
        const excessLabel = document.getElementById('excessLabel');
        const excessValue = document.getElementById('excessValue');

        if (co2Diff > 3) {
            if (eqBadgeEl) {
                eqBadgeEl.className = 'eq-status-badge delta-up-bad';
                eqBadgeEl.textContent = '🔥 Net CO₂ Release';
            }
            if (co2ExcessBox) co2ExcessBox.className = 'co2-excess-meter excess-bad';
            if (excessIcon) excessIcon.textContent = '🔥';
            if (excessLabel) excessLabel.textContent = 'Atmospheric CO₂ Accumulation:';
            if (excessValue) excessValue.textContent = `+${co2Diff} ppm Excess CO₂ (Combustion Overload)`;
        } else if (co2Diff < -3) {
            if (eqBadgeEl) {
                eqBadgeEl.className = 'eq-status-badge delta-up-good';
                eqBadgeEl.textContent = '🌿 Net Photosynthesis Sink';
            }
            if (co2ExcessBox) co2ExcessBox.className = 'co2-excess-meter excess-good';
            if (excessIcon) excessIcon.textContent = '🌿';
            if (excessLabel) excessLabel.textContent = 'Atmospheric CO₂ Drawdown:';
            if (excessValue) excessValue.textContent = `${co2Diff} ppm Less CO₂ (Photosynthetic Storage)`;
        } else {
            if (eqBadgeEl) {
                eqBadgeEl.className = 'eq-status-badge delta-neutral';
                eqBadgeEl.textContent = '⚖️ Chemical Equilibrium';
            }
            if (co2ExcessBox) co2ExcessBox.className = 'co2-excess-meter excess-neutral';
            if (excessIcon) excessIcon.textContent = '⚖️';
            if (excessLabel) excessLabel.textContent = 'Atmospheric Balance:';
            if (excessValue) excessValue.textContent = `0 ppm Delta (Balanced Cycle)`;
        }

        // Live Balance Ratio Progress Bar
        const sinks = Math.max(0.1, totalSinksVal);
        const sources = Math.max(0.1, totalEmissVal);
        const totalFlow = sinks + sources;
        const sinksPct = Math.round((sinks / totalFlow) * 100);
        const sourcesPct = 100 - sinksPct;

        const sinksBar = document.getElementById('meterSinksBar');
        const sourcesBar = document.getElementById('meterSourcesBar');
        const ratioText = document.getElementById('meterRatioText');
        if (sinksBar && sourcesBar && ratioText) {
            sinksBar.style.width = `${sinksPct}%`;
            sourcesBar.style.width = `${sourcesPct}%`;
            ratioText.textContent = `${sinksPct}% Sinks / ${sourcesPct}% Emissions`;
        }

        document.getElementById('currentYearDisplay').textContent = this.simState.currentYear;
    }

    updateTimelineUI() {
        const current = this.simState.currentYear;
        document.querySelectorAll('.timeline-year-node').forEach(node => {
            const y = parseInt(node.dataset.year, 10);
            node.classList.remove('active', 'past');
            if (y === current) {
                node.classList.add('active');
            } else if (y < current) {
                node.classList.add('past');
            }
        });
    }

    startSimulation() {
        this.simState.isRunning = true;
        this.simState.hasRunOnce = true;
        const runBtn = document.getElementById('runSimBtn');
        runBtn.innerHTML = '⏸ Pause 50-Year Simulation';
        runBtn.classList.add('running');
    }

    pauseSimulation() {
        this.simState.isRunning = false;
        const runBtn = document.getElementById('runSimBtn');
        runBtn.innerHTML = '▶ Resume 50-Year Simulation';
        runBtn.classList.remove('running');
    }

    resetSimulation() {
        this.simState.isRunning = false;
        this.simState.currentYear = this.simState.startYear;
        this.simState.yearProgress = 0;
        this.simState.hasRunOnce = false;
        const runBtn = document.getElementById('runSimBtn');
        runBtn.innerHTML = '▶ Run 50-Year Simulation';
        runBtn.classList.remove('running');
        this.recalculateCarbonModel();
        this.updateTimelineUI();
    }

    stepSimulation(years = 1) {
        this.simState.currentYear = Math.min(this.simState.endYear, this.simState.currentYear + years);
        this.recalculateCarbonModel();
        this.updateTimelineUI();
    }

    /* Animation Loop */
    startRenderLoop() {
        const loop = () => {
            this.tickCounter++;

            if (this.simState.isRunning) {
                this.simState.yearProgress += 0.08 * this.simState.playbackSpeed;
                if (this.simState.yearProgress >= 1.0) {
                    this.simState.yearProgress = 0;
                    this.stepSimulation(1);
                    if (this.simState.currentYear >= this.simState.endYear) {
                        this.pauseSimulation();
                    }
                }
            }

            this.renderGeographicDiorama();
            this.animFrameId = requestAnimationFrame(loop);
        };
        this.animFrameId = requestAnimationFrame(loop);
    }

    /* Main 2.5D Geographic Map Diorama Renderer */
    renderGeographicDiorama() {
        const ctx = this.ctx;
        const w = this.cssWidth;
        const h = this.cssHeight;
        const yearElapsed = this.simState.currentYear - this.simState.startYear;

        ctx.clearRect(0, 0, w, h);

        // 1. Atmosphere Sky & Smog Haze
        this.drawAtmosphereSky(ctx, w, h, yearElapsed);

        // Viewport transform
        ctx.save();
        ctx.translate(this.viewport.offsetX, this.viewport.offsetY);
        ctx.scale(this.viewport.scale, this.viewport.scale);

        // 2. 2.5D Ocean Basins
        this.draw25DOceanBasins(ctx, yearElapsed);

        // 3. 2.5D Country Terrain Platform with 3D Soil Subterranean Base
        this.draw25DCountryTerrain(ctx, yearElapsed);

        // 4. Real-World Energy & Industrial Hubs
        this.drawRealWorldEnergyAndIndustry(ctx, yearElapsed);

        // 5. Real-World Forest Canopies
        this.drawRealWorldForestCanopies(ctx, yearElapsed);

        // 6. Factory Billowing Smoke Plumes
        this.drawFactorySmokePlumes(ctx, yearElapsed);

        // 7. 50-Year Completion Visual Hotspot Glows (Forests only)
        if (this.simState.currentYear >= this.simState.endYear) {
            this.draw50YearHotspotHighlights(ctx);
        }

        ctx.restore();

        // 8. Live 50-Year Status Banner Callout on Map
        this.drawSimStatusCallout(ctx, w, h, yearElapsed);

        // 9. Hover Tooltip
        this.drawHoverLabelOnly(ctx);
    }

    draw50YearHotspotHighlights(ctx) {
        // Subtle glow pulse on altered forest zones (zero red circles on ocean)
        ctx.save();
        const pulse = Math.sin(this.tickCounter * 0.08) * 3;
        const cumForest = this.simState.forestGtC;
        const baseForest = this.countryData.baseline.forestGtC;

        const forestZones = this.countryData.resourceZones.filter(z => z.type === 'forest');
        forestZones.forEach(zone => {
            const isReforest = cumForest > baseForest * 1.2;
            const isDeforest = cumForest < baseForest * 0.8;
            if (isReforest || isDeforest) {
                ctx.strokeStyle = isReforest ? `rgba(16, 185, 129, ${0.7 + Math.sin(this.tickCounter * 0.08) * 0.25})` : `rgba(217, 119, 6, 0.65)`;
                ctx.lineWidth = 2.2;
                ctx.setLineDash([5, 4]);
                ctx.beginPath();
                ctx.arc(zone.x, zone.y, zone.radius + 8 + pulse, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
            }
        });

        ctx.restore();
    }

    drawSimStatusCallout(ctx, w, h, yearElapsed) {
        if (!this.simState.hasRunOnce && !this.simState.isRunning && yearElapsed === 0) return;

        ctx.save();
        const year = this.simState.currentYear;
        const isEnd = (year >= this.simState.endYear);
        const cumForest = this.simState.forestGtC;
        const baseForest = this.countryData.baseline.forestGtC;
        const co2 = this.simState.co2Ppm;
        const baseCo2 = this.countryData.baseline.co2Ppm;
        const ph = this.simState.oceanPh;

        // If simulation reached 50 years (2075), render a rich 50-Year End Summary Card on the map
        if (isEnd) {
            const cardW = Math.min(500, w - 30);
            const cardH = 102;
            const cardX = (w - cardW) / 2;
            const cardY = 50; // Positioned cleanly below header and timeline

            // Card Glow & Backdrop
            ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
            ctx.shadowBlur = 14;
            ctx.shadowOffsetY = 5;
            this.roundRect(ctx, cardX, cardY, cardW, cardH, 10, true, false);

            // Subtle colored top border
            const isCrisis = (co2 > 470 || ph < 7.95 || this.controls.forest < 0.75);
            ctx.fillStyle = isCrisis ? '#ef4444' : '#10b981';
            this.roundRect(ctx, cardX, cardY, cardW, 3.5, { tl: 10, tr: 10, bl: 0, br: 0 }, true, false);

            ctx.shadowColor = 'transparent';

            // Title Row
            ctx.font = '800 13px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left';
            ctx.fillText(`🏁 50-Year Simulation Complete (2026 ➔ 2075) • ${this.countryData.name}`, cardX + 14, cardY + 22);

            // Key Metric Badges Row
            const co2Diff = co2 - baseCo2;
            const forestDiff = +(cumForest - baseForest).toFixed(1);
            
            // Badge 1: CO2
            const co2Text = `☁️ CO₂: ${co2Diff >= 0 ? '+' : ''}${co2Diff} ppm (${co2} ppm)`;
            const co2Color = co2Diff > 10 ? '#fca5a5' : '#86efac';
            ctx.font = '700 11px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = co2Color;
            ctx.fillText(co2Text, cardX + 14, cardY + 44);

            // Badge 2: Forest
            const forestText = `🌲 Forest: ${forestDiff >= 0 ? '+' : ''}${forestDiff} GtC (${cumForest} GtC)`;
            const forestColor = forestDiff < -0.5 ? '#fde047' : '#86efac';
            ctx.fillStyle = forestColor;
            ctx.fillText(forestText, cardX + 175, cardY + 44);

            // Badge 3: Ocean
            const oceanText = `🌊 Ocean: pH ${ph} (${ph < 7.95 ? 'Acidified' : 'Protected'})`;
            const oceanColor = ph < 7.95 ? '#fca5a5' : '#7dd3fc';
            ctx.fillStyle = oceanColor;
            ctx.fillText(oceanText, cardX + 340, cardY + 44);

            // 50-Year Impact Narrative Line
            let verdict = "";
            if (co2 > 480 && ph < 7.95) {
                verdict = "⚠️ Verdict: Heavy emissions overloaded the air and acidified marine ecosystems.";
            } else if (cumForest > baseForest * 1.3 && co2 < 415) {
                verdict = "🌿 Verdict: Aggressive reforestation & clean transition cooled the atmosphere.";
            } else if (this.controls.forest < 0.75) {
                verdict = "🪓 Verdict: Deforestation released biomass carbon, accelerating climate warming.";
            } else {
                verdict = "⚖️ Verdict: Regional carbon balance reached equilibrium over 50 simulated years.";
            }

            ctx.font = '500 10.5px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = '#cbd5e1';
            ctx.fillText(verdict, cardX + 14, cardY + 68);

            // Interactive hint
            ctx.font = '600 10px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = '#94a3b8';
            ctx.fillText("Click '🔄 Reset' or select another country/scenario to test different futures.", cardX + 14, cardY + 88);

            ctx.restore();
            return;
        }

        // Mid-simulation progress pill
        let statusText = `Year ${year}: `;
        let statusColor = '#059669';

        if (co2 > 470) {
            statusText += `🔥 High Carbon Smog (+${co2 - baseCo2} ppm)`;
            statusColor = '#dc2626';
        } else if (this.controls.forest > 1.2) {
            statusText += `🌳 Forest Canopy Expanding (${cumForest} GtC)`;
            statusColor = '#16a34a';
        } else if (this.controls.forest < 0.8) {
            statusText += `🪓 Severe Deforestation Active`;
            statusColor = '#d97706';
        } else {
            statusText += `⚖️ Simulating 50-Year Balance`;
            statusColor = '#0284c7';
        }

        ctx.font = '800 12.5px Plus Jakarta Sans, sans-serif';
        const textW = ctx.measureText(statusText).width;
        const pillW = textW + 28;
        const pillH = 28;
        const pillX = w / 2 - pillW / 2;
        const pillY = 50; // Clean top offset

        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        this.roundRect(ctx, pillX, pillY, pillW, pillH, 14, true, false);

        ctx.shadowColor = 'transparent';
        ctx.fillStyle = statusColor;
        ctx.textAlign = 'center';
        ctx.fillText(statusText, w / 2, pillY + 18);

        ctx.restore();
    }

    /* 1. Atmosphere Sky & Smog Haze (Normal Clean Background) */
    drawAtmosphereSky(ctx, w, h, yearElapsed) {
        const co2 = this.simState.co2Ppm;
        const isSmoggy = co2 > 440;
        const smogProgress = Math.min(1.0, Math.max(0.0, (co2 - 420) / 120));

        if (isSmoggy) {
            const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.45);
            skyGrad.addColorStop(0, `rgba(180, 83, 9, ${0.12 + smogProgress * 0.35})`);
            skyGrad.addColorStop(0.6, `rgba(217, 119, 6, ${0.08 + smogProgress * 0.2})`);
            skyGrad.addColorStop(1, '#f8fafc');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, w, h);

            if (smogProgress > 0.2) {
                ctx.fillStyle = `rgba(100, 116, 139, ${smogProgress * 0.22})`;
                ctx.beginPath();
                const wave = Math.sin(this.tickCounter * 0.02) * 20;
                ctx.ellipse(w * 0.5 + wave, 40, w * 0.48, 24, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            // Normal clean map background
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, 0, w, h);
        }
    }

    /* 2. Unified Continuous Light Sea Body (Soft Light Azure in Coastal Waters Only) */
    draw25DOceanBasins(ctx, yearElapsed) {
        const ph = this.simState.oceanPh;
        const isAcidified = ph < 7.95;
        const isProtectedBlue = ph >= 8.05;
        const oceanSlider = this.controls.ocean;
        const countryId = this.currentCountryKey;

        ctx.save();

        // 1. Soft, Light Ocean Gradient (Starts exclusively below northern continental land)
        const seaGrad = ctx.createLinearGradient(0, 260, 0, 580);
        if (isAcidified) {
            const acidRatio = Math.min(1.0, Math.max(0.2, (7.95 - ph) / 0.35));
            seaGrad.addColorStop(0, 'rgba(248, 250, 252, 0)');
            seaGrad.addColorStop(0.3, `rgba(226, 232, 240, 0.6)`);
            seaGrad.addColorStop(0.7, `rgba(203, 213, 225, ${0.7 + acidRatio * 0.15})`);
            seaGrad.addColorStop(1, `rgba(148, 163, 184, ${0.8 + acidRatio * 0.15})`);
        } else if (isProtectedBlue) {
            seaGrad.addColorStop(0, 'rgba(248, 250, 252, 0)');
            seaGrad.addColorStop(0.3, 'rgba(224, 242, 254, 0.55)');
            seaGrad.addColorStop(0.7, 'rgba(186, 230, 253, 0.8)');
            seaGrad.addColorStop(1, 'rgba(125, 211, 252, 0.9)');
        } else {
            seaGrad.addColorStop(0, 'rgba(248, 250, 252, 0)');
            seaGrad.addColorStop(0.35, 'rgba(240, 249, 255, 0.6)');
            seaGrad.addColorStop(0.75, 'rgba(224, 242, 254, 0.85)');
            seaGrad.addColorStop(1, 'rgba(186, 230, 253, 0.9)');
        }

        // Fill the unified light sea body in the lower coastal zone
        ctx.fillStyle = seaGrad;
        ctx.beginPath();
        ctx.rect(-100, 260, 1000, 400);
        ctx.fill();

        // 2. Gentle Wave Lines Exclusively Across the Coastal Sea
        const waveCount = 6;
        ctx.lineWidth = isAcidified ? 1.2 : 1.6;
        for (let w = 0; w < waveCount; w++) {
            const waveY = 320 + w * 42 + Math.sin(this.tickCounter * 0.02 + w) * 5;
            const waveOffset = Math.sin(this.tickCounter * 0.025 + w * 0.8) * 18;

            ctx.strokeStyle = isAcidified 
                ? `rgba(148, 163, 184, ${0.25 + (w % 3) * 0.08})` 
                : `rgba(255, 255, 255, ${0.55 + (w % 3) * 0.15})`;

            ctx.beginPath();
            ctx.moveTo(-20, waveY);
            for (let x = -20; x <= 820; x += 60) {
                const cy = waveY + Math.sin((x + waveOffset + this.tickCounter * 0.7) * 0.024) * 4;
                ctx.lineTo(x, cy);
            }
            ctx.stroke();
        }

        // 3. Subtle Luminous Focus Glow for Hovered Regional Sea Area
        if (this.countryData.oceanZones) {
            this.countryData.oceanZones.forEach((ocean) => {
                const isHovered = this.hoveredItem && this.hoveredItem.type === 'ocean' && this.hoveredItem.ocean.name === ocean.name;

                if (isHovered) {
                    const hoverGlow = ctx.createRadialGradient(ocean.x, ocean.y, 10, ocean.x, ocean.y, ocean.radius * 1.1);
                    hoverGlow.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
                    hoverGlow.addColorStop(0.7, 'rgba(125, 211, 252, 0.25)');
                    hoverGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
                    ctx.fillStyle = hoverGlow;
                    ctx.beginPath();
                    ctx.arc(ocean.x, ocean.y, ocean.radius * 1.1, 0, Math.PI * 2);
                    ctx.fill();

                    // Subtle soft dashed boundary circle for the hovered sea region
                    ctx.strokeStyle = 'rgba(2, 132, 199, 0.65)';
                    ctx.lineWidth = 1.8;
                    ctx.setLineDash([4, 4]);
                    ctx.beginPath();
                    ctx.arc(ocean.x, ocean.y, ocean.radius * 0.85, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }

                // Coral reef formations in the regional sea
                this.drawCoralReefs(ctx, ocean.x, ocean.y, ocean.radius, isAcidified, oceanSlider);
            });
        }

        // 4. Free-Swimming Marine Fish across the Continuous Light Sea
        if (!isAcidified) {
            const fishCount = oceanSlider >= 1.2 ? 6 : 4;
            for (let f = 0; f < fishCount; f++) {
                const fish = this.marineFish[f % this.marineFish.length];
                fish.angle += fish.speed * 0.75;
                
                // Position fish across the continuous sea
                const anchorOcean = this.countryData.oceanZones ? this.countryData.oceanZones[f % this.countryData.oceanZones.length] : { x: 400, y: 450, radius: 80 };
                const fx = anchorOcean.x + Math.cos(fish.angle + f * 1.6) * (anchorOcean.radius * (0.45 + (f % 3) * 0.15));
                const fy = anchorOcean.y + Math.sin(fish.angle + f * 1.6) * (anchorOcean.radius * (0.35 + (f % 3) * 0.12));

                ctx.save();
                ctx.translate(fx, fy);
                ctx.rotate(fish.angle + f * 1.6 + Math.PI / 2);

                ctx.fillStyle = fish.color;
                ctx.beginPath();
                ctx.ellipse(0, 0, fish.size, fish.size * 0.48, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(-fish.size * 0.7, 0);
                ctx.lineTo(-fish.size * 1.3, -fish.size * 0.45);
                ctx.lineTo(-fish.size * 1.3, fish.size * 0.45);
                ctx.closePath();
                ctx.fill();

                ctx.restore();
            }
        }

        ctx.restore();
    }

    drawCoralReefs(ctx, ox, oy, rad, isAcidified, oceanSlider) {
        ctx.save();
        const rx = ox + rad * 0.28;
        const ry = oy + rad * 0.22;

        if (isAcidified) {
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.2;
            for (let c = 0; c < 3; c++) {
                ctx.beginPath();
                ctx.arc(rx + c * 8 - 8, ry + c * 3, 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }
        } else {
            const coralColors = ['#f43f5e', '#ec4899', '#f97316'];
            const coralScale = oceanSlider > 1.2 ? 1.2 : 0.95;

            for (let c = 0; c < 3; c++) {
                ctx.fillStyle = coralColors[c];
                ctx.beginPath();
                ctx.arc(rx + (c * 10 - 10) * coralScale, ry + (c * 3) * coralScale, 5 * coralScale, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(rx + (c * 10 - 10) * coralScale, ry + (c * 3) * coralScale);
                ctx.lineTo(rx + (c * 10 - 10) * coralScale, ry + (c * 3 - 6) * coralScale);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    draw25DCountryTerrain(ctx, yearElapsed) {
        const pts = this.countryData.boundary;
        if (!pts || pts.length === 0) return;

        ctx.save();

        const depthOffset = 10;

        // 1. 3D Subterranean Soil Base
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y + depthOffset);
        for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i].x, pts[i].y + depthOffset);
        }
        ctx.closePath();
        ctx.fill();

        // 2. Coastal Sand Beach Buffer
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();
        ctx.stroke();

        // 3. Topographic Land Surface
        const cumForestMultiplier = this.simState.forestGtC / this.countryData.baseline.forestGtC;

        let landGrad = ctx.createLinearGradient(200, 100, 600, 500);
        if (cumForestMultiplier > 1.2) {
            landGrad.addColorStop(0, '#bbf7d0');
            landGrad.addColorStop(1, '#86efac');
        } else if (cumForestMultiplier < 0.7) {
            landGrad.addColorStop(0, '#fef08a');
            landGrad.addColorStop(1, '#eab308');
        } else {
            landGrad.addColorStop(0, '#f8fafc');
            landGrad.addColorStop(1, '#f1f5f9');
        }

        ctx.fillStyle = landGrad;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.8;
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.restore();
    }

    drawRealWorldEnergyAndIndustry(ctx, yearElapsed) {
        const fossilZones = this.countryData.resourceZones.filter(z => z.type === 'fossil');
        const industryZones = this.countryData.resourceZones.filter(z => z.type === 'industry');
        const fossilActivity = this.controls.fossil;
        const indActivity = this.controls.industry;

        fossilZones.forEach((zone) => {
            ctx.save();
            ctx.translate(zone.x, zone.y);

            if (zone.isOffshore) {
                this.drawOffshoreMarinePlatform(ctx, fossilActivity, yearElapsed);
            } else {
                const pitScale = 0.9 + (fossilActivity > 1.0 ? (yearElapsed / 50) * 0.4 : 0);
                ctx.fillStyle = fossilActivity > 1.2 ? '#7c2d12' : '#b45309';
                ctx.beginPath();
                ctx.ellipse(0, 4, 16 * pitScale, 10 * pitScale, 0, 0, Math.PI * 2);
                ctx.fill();

                if (fossilActivity < 0.5) {
                    ctx.fillStyle = '#10b981';
                    ctx.fillRect(-8, -10, 16, 16);
                    ctx.fillStyle = 'white';
                    ctx.font = 'bold 10px sans-serif';
                    ctx.fillText('⚡', -5, 2);
                } else {
                    const rigCount = fossilActivity > 1.3 ? 2 : 1;
                    for (let r = 0; r < rigCount; r++) {
                        ctx.save();
                        ctx.translate(r * 14 - 6, r * 3);

                        const bob = Math.sin(this.tickCounter * 0.12 * fossilActivity + r) * 2.8;

                        ctx.strokeStyle = '#1e293b';
                        ctx.lineWidth = 1.8;
                        ctx.beginPath();
                        ctx.moveTo(-7, 8);
                        ctx.lineTo(7, 8);
                        ctx.lineTo(0, -13);
                        ctx.closePath();
                        ctx.stroke();

                        ctx.strokeStyle = '#ea580c';
                        ctx.lineWidth = 2.8;
                        ctx.beginPath();
                        ctx.moveTo(-10, -13 + bob);
                        ctx.lineTo(10, -13 - bob);
                        ctx.stroke();

                        if (fossilActivity > 0.8) {
                            const flameSize = 3.5 + (yearElapsed / 50) * 3;
                            ctx.fillStyle = '#f59e0b';
                            ctx.beginPath();
                            ctx.arc(8, -18 - bob, flameSize, 0, Math.PI * 2);
                            ctx.fill();
                            ctx.fillStyle = '#ef4444';
                            ctx.beginPath();
                            ctx.arc(8, -20 - bob, flameSize * 0.6, 0, Math.PI * 2);
                            ctx.fill();
                        }
                        ctx.restore();
                    }

                    if (fossilActivity > 1.1) {
                        ctx.strokeStyle = '#451a03';
                        ctx.lineWidth = 3;
                        ctx.beginPath();
                        ctx.moveTo(8, 8);
                        ctx.lineTo(22 + (yearElapsed / 50) * 10, 14);
                        ctx.stroke();
                    }
                }
            }

            ctx.restore();
        });

        industryZones.forEach((zone) => {
            ctx.save();
            ctx.translate(zone.x, zone.y);

            if (indActivity < 0.6) {
                this.draw3DWindTurbine(ctx, -6, 0, 1.0);
                this.draw3DWindTurbine(ctx, 10, -5, 0.85);
                ctx.fillStyle = '#0284c7';
                ctx.fillRect(-12, 6, 11, 6);
                ctx.fillRect(3, 6, 11, 6);
            } else {
                ctx.fillStyle = '#334155';
                ctx.fillRect(-16, -4, 32, 16);

                ctx.fillStyle = '#64748b';
                ctx.beginPath();
                ctx.moveTo(-16, -4);
                ctx.lineTo(-8, -12);
                ctx.lineTo(24, -12);
                ctx.lineTo(16, -4);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = '#38bdf8';
                ctx.fillRect(-11, 2, 5, 5);
                ctx.fillRect(0, 2, 5, 5);
                ctx.fillRect(8, 2, 5, 5);

                const stackHeight = 14 + indActivity * 12 + (yearElapsed / 50) * 6;
                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(-11, -12 - stackHeight, 5, stackHeight);
                ctx.fillRect(3, -12 - stackHeight + 4, 6, stackHeight - 4);

                ctx.fillStyle = '#ef4444';
                ctx.fillRect(-11, -12 - stackHeight, 5, 3.5);
                ctx.fillRect(3, -12 - stackHeight + 4, 6, 3.5);
            }

            ctx.restore();
        });
    }

    drawOffshoreMarinePlatform(ctx, fossilActivity, yearElapsed) {
        if (fossilActivity < 0.5) {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(0, 0, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'white';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText('🌊', -5, 3);
            return;
        }

        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-10, -2);
        ctx.lineTo(-12, 12);
        ctx.moveTo(10, -2);
        ctx.lineTo(12, 12);
        ctx.moveTo(-10, -2);
        ctx.lineTo(10, 8);
        ctx.moveTo(10, -2);
        ctx.lineTo(-10, 8);
        ctx.stroke();

        ctx.fillStyle = '#eab308';
        ctx.fillRect(-14, -6, 28, 6);
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(-14, 0, 28, 2);

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-6, -6);
        ctx.lineTo(6, -6);
        ctx.lineTo(0, -22);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(14, -4, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 6px sans-serif';
        ctx.fillText('H', 12, -2);

        if (fossilActivity > 0.8) {
            const flameSize = 3.5 + (yearElapsed / 50) * 3;
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(-8, -18, flameSize, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(-8, -20, flameSize * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    draw3DWindTurbine(ctx, x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.0 * scale;
        ctx.beginPath();
        ctx.moveTo(0, 10 * scale);
        ctx.lineTo(0, -16 * scale);
        ctx.stroke();

        ctx.save();
        ctx.translate(0, -16 * scale);
        ctx.rotate(this.tickCounter * 0.08);
        for (let b = 0; b < 3; b++) {
            ctx.rotate((Math.PI * 2) / 3);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6 * scale;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -11 * scale);
            ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
    }

    drawRealWorldForestCanopies(ctx, yearElapsed) {
        const forestFactor = this.controls.forest;
        const annualRate = (forestFactor - 1.0) * 0.12;
        const cumulativeMultiplier = Math.max(0.15, 1.0 + annualRate * (yearElapsed / 2.0));

        if (this.treeSlots.length === 0) return;

        // Tree ratio across every zone (from 15% at heavy deforest to 95% at dense reforest)
        const activeTreeRatio = Math.min(0.95, Math.max(0.15, (forestFactor / 1.5) * cumulativeMultiplier));
        const sizeScale = Math.max(0.7, Math.min(1.45, 0.75 + (cumulativeMultiplier - 1.0) * 0.45));

        this.treeSlots.forEach((slot) => {
            // Check if tree is grown based on its local order within its specific zone
            const targetVisibleInZone = Math.floor(slot.maxZoneTrees * activeTreeRatio);
            const isGrown = slot.localOrder < targetVisibleInZone;

            ctx.save();
            ctx.translate(slot.x, slot.y);

            if (isGrown) {
                if (slot.type === 'pine') {
                    this.draw3DPineTree(ctx, slot.scale * sizeScale, cumulativeMultiplier);
                } else {
                    this.draw3DDeciduousTree(ctx, slot.scale * sizeScale, cumulativeMultiplier);
                }
            } else {
                // Cut tree stump with sawdust ring in deforested spots across all 3 zones
                ctx.fillStyle = '#451a03';
                ctx.fillRect(-2, 0, 4, 4);
                ctx.fillStyle = '#b45309';
                ctx.beginPath();
                ctx.ellipse(0, 0, 3.5, 2, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#78350f';
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }

            ctx.restore();
        });
    }

    draw3DPineTree(ctx, scale, cumulativeMultiplier) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-1.4 * scale, 0, 2.8 * scale, 7 * scale);

        const tiers = [
            { w: 14 * scale, h: 9 * scale, y: -1 * scale },
            { w: 11 * scale, h: 8 * scale, y: -6 * scale },
            { w: 8 * scale, h: 7 * scale, y: -12 * scale }
        ];

        const darkGreen = cumulativeMultiplier > 1.2 ? '#064e3b' : cumulativeMultiplier < 0.8 ? '#713f12' : '#047857';
        const lightGreen = cumulativeMultiplier > 1.2 ? '#059669' : cumulativeMultiplier < 0.8 ? '#a16207' : '#10b981';

        tiers.forEach(tier => {
            ctx.fillStyle = darkGreen;
            ctx.beginPath();
            ctx.moveTo(0, tier.y - tier.h);
            ctx.lineTo(-tier.w / 2, tier.y);
            ctx.lineTo(0, tier.y);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = lightGreen;
            ctx.beginPath();
            ctx.moveTo(0, tier.y - tier.h);
            ctx.lineTo(tier.w / 2, tier.y);
            ctx.lineTo(0, tier.y);
            ctx.closePath();
            ctx.fill();
        });
    }

    draw3DDeciduousTree(ctx, scale, cumulativeMultiplier) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-1.6 * scale, 0, 3.2 * scale, 8 * scale);

        const isDeforestedDying = cumulativeMultiplier < 0.8;
        const isLushReforested = cumulativeMultiplier > 1.2;

        const c1 = isLushReforested ? '#047857' : isDeforestedDying ? '#854d0e' : '#059669';
        const c2 = isLushReforested ? '#059669' : isDeforestedDying ? '#a16207' : '#10b981';
        const c3 = isLushReforested ? '#10b981' : isDeforestedDying ? '#ca8a04' : '#34d399';

        const spheres = [
            { x: -3.5 * scale, y: -4.5 * scale, r: 5.5 * scale, c: c1 },
            { x: 3.5 * scale, y: -4.5 * scale, r: 5.5 * scale, c: c2 },
            { x: 0, y: -9 * scale, r: 7 * scale, c: c3 }
        ];

        spheres.forEach(s => {
            const grad = ctx.createRadialGradient(s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.1, s.x, s.y, s.r);
            grad.addColorStop(0, isLushReforested ? '#a7f3d0' : isDeforestedDying ? '#fef08a' : '#dcfce7');
            grad.addColorStop(0.7, s.c);
            grad.addColorStop(1, isLushReforested ? '#064e3b' : isDeforestedDying ? '#713f12' : '#047857');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    drawFactorySmokePlumes(ctx, yearElapsed) {
        const industryZones = this.countryData.resourceZones.filter(z => z.type === 'industry');
        const indActivity = this.controls.industry;

        if (indActivity >= 0.7) {
            industryZones.forEach(zone => {
                if (Math.random() < 0.35 * indActivity) {
                    this.smokePuffs.push({
                        x: zone.x - 8 + (Math.random() - 0.5) * 5,
                        y: zone.y - 24,
                        vx: 0.3 + Math.random() * 0.5,
                        vy: -(1.2 + Math.random() * 1.5 * indActivity),
                        size: 4 + Math.random() * 3,
                        maxSize: 18 + indActivity * 14 + (yearElapsed / 50) * 10,
                        alpha: 0.8,
                        color: indActivity > 1.3 ? '#334155' : '#64748b'
                    });
                }
            });
        }

        for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
            const p = this.smokePuffs[i];
            p.x += p.vx;
            p.y += p.vy;
            p.size += 0.28;
            p.alpha -= 0.012;

            if (p.alpha <= 0) {
                this.smokePuffs.splice(i, 1);
            } else {
                ctx.save();
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }
    }

    drawHoverLabelOnly(ctx) {
        if (!this.hoveredItem) return;

        ctx.save();

        if (this.hoveredItem.type === 'resource') {
            const zone = this.hoveredItem.zone;
            const hx = this.hoveredItem.screenX;
            const hy = this.hoveredItem.screenY;
            const scale = this.viewport.scale;

            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2.2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(hx, hy, (zone.radius + 6) * scale, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            const title = `${this.getTypeEmoji(zone.type)} ${zone.name}`;
            const desc = zone.desc;

            ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
            const titleW = ctx.measureText(title).width;
            ctx.font = '500 10.5px Plus Jakarta Sans, sans-serif';
            const descW = ctx.measureText(desc).width;
            const cardW = Math.max(titleW, descW) + 24;
            const cardH = 46;

            let cardX = hx - cardW / 2;
            let cardY = hy - (zone.radius + 18) * scale - cardH;
            cardX = Math.max(10, Math.min(this.cssWidth - cardW - 10, cardX));
            cardY = Math.max(10, cardY);

            ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
            this.roundRect(ctx, cardX, cardY, cardW, cardH, 8, true, false);

            ctx.shadowColor = 'transparent';

            ctx.fillStyle = '#ffffff';
            ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(title, cardX + 12, cardY + 18);

            ctx.fillStyle = '#94a3b8';
            ctx.font = '500 10.5px Plus Jakarta Sans, sans-serif';
            ctx.fillText(desc, cardX + 12, cardY + 35);

        } else if (this.hoveredItem.type === 'ocean') {
            const ocean = this.hoveredItem.ocean;
            const ph = this.simState.oceanPh;

            const title = `🌊 ${ocean.name}`;
            let status = `Healthy Marine Carbon Sink (pH ${ph})`;
            let statusColor = '#38bdf8';

            if (ph < 7.95) {
                status = `Acidified Marine Zone (pH ${ph})`;
                statusColor = '#f87171';
            } else if (ph >= 8.15) {
                status = `Protected Blue Carbon Sink (pH ${ph})`;
                statusColor = '#34d399';
            }

            ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
            const titleW = ctx.measureText(title).width;
            ctx.font = '500 10.5px Plus Jakarta Sans, sans-serif';
            const statusW = ctx.measureText(status).width;
            const cardW = Math.max(titleW, statusW) + 24;
            const cardH = 46;

            let cardX = this.mousePos.x + 12;
            let cardY = this.mousePos.y - 24;
            if (cardX + cardW > this.cssWidth - 10) {
                cardX = this.mousePos.x - cardW - 12;
            }
            if (cardY + cardH > this.cssHeight - 10) {
                cardY = this.cssHeight - cardH - 10;
            }
            cardX = Math.max(10, cardX);
            cardY = Math.max(10, cardY);

            ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
            this.roundRect(ctx, cardX, cardY, cardW, cardH, 8, true, false);

            ctx.shadowColor = 'transparent';

            ctx.fillStyle = '#ffffff';
            ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(title, cardX + 12, cardY + 18);

            ctx.fillStyle = statusColor;
            ctx.font = '600 10.5px Plus Jakarta Sans, sans-serif';
            ctx.fillText(status, cardX + 12, cardY + 35);
        }

        ctx.restore();
    }

    getTypeEmoji(type) {
        if (type === 'forest') return '🌳';
        if (type === 'fossil') return '⛏️';
        if (type === 'industry') return '🏭';
        return '🌊';
    }

    roundRect(ctx, x, y, width, height, radius, fill, stroke) {
        let r = radius;
        if (typeof r === 'number') {
            r = { tl: r, tr: r, br: r, bl: r };
        } else {
            r = Object.assign({ tl: 0, tr: 0, br: 0, bl: 0 }, radius);
        }

        ctx.beginPath();
        ctx.moveTo(x + r.tl, y);
        ctx.lineTo(x + width - r.tr, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + r.tr);
        ctx.lineTo(x + width, y + height - r.br);
        ctx.quadraticCurveTo(x + width, y + height, x + width - r.br, y + height);
        ctx.lineTo(x + r.bl, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - r.bl);
        ctx.lineTo(x, y + r.tl);
        ctx.quadraticCurveTo(x, y, x + r.tl, y);
        ctx.closePath();
        if (fill) ctx.fill();
        if (stroke) ctx.stroke();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.app = new Geographic25DDioramaSim();
});
