// ==================================================
// MY HOME ADVENTURE – GRAPHICS
// Cartoon / semi-realistic SVG room items
// ==================================================

const safeColor = (value, fallback) =>
    /^#[0-9a-f]{6}$/i.test(value || "")
        ? value
        : fallback;

function svgWrapper(content, width = 120, height = 120) {
    return `
        <svg viewBox="0 0 ${width} ${height}"
             xmlns="http://www.w3.org/2000/svg"
             style="width:100%;height:100%;display:block;">
            ${content}
        </svg>
    `;
}

function shadowEllipse(cx, cy, rx, ry, opacity = 0.15) {
    return `
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"
                 fill="rgba(0,0,0,${opacity})"/>
    `;
}

// ==================================================
// ITEM TYPE DETECTION
// ==================================================

export function detectGraphicType(item = {}) {
    const text = `${item.id || ""} ${item.itemId || ""} ${item.name || ""} ${item.category || ""}`
        .toLowerCase();

    if (text.includes("bed")) return "bed";
    if (text.includes("lamp")) return "lamp";
    if (text.includes("sofa") || text.includes("couch")) return "sofa";
    if (text.includes("chair")) return "chair";
    if (text.includes("desk")) return "desk";
    if (text.includes("table")) return "table";
    if (text.includes("shelf") || text.includes("bookshelf")) return "shelf";
    if (text.includes("wardrobe") || text.includes("closet")) return "wardrobe";
    if (text.includes("rug") || text.includes("carpet")) return "rug";
    if (text.includes("plant") || text.includes("flower")) return "plant";
    if (text.includes("poster") || text.includes("picture")) return "poster";
    if (text.includes("book")) return "books";
    if (text.includes("window")) return "window";
    if (text.includes("pet bed")) return "petbed";
    if (text.includes("toy")) return "toy";
    if (text.includes("computer") || text.includes("laptop")) return "computer";

    return "generic";
}

export function getGraphicSize(type) {
    const sizes = {
        bed: { w: 150, h: 110 },
        sofa: { w: 140, h: 95 },
        wardrobe: { w: 100, h: 140 },
        shelf: { w: 100, h: 120 },
        desk: { w: 120, h: 90 },
        table: { w: 100, h: 80 },
        chair: { w: 70, h: 90 },
        rug: { w: 140, h: 60 },
        lamp: { w: 60, h: 100 },
        plant: { w: 70, h: 90 },
        poster: { w: 90, h: 110 },
        books: { w: 70, h: 50 },
        window: { w: 90, h: 90 },
        petbed: { w: 90, h: 50 },
        toy: { w: 55, h: 55 },
        computer: { w: 90, h: 65 },
        generic: { w: 80, h: 80 }
    };

    return sizes[type] || sizes.generic;
}

// ==================================================
// INDIVIDUAL SVG DRAWINGS
// ==================================================

function drawBed(color = "#4A90E2") {
    const frame = "#6E4D35";
    const blanket = safeColor(color, "#4A90E2");
    const pillow = "#F8F8F8";

    return svgWrapper(`
        ${shadowEllipse(75, 103, 52, 8)}
        <rect x="18" y="35" width="96" height="58" rx="6" fill="${frame}"/>
        <rect x="28" y="43" width="74" height="46" rx="4" fill="${blanket}"/>
        <rect x="32" y="48" width="26" height="18" rx="4" fill="${pillow}"/>
        <rect x="20" y="28" width="10" height="68" rx="3" fill="${frame}"/>
        <rect x="105" y="45" width="9" height="51" rx="3" fill="${frame}"/>
        <rect x="24" y="90" width="8" height="16" fill="${frame}"/>
        <rect x="101" y="90" width="8" height="16" fill="${frame}"/>
        <path d="M28 43 Q55 55 102 43" fill="rgba(255,255,255,0.18)"/>
    `, 130, 115);
}

function drawLamp(color = "#F7D154") {
    const shade = safeColor(color, "#F7D154");
    return svgWrapper(`
        ${shadowEllipse(30, 92, 14, 4)}
        <rect x="27" y="42" width="6" height="34" rx="3" fill="#777"/>
        <ellipse cx="30" cy="84" rx="18" ry="5" fill="#B68CFF"/>
        <path d="M14 28 L46 28 L39 47 L21 47 Z" fill="${shade}"/>
        <circle cx="30" cy="58" r="17" fill="#FFD74A" opacity="0.95"/>
        <circle cx="30" cy="58" r="9" fill="#FFF2A7"/>
        <path d="M30 12 L30 0 M17 17 L10 10 M43 17 L50 10 M12 30 L0 30 M48 30 L60 30"
              stroke="#FFC631" stroke-width="3" stroke-linecap="round"/>
    `, 60, 100);
}

function drawSofa(color = "#5F8EF2") {
    const body = safeColor(color, "#5F8EF2");
    return svgWrapper(`
        ${shadowEllipse(70, 82, 42, 7)}
        <rect x="24" y="36" width="92" height="34" rx="10" fill="${body}"/>
        <rect x="32" y="24" width="26" height="26" rx="10" fill="${body}"/>
        <rect x="82" y="24" width="26" height="26" rx="10" fill="${body}"/>
        <rect x="20" y="42" width="12" height="26" rx="5" fill="#4A63B3"/>
        <rect x="108" y="42" width="12" height="26" rx="5" fill="#4A63B3"/>
        <rect x="32" y="68" width="76" height="10" rx="4" fill="#4A63B3"/>
        <rect x="28" y="77" width="8" height="8" fill="#6A4B34"/>
        <rect x="104" y="77" width="8" height="8" fill="#6A4B34"/>
        <path d="M28 42 Q70 54 112 42" fill="rgba(255,255,255,0.16)"/>
    `, 140, 95);
}

function drawChair(color = "#A678F0") {
    const seat = safeColor(color, "#A678F0");
    return svgWrapper(`
        ${shadowEllipse(35, 81, 18, 5)}
        <rect x="18" y="15" width="34" height="28" rx="6" fill="${seat}"/>
        <rect x="21" y="40" width="28" height="16" rx="4" fill="${seat}"/>
        <rect x="22" y="56" width="5" height="22" fill="#6E4D35"/>
        <rect x="43" y="56" width="5" height="22" fill="#6E4D35"/>
        <rect x="24" y="16" width="4" height="60" fill="#6E4D35"/>
        <rect x="42" y="16" width="4" height="60" fill="#6E4D35"/>
    `, 70, 90);
}

function drawDesk(color = "#C48B5A") {
    const top = safeColor(color, "#C48B5A");
    return svgWrapper(`
        ${shadowEllipse(60, 77, 44, 6)}
        <rect x="18" y="20" width="84" height="14" rx="4" fill="${top}"/>
        <rect x="26" y="34" width="16" height="28" rx="3" fill="#AD7449"/>
        <rect x="78" y="34" width="16" height="28" rx="3" fill="#AD7449"/>
        <rect x="24" y="34" width="6" height="42" fill="#7B573C"/>
        <rect x="90" y="34" width="6" height="42" fill="#7B573C"/>
        <rect x="26" y="34" width="16" height="10" fill="#C89167"/>
        <path d="M18 20 Q60 30 102 20" fill="rgba(255,255,255,0.13)"/>
    `, 120, 90);
}

function drawTable(color = "#D49A64") {
    const top = safeColor(color, "#D49A64");
    return svgWrapper(`
        ${shadowEllipse(50, 70, 34, 5)}
        <ellipse cx="50" cy="23" rx="33" ry="12" fill="${top}"/>
        <rect x="46" y="23" width="8" height="34" rx="4" fill="#80583A"/>
        <ellipse cx="50" cy="62" rx="18" ry="6" fill="#8D6343"/>
    `, 100, 80);
}

function drawShelf(color = "#D4B07A") {
    const wood = safeColor(color, "#D4B07A");
    return svgWrapper(`
        ${shadowEllipse(50, 104, 32, 6)}
        <rect x="15" y="10" width="70" height="96" rx="5" fill="${wood}"/>
        <rect x="23" y="18" width="54" height="5" fill="#A57948"/>
        <rect x="23" y="44" width="54" height="5" fill="#A57948"/>
        <rect x="23" y="70" width="54" height="5" fill="#A57948"/>
        <rect x="23" y="96" width="54" height="5" fill="#A57948"/>
        <rect x="28" y="25" width="10" height="16" fill="#73C26D"/>
        <rect x="40" y="22" width="8" height="19" fill="#E86A8B"/>
        <rect x="51" y="26" width="11" height="15" fill="#5CA6F2"/>
        <rect x="29" y="51" width="14" height="16" fill="#F4BE46"/>
        <rect x="47" y="50" width="17" height="17" fill="#A778E8"/>
        <circle cx="38" cy="87" r="7" fill="#7CD48B"/>
        <circle cx="55" cy="88" r="7" fill="#F28787"/>
    `, 100, 120);
}

function drawWardrobe(color = "#B78658") {
    const wood = safeColor(color, "#B78658");
    return svgWrapper(`
        ${shadowEllipse(50, 124, 34, 7)}
        <rect x="15" y="12" width="70" height="112" rx="6" fill="${wood}"/>
        <rect x="20" y="20" width="28" height="96" rx="4" fill="#C8976A"/>
        <rect x="52" y="20" width="28" height="96" rx="4" fill="#C8976A"/>
        <circle cx="43" cy="68" r="3" fill="#F5E7A1"/>
        <circle cx="57" cy="68" r="3" fill="#F5E7A1"/>
        <rect x="12" y="8" width="76" height="8" rx="4" fill="#8A603E"/>
    `, 100, 140);
}

function drawRug(color = "#D5617E") {
    const rug = safeColor(color, "#D5617E");
    return svgWrapper(`
        <ellipse cx="70" cy="30" rx="58" ry="22" fill="${rug}"/>
        <ellipse cx="70" cy="30" rx="46" ry="15" fill="rgba(255,255,255,0.15)"/>
        <path d="M18 30 H122" stroke="rgba(255,255,255,0.35)" stroke-width="3"/>
        <path d="M25 18 Q70 42 115 18" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/>
    `, 140, 60);
}

function drawPlant(color = "#55A868") {
    const leaves = safeColor(color, "#55A868");
    return svgWrapper(`
        ${shadowEllipse(35, 81, 17, 5)}
        <ellipse cx="35" cy="30" rx="10" ry="22" fill="${leaves}" transform="rotate(-25 35 30)"/>
        <ellipse cx="35" cy="30" rx="10" ry="22" fill="${leaves}" transform="rotate(25 35 30)"/>
        <ellipse cx="26" cy="40" rx="8" ry="18" fill="#69BE76" transform="rotate(-40 26 40)"/>
        <ellipse cx="44" cy="40" rx="8" ry="18" fill="#69BE76" transform="rotate(40 44 40)"/>
        <rect x="28" y="46" width="14" height="6" fill="#7A9B4D"/>
        <path d="M18 50 H52 L46 76 H24 Z" fill="#D68AA0"/>
        <ellipse cx="35" cy="49" rx="17" ry="5" fill="#E7A0B4"/>
    `, 70, 90);
}

function drawPoster(color = "#70B7FF") {
    const accent = safeColor(color, "#70B7FF");
    return svgWrapper(`
        <rect x="10" y="8" width="70" height="94" rx="4" fill="#F7F7F7" stroke="#7B5E49" stroke-width="4"/>
        <rect x="18" y="16" width="54" height="28" rx="4" fill="${accent}"/>
        <circle cx="30" cy="28" r="7" fill="#FFD84D"/>
        <path d="M18 44 L34 31 L48 41 L72 18 V44 Z" fill="#67C17A"/>
        <path d="M20 60 H70 M20 70 H62 M20 80 H66" stroke="#B7B7B7" stroke-width="4" stroke-linecap="round"/>
    `, 90, 110);
}

function drawBooks(color = "#57A6F6") {
    const c1 = safeColor(color, "#57A6F6");
    return svgWrapper(`
        ${shadowEllipse(35, 43, 20, 4)}
        <rect x="10" y="20" width="20" height="16" rx="2" fill="#79D06D"/>
        <rect x="24" y="15" width="18" height="20" rx="2" fill="#E65A8A"/>
        <rect x="37" y="19" width="18" height="17" rx="2" fill="${c1}"/>
        <rect x="15" y="38" width="18" height="4" rx="2" fill="#E25C5C"/>
    `, 70, 50);
}

function drawWindow(color = "#A9DBFF") {
    const sky = safeColor(color, "#A9DBFF");
    return svgWrapper(`
        <rect x="10" y="10" width="70" height="70" rx="6" fill="#EAF7FF" stroke="#C6E6F8" stroke-width="5"/>
        <rect x="18" y="18" width="24" height="24" fill="${sky}"/>
        <rect x="48" y="18" width="24" height="24" fill="${sky}"/>
        <rect x="18" y="48" width="24" height="24" fill="${sky}"/>
        <rect x="48" y="48" width="24" height="24" fill="${sky}"/>
        <path d="M45 12 V78 M12 45 H78" stroke="white" stroke-width="5"/>
    `, 90, 90);
}

function drawComputer(color = "#7E8EF1") {
    const screen = safeColor(color, "#7E8EF1");
    return svgWrapper(`
        ${shadowEllipse(45, 56, 25, 4)}
        <rect x="12" y="10" width="66" height="34" rx="5" fill="#303742"/>
        <rect x="18" y="16" width="54" height="22" rx="3" fill="${screen}"/>
        <rect x="40" y="44" width="10" height="6" rx="2" fill="#555"/>
        <rect x="28" y="50" width="34" height="6" rx="3" fill="#858B95"/>
    `, 90, 65);
}

function drawGeneric(color = "#8FB7FF") {
    const fill = safeColor(color, "#8FB7FF");
    return svgWrapper(`
        ${shadowEllipse(40, 64, 24, 5)}
        <rect x="18" y="18" width="44" height="44" rx="10" fill="${fill}"/>
        <rect x="26" y="26" width="28" height="28" rx="6" fill="rgba(255,255,255,0.2)"/>
    `, 80, 80);
}

// ==================================================
// MAIN PUBLIC FUNCTION
// ==================================================

export function renderFurnitureGraphic(item = {}, options = {}) {
    const type = options.type || detectGraphicType(item);
    const color = options.color || item.colour || item.color || null;

    switch (type) {
        case "bed": return drawBed(color);
        case "lamp": return drawLamp(color);
        case "sofa": return drawSofa(color);
        case "chair": return drawChair(color);
        case "desk": return drawDesk(color);
        case "table": return drawTable(color);
        case "shelf": return drawShelf(color);
        case "wardrobe": return drawWardrobe(color);
        case "rug": return drawRug(color);
        case "plant": return drawPlant(color);
        case "poster": return drawPoster(color);
        case "books": return drawBooks(color);
        case "window": return drawWindow(color);
        case "computer": return drawComputer(color);
        default: return drawGeneric(color);
    }
}

// ==================================================
// ROOM BACKGROUNDS
// ==================================================

export function getRoomStyle(roomId = "bedroom", design = {}) {
    const presets = {
        bedroom: {
            wall: "#EBDCC8",
            floor: "#C89C6B"
        },
        livingroom: {
            wall: "#E8E0D2",
            floor: "#B78558"
        },
        kitchen: {
            wall: "#F4EFE8",
            floor: "#C9D2D9"
        },
        bathroom: {
            wall: "#DDEFF8",
            floor: "#BFD2DC"
        },
        garden: {
            wall: "#BFE5FF",
            floor: "#7EC46E"
        },
        attic: {
            wall: "#D9C4A4",
            floor: "#9E7A56"
        }
    };

    const base = presets[roomId] || presets.bedroom;

    return {
        wall: safeColor(design.wall, base.wall),
        floor: safeColor(design.floor, base.floor)
    };
}