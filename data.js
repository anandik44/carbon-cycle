// High-Precision Real-World Geographic Boundaries & Diorama Coordinates
export const REGIONAL_DATA = {
    india: {
        id: "india",
        name: "India",
        flag: "🇮🇳",
        center: { x: 400, y: 290 },
        tagline: "Heavy thermal coal combustion & growing industrial base, buffered by tropical rainforests & marine basins.",
        currentDefaults: {
            forest: 0.95,
            fossil: 1.40,
            industry: 1.30,
            ocean: 0.95,
            situationSummary: "India's baseline is marked by expanding thermal coal generation and manufacturing, producing a net carbon surplus (+1.8 GtC/yr)."
        },
        baseline: {
            co2Ppm: 422,
            forestGtC: 7.2,
            fossilEmissionsGtC: 2.8,
            industryEmissionsGtC: 1.4,
            oceanAbsorptionGtC: 0.9,
            oceanPh: 8.12
        },
        // Authentic High-Fidelity Indian Boundary (Crown of Kashmir, Gujarat Peninsulas, Southern V-Cape, Northeast Seven Sisters)
        boundary: [
            // Jammu & Kashmir / Ladakh Crown
            { x: 382, y: 55 },  // Siachen / Karakoram North Apex
            { x: 405, y: 68 },  // Ladakh North-East
            { x: 425, y: 92 },  // Aksai Chin border
            { x: 418, y: 118 }, // Himachal Pradesh
            { x: 438, y: 140 }, // Uttarakhand Border
            // Nepal Border Notch
            { x: 472, y: 168 }, // West Nepal border
            { x: 508, y: 182 }, // Central Nepal border
            { x: 538, y: 172 }, // East Nepal border
            // Sikkim & Bhutan
            { x: 544, y: 154 }, // Sikkim Peak
            { x: 555, y: 175 }, // Bhutan West
            { x: 588, y: 168 }, // Bhutan East
            // Northeast (Seven Sisters)
            { x: 630, y: 142 }, // Arunachal Pradesh North
            { x: 665, y: 165 }, // Arunachal East Apex
            { x: 658, y: 198 }, // Nagaland Border
            { x: 642, y: 232 }, // Manipur Border
            { x: 628, y: 265 }, // Mizoram South Tip
            { x: 610, y: 252 }, // Tripura
            { x: 595, y: 218 }, // Meghalaya Plateau
            { x: 565, y: 195 }, // Siliguri Corridor (Chicken's Neck)
            // East Coast & Delta
            { x: 552, y: 242 }, // West Bengal / Kolkata
            { x: 548, y: 275 }, // Sundarbans Delta
            { x: 518, y: 312 }, // Odisha (Mahanadi Delta / Puri)
            { x: 485, y: 375 }, // Andhra Coast (Visakhapatnam)
            { x: 458, y: 435 }, // Godavari / Krishna Delta
            { x: 438, y: 482 }, // Chennai / Coromandel Coast
            { x: 422, y: 528 }, // Palk Strait / Tamil Nadu
            // Southern Tip (Kanyakumari)
            { x: 402, y: 562 }, // Cape Comorin (Kanyakumari Apex)
            // West Coast
            { x: 388, y: 525 }, // Kerala (Trivandrum / Kochi)
            { x: 372, y: 462 }, // Malabar Coast / Mangalore
            { x: 358, y: 412 }, // Goa
            { x: 342, y: 352 }, // Maharashtra / Konkan Coast
            { x: 324, y: 308 }, // Mumbai
            // Gujarat Peninsulas
            { x: 306, y: 288 }, // Gulf of Khambhat
            { x: 268, y: 300 }, // Kathiawar South (Diu / Somnath)
            { x: 238, y: 282 }, // Kathiawar West (Dwarka)
            { x: 252, y: 254 }, // Gulf of Kutch
            { x: 232, y: 235 }, // Kutch Peninsula West
            { x: 264, y: 218 }, // Great Rann of Kutch
            // Western Desert Border
            { x: 294, y: 205 }, // Rajasthan West (Barmer)
            { x: 312, y: 165 }, // Rajasthan North-West (Jaisalmer / Bikaner)
            { x: 338, y: 132 }, // Punjab Border (Amritsar)
            { x: 362, y: 95 }   // Jammu Border heading to Kashmir apex
        ],
        oceanZones: [
            { name: "Arabian Sea (West Coast)", x: 165, y: 395, radius: 120 },
            { name: "Bay of Bengal (East Coast)", x: 675, y: 375, radius: 120 },
            { name: "Indian Ocean (Deep South)", x: 402, y: 645, radius: 85 }
        ],
        resourceZones: [
            {
                id: "forest_western_ghats",
                type: "forest",
                name: "Western Ghats & Nilgiri Rainforests",
                x: 378, y: 465, radius: 18, density: 24,
                desc: "Biodiverse tropical rainforest along the southwest coast."
            },
            {
                id: "forest_sundarbans_east",
                type: "forest",
                name: "Sundarbans & Northeast Belts",
                x: 605, y: 185, radius: 22, density: 22,
                desc: "Mangrove blue carbon & Himalayan foothill forests."
            },
            {
                id: "forest_central",
                type: "forest",
                name: "Central Highlands & Satpura Forests",
                x: 425, y: 285, radius: 22, density: 20,
                desc: "Broadleaf deciduous forests buffering climate extremes."
            },
            {
                id: "fossil_jharkhand",
                type: "fossil",
                name: "Jharia & Raniganj Coal Belt",
                x: 485, y: 255, radius: 18,
                desc: "Major thermal coal mines releasing CO₂ & particulate soot."
            },
            {
                id: "fossil_mumbai_high",
                type: "fossil",
                isOffshore: true,
                name: "Mumbai High Offshore Oil Fields",
                x: 215, y: 365, radius: 20,
                desc: "Offshore marine petroleum extraction rigs in the Arabian Sea shelf."
            },
            {
                id: "industry_west",
                type: "industry",
                name: "Gujarat & Maharashtra Industrial Hub",
                x: 325, y: 275, radius: 18,
                desc: "Petrochemical refineries, steel mills, and manufacturing."
            },
            {
                id: "industry_south",
                type: "industry",
                name: "Chennai & Bengaluru Industrial Belt",
                x: 418, y: 455, radius: 18,
                desc: "Energy-intensive industrial parks and auto manufacturing."
            }
        ]
    },
    usa: {
        id: "usa",
        name: "USA",
        flag: "🇺🇸",
        center: { x: 400, y: 300 },
        tagline: "Vast shale oil & gas extraction and heavy industrial consumption, supported by extensive temperate forests.",
        currentDefaults: {
            forest: 1.05,
            fossil: 1.50,
            industry: 1.35,
            ocean: 1.00,
            situationSummary: "The USA features heavy fossil extraction from shale basins and high industrial output, counterbalanced by large temperate forests."
        },
        baseline: {
            co2Ppm: 422,
            forestGtC: 16.5,
            fossilEmissionsGtC: 4.9,
            industryEmissionsGtC: 2.2,
            oceanAbsorptionGtC: 1.6,
            oceanPh: 8.12
        },
        // Authentic USA Geographic Boundary: Pacific Coast, Mexican Border, Texas Coast, Florida Peninsula, East Coast, Maine, Great Lakes
        boundary: [
            { x: 175, y: 135 }, // Washington (Olympic Peninsula)
            { x: 235, y: 138 }, // Washington / Idaho Border (49th Parallel)
            { x: 335, y: 138 }, // Montana Border
            { x: 435, y: 138 }, // North Dakota
            { x: 485, y: 142 }, // Minnesota (Lake of the Woods)
            { x: 525, y: 148 }, // Lake Superior North
            { x: 555, y: 140 }, // Upper Michigan Peninsula
            { x: 565, y: 172 }, // Lake Michigan / Huron
            { x: 615, y: 165 }, // Lake Erie / Ontario
            { x: 672, y: 110 }, // Maine Northern Tip
            { x: 685, y: 145 }, // Maine Coast
            { x: 658, y: 195 }, // Boston / Cape Cod
            { x: 638, y: 245 }, // New York Harbor / New Jersey
            { x: 622, y: 295 }, // Chesapeake Bay / Virginia
            { x: 605, y: 345 }, // Cape Hatteras / North Carolina
            { x: 585, y: 395 }, // Georgia Coast (Savannah)
            { x: 582, y: 442 }, // Florida Atlantic Coast
            { x: 585, y: 495 }, // Miami / Florida Keys
            { x: 558, y: 485 }, // Florida Cape Sable / Everglades
            { x: 545, y: 425 }, // Florida Tampa Bay
            { x: 512, y: 422 }, // Florida Panhandle
            { x: 475, y: 418 }, // Mississippi / Louisiana Delta
            { x: 425, y: 415 }, // Texas Coast (Galveston / Houston)
            { x: 388, y: 458 }, // Southernmost Texas (Brownsville Apex)
            { x: 352, y: 415 }, // Texas Rio Grande (Laredo)
            { x: 312, y: 385 }, // Texas Big Bend
            { x: 262, y: 382 }, // El Paso / New Mexico Border
            { x: 215, y: 385 }, // Arizona Southern Border
            { x: 172, y: 388 }, // San Diego / Baja Border
            { x: 152, y: 335 }, // Los Angeles / Southern California
            { x: 148, y: 265 }, // San Francisco / Bay Area
            { x: 155, y: 195 }  // Oregon Pacific Coast
        ],
        oceanZones: [
            { name: "Pacific Ocean (West Coast)", x: 65, y: 260, radius: 95 },
            { name: "Atlantic Ocean (East Coast)", x: 740, y: 280, radius: 95 },
            { name: "Gulf of Mexico (South)", x: 480, y: 510, radius: 85 }
        ],
        resourceZones: [
            {
                id: "forest_pnw",
                type: "forest",
                name: "Pacific Northwest Old-Growth Rainforest",
                x: 205, y: 175, radius: 22, density: 22,
                desc: "High-biomass temperate rainforests storing immense carbon reserves."
            },
            {
                id: "forest_appalachian",
                type: "forest",
                name: "Appalachian & Eastern Hardwood Canopy",
                x: 575, y: 265, radius: 25, density: 22,
                desc: "Dense hardwood forests absorbing millions of tons of CO₂ annually."
            },
            {
                id: "fossil_permian",
                type: "fossil",
                name: "Permian Basin & Texas Shale Formations",
                x: 355, y: 360, radius: 22,
                desc: "Massive hydraulic fracturing and natural gas flaring zone."
            },
            {
                id: "fossil_wyoming",
                type: "fossil",
                name: "Powder River Basin Coal Mines",
                x: 310, y: 205, radius: 18,
                desc: "Large-scale surface coal extraction supplying power plants."
            },
            {
                id: "industry_midwest",
                type: "industry",
                name: "Midwest & Great Lakes Industrial Hub",
                x: 505, y: 225, radius: 22,
                desc: "Heavy steel production, automotive, and grid generation hubs."
            },
            {
                id: "industry_gulf",
                type: "industry",
                name: "Gulf Coast Petrochemical Corridor",
                x: 445, y: 390, radius: 18,
                desc: "Refinery and chemical plants processing hydrocarbon feedstock."
            }
        ]
    },
    brazil: {
        id: "brazil",
        name: "Brazil / Amazon",
        flag: "🇧🇷",
        center: { x: 420, y: 320 },
        tagline: "Critical global carbon reservoir facing ongoing deforestation pressure from agricultural clearing.",
        currentDefaults: {
            forest: 0.75,
            fossil: 0.85,
            industry: 0.80,
            ocean: 1.05,
            situationSummary: "Brazil's critical challenge is Amazon deforestation: forest loss weakens Earth's largest terrestrial carbon sponge."
        },
        baseline: {
            co2Ppm: 422,
            forestGtC: 48.0,
            fossilEmissionsGtC: 1.2,
            industryEmissionsGtC: 0.8,
            oceanAbsorptionGtC: 1.4,
            oceanPh: 8.12
        },
        // Authentic Brazil Silhouette: Vast Amazon Northwest, Cape São Roque East, Rio / São Paulo South
        boundary: [
            { x: 300, y: 110 }, // Northern Amapá / Guiana Border
            { x: 380, y: 95 },  // Northern Pará
            { x: 475, y: 125 }, // Maranhão Coast
            { x: 565, y: 165 }, // Ceará Coast / Fortaleza
            { x: 635, y: 225 }, // Cape São Roque (Natal / Easternmost Atlantic Tip)
            { x: 620, y: 295 }, // Recife / Pernambuco
            { x: 590, y: 365 }, // Bahia Coast / Salvador
            { x: 535, y: 440 }, // Rio de Janeiro / Santos
            { x: 475, y: 510 }, // Santa Catarina Coast
            { x: 420, y: 555 }, // Southern Tip (Rio Grande do Sul)
            { x: 380, y: 485 }, // Uruguay / Argentina Border
            { x: 345, y: 415 }, // Paraguay / Pantanal Border
            { x: 265, y: 345 }, // Mato Grosso West / Bolivia Border
            { x: 205, y: 285 }, // Acre Westernmost Rainforest Tip
            { x: 210, y: 205 }, // Amazonas Northwest Border (Colombia)
            { x: 255, y: 145 }  // Roraima North Border (Venezuela)
        ],
        oceanZones: [
            { name: "North Atlantic Ocean", x: 575, y: 95, radius: 95 },
            { name: "South Atlantic Ocean", x: 690, y: 375, radius: 105 }
        ],
        resourceZones: [
            {
                id: "forest_amazon_north",
                type: "forest",
                name: "Amazon Core Rainforest (North-West)",
                x: 320, y: 205, radius: 28, density: 26,
                desc: "The 'Lungs of the Earth', storing over 40 billion tons of carbon."
            },
            {
                id: "forest_cerrado",
                type: "forest",
                name: "Cerrado Savanna & Transition Forests",
                x: 435, y: 305, radius: 24, density: 20,
                desc: "Deep-root scrubland under pressure from soy and pasture expansion."
            },
            {
                id: "forest_atlantic",
                type: "forest",
                name: "Atlantic Coastal Forest Belt",
                x: 515, y: 405, radius: 20, density: 18,
                desc: "High biodiversity hotspot undergoing active reforestation."
            },
            {
                id: "fossil_carajas",
                type: "fossil",
                name: "Carajás Mining Complex & Charcoal",
                x: 445, y: 205, radius: 18,
                desc: "Massive open-pit iron ore and mineral extraction operations."
            },
            {
                id: "fossil_presalt",
                type: "fossil",
                isOffshore: true,
                name: "Offshore Santos Pre-Salt Oil Basin",
                x: 620, y: 445, radius: 20,
                desc: "Deepwater marine crude oil extraction platforms."
            },
            {
                id: "industry_southeast",
                type: "industry",
                name: "São Paulo & Rio Industrial Megalopolis",
                x: 465, y: 450, radius: 22,
                desc: "Automotive, metallurgical, and chemical industrial engine."
            }
        ]
    },
    china: {
        id: "china",
        name: "China",
        flag: "🇨🇳",
        center: { x: 420, y: 290 },
        tagline: "World's largest industrial manufacturing base & coal user, paired with aggressive national afforestation programs.",
        currentDefaults: {
            forest: 1.20,
            fossil: 1.65,
            industry: 1.60,
            ocean: 0.90,
            situationSummary: "China represents high industrial and coal emissions running alongside the world's most aggressive desert afforestation."
        },
        baseline: {
            co2Ppm: 422,
            forestGtC: 11.0,
            fossilEmissionsGtC: 9.8,
            industryEmissionsGtC: 4.8,
            oceanAbsorptionGtC: 1.8,
            oceanPh: 8.12
        },
        // Authentic China Silhouette: Rooster Head (Heilongjiang), Shandong Peninsula, Yangtze Delta, Guangdong South, Xinjiang/Tibet West
        boundary: [
            { x: 195, y: 205 }, // Xinjiang Northwest Tip
            { x: 295, y: 135 }, // Inner Mongolia North
            { x: 445, y: 112 }, // Mongolian Border Curve
            { x: 575, y: 72 },  // Heilongjiang Rooster Crown (North Tip)
            { x: 665, y: 92 },  // Heilongjiang Northeast Beak
            { x: 675, y: 172 }, // Jilin / Liaoning Border
            { x: 610, y: 202 }, // Bohai Bay / Beijing
            { x: 655, y: 242 }, // Shandong Peninsula
            { x: 638, y: 308 }, // Yangtze River Delta (Shanghai)
            { x: 605, y: 392 }, // Fujian / Taiwan Strait
            { x: 530, y: 442 }, // Guangdong / Pearl River Delta
            { x: 465, y: 432 }, // Guangxi Coast
            { x: 395, y: 392 }, // Yunnan Southwest Border
            { x: 285, y: 362 }, // Tibetan Plateau South (Himalayas)
            { x: 185, y: 292 }  // Tibetan Plateau West
        ],
        oceanZones: [
            { name: "Bohai & Yellow Sea", x: 705, y: 215, radius: 75 },
            { name: "East China Sea", x: 725, y: 335, radius: 85 },
            { name: "South China Sea", x: 545, y: 525, radius: 90 }
        ],
        resourceZones: [
            {
                id: "forest_northeast",
                type: "forest",
                name: "Greater Khingan Northern Forests",
                x: 585, y: 122, radius: 22, density: 22,
                desc: "Taiga coniferous forests acting as a cold boreal carbon sink."
            },
            {
                id: "forest_great_green_wall",
                type: "forest",
                name: "Great Green Wall Afforestation Belt",
                x: 385, y: 172, radius: 24, density: 20,
                desc: "World's largest afforestation project reclaiming desert margins."
            },
            {
                id: "forest_south_subtropical",
                type: "forest",
                name: "Southern Evergreen Mountain Forests",
                x: 455, y: 348, radius: 22, density: 20,
                desc: "Moist evergreen broadleaf forests with high vegetative sequestration."
            },
            {
                id: "fossil_shanxi",
                type: "fossil",
                name: "Shanxi & Shaanxi Coal Basins",
                x: 475, y: 218, radius: 20,
                desc: "Dense concentration of underground coal extraction & thermal power."
            },
            {
                id: "industry_yangtze",
                type: "industry",
                name: "Yangtze River Delta Industrial Hub (Shanghai)",
                x: 575, y: 292, radius: 22,
                desc: "Massive steel, microelectronics, and chemical manufacturing zone."
            },
            {
                id: "industry_pearl_river",
                type: "industry",
                name: "Pearl River Delta Hub (Guangdong)",
                x: 505, y: 392, radius: 20,
                desc: "High-density global electronics and export manufacturing center."
            }
        ]
    },
    indonesia: {
        id: "indonesia",
        name: "Indonesia",
        flag: "🇮🇩",
        center: { x: 420, y: 310 },
        tagline: "Vast peatland tropical rainforests under clearing threat, paired with major thermal coal exports & coral sinks.",
        currentDefaults: {
            forest: 0.70,
            fossil: 1.25,
            industry: 0.85,
            ocean: 1.25,
            situationSummary: "Indonesia faces high carbon emissions from peatland deforestation and coal mining, but possesses extraordinary blue carbon sinks."
        },
        baseline: {
            co2Ppm: 422,
            forestGtC: 18.0,
            fossilEmissionsGtC: 1.9,
            industryEmissionsGtC: 0.9,
            oceanAbsorptionGtC: 2.1,
            oceanPh: 8.12
        },
        // Authentic Indonesian Archipelago: Sumatra NW diagonal, Java south chain, Borneo/Kalimantan center, Sulawesi K-shape, Papua east
        boundary: [
            { x: 172, y: 148 }, // Sumatra Aceh Tip
            { x: 242, y: 208 }, // Sumatra Central
            { x: 302, y: 272 }, // Sumatra South / Sunda Strait
            { x: 348, y: 328 }, // West Java
            { x: 428, y: 342 }, // Central Java
            { x: 498, y: 338 }, // East Java / Bali
            { x: 568, y: 332 }, // Nusa Tenggara Chain
            { x: 658, y: 298 }, // Timor / Maluku South
            { x: 738, y: 258 }, // Papua South Tip
            { x: 752, y: 202 }, // Papua North Coast
            { x: 668, y: 212 }, // Papua West / Bird's Head Peninsula
            { x: 578, y: 208 }, // Maluku / Halmahera
            { x: 532, y: 248 }, // Sulawesi Island K-shape
            { x: 472, y: 172 }, // East Kalimantan / Borneo North
            { x: 392, y: 178 }, // West Kalimantan
            { x: 328, y: 218 }, // Belitung / Riau Islands
            { x: 212, y: 142 }  // Sumatra North Coast
        ],
        oceanZones: [
            { name: "Java Sea & Coral Triangle", x: 418, y: 278, radius: 95 },
            { name: "Indian Ocean (South Shelf)", x: 298, y: 438, radius: 90 },
            { name: "Pacific Marine Basin (East)", x: 712, y: 158, radius: 85 }
        ],
        resourceZones: [
            {
                id: "forest_kalimantan",
                type: "forest",
                name: "Borneo (Kalimantan) Peat Forests",
                x: 422, y: 212, radius: 26, density: 24,
                desc: "Deep subterranean peat stores sequestering vast organic carbon."
            },
            {
                id: "forest_sumatra",
                type: "forest",
                name: "Sumatra Highland Rainforests",
                x: 232, y: 198, radius: 22, density: 20,
                desc: "Tropical wilderness threatened by oil palm expansion and fires."
            },
            {
                id: "forest_papua",
                type: "forest",
                name: "Papua Pristine Lowland Canopy",
                x: 698, y: 232, radius: 24, density: 22,
                desc: "Intact untouched ancient rainforest acting as a pure carbon sponge."
            },
            {
                id: "fossil_east_kalimantan",
                type: "fossil",
                name: "East Kalimantan Open-Cut Coal Mines",
                x: 478, y: 212, radius: 18,
                desc: "Major exporter of thermal coal powering regional Asian grids."
            },
            {
                id: "fossil_sumatra_oil",
                type: "fossil",
                name: "Duri & Minas Inland Oil Fields",
                x: 258, y: 172, radius: 16,
                desc: "Heavy crude oil extraction with thermal recovery emissions."
            },
            {
                id: "industry_java",
                type: "industry",
                name: "Greater Jakarta & Java Industrial Corridor",
                x: 372, y: 328, radius: 18,
                desc: "Cement factories, automotive assembly, and thermal power clusters."
            }
        ]
    }
};

// 4 Curated Real-World "What-If" Crisis & Transition Scenarios
export const GLOBAL_SCENARIOS = {
    amazon_deforestation: {
        id: "amazon_deforestation",
        name: "Amazon Rainforest Deforestation",
        country: "brazil",
        icon: "🪓",
        desc: "Severe agricultural clear-cutting and forest dieback turn Earth's largest tropical rainforest into a net carbon source.",
        forest: 0.40,
        fossil: 1.10,
        industry: 0.90,
        ocean: 0.90
    },
    fossil_surge: {
        id: "fossil_surge",
        name: "High-Emissions Fossil Surge",
        country: "china",
        icon: "🏭",
        desc: "Unchecked thermal coal combustion and heavy industrial manufacturing overload the atmosphere with dense smog.",
        forest: 0.90,
        fossil: 1.85,
        industry: 1.80,
        ocean: 0.80
    },
    ocean_acidification: {
        id: "ocean_acidification",
        name: "Severe Ocean Acidification",
        country: "indonesia",
        icon: "🌊",
        desc: "Excess carbon absorption and mangrove loss collapse the ocean alkaline buffer, driving pH down and bleaching coral reefs.",
        forest: 0.65,
        fossil: 1.50,
        industry: 1.20,
        ocean: 0.45
    },
    green_transition: {
        id: "green_transition",
        name: "Net-Zero Clean Transition",
        country: "usa",
        icon: "🌿",
        desc: "Rapid fossil fuel phase-out, 100% renewable power grid, active afforestation, and protected marine blue carbon.",
        forest: 1.65,
        fossil: 0.35,
        industry: 0.40,
        ocean: 1.55
    }
};
if (typeof window !== 'undefined') {
    window.REGIONAL_DATA = REGIONAL_DATA;
    window.GLOBAL_SCENARIOS = GLOBAL_SCENARIOS;
}


