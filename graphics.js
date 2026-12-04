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
// ==================================================
// GRAPHICS UPDATE – NEW FURNITURE AND APPLIANCES
// ==================================================

const originalDetectGraphicType = detectGraphicType;
const originalRenderFurnitureGraphic = renderFurnitureGraphic;
const originalGetGraphicSize = getGraphicSize;

const newGraphicTypes = {
    f05: "armchair",
    f17: "television",
    f18: "television",
    f19: "laptop",
    f22: "fridge",
    f23: "cooker",
    f24: "cupboard",
    f25: "microwave",
    f26: "bath",
    f27: "shower",
    f28: "toilet",
    f29: "mirror",
    f30: "storagebox",
    f31: "bedside",
    f32: "piano",
    f33: "fireplace",
    f34: "aquarium",
    f35: "washingmachine",
    d08: "vase",
    d14: "clock",
    d15: "curtains",
    d16: "cushion",
    g09: "flowerbed",
    g11: "bench",
    g12: "fence",
    g13: "pond",
    g14: "pool",
    g16: "doghouse",
    g17: "rabbithouse",
    g18: "birdhouse",
    g19: "swing",
    g20: "slide"
};

// ==================================================
// REFRIGERATOR
// ==================================================

function drawFridge(color) {

    const c = safeColor(color, "#DDE5ED");

    return svgWrapper(`
        ${shadowEllipse(50,148,34,6)}

        <rect x="17" y="5" width="68" height="140"
            rx="8" fill="#9DA9B3"/>

        <rect x="12" y="5" width="67" height="58"
            rx="6" fill="${c}" stroke="#87939C" stroke-width="2"/>

        <rect x="12" y="66" width="67" height="79"
            rx="6" fill="${c}" stroke="#87939C" stroke-width="2"/>

        <rect x="65" y="25" width="6" height="25"
            rx="3" fill="#707C85"/>

        <rect x="65" y="78" width="6" height="32"
            rx="3" fill="#707C85"/>

        <rect x="18" y="12" width="7" height="43"
            rx="3" fill="white" opacity=".35"/>

        <rect x="18" y="73" width="7" height="62"
            rx="3" fill="white" opacity=".35"/>

    `,100,155);
}

// ==================================================
// COOKER AND OVEN
// ==================================================

function drawCooker(color) {

    const c = safeColor(color, "#D8DEE4");

    return svgWrapper(`
        ${shadowEllipse(60,125,48,5)}

        <rect x="10" y="25" width="100" height="98"
            rx="5" fill="${c}" stroke="#87929B" stroke-width="2"/>

        <path d="M10 25 L22 8 H98 L110 25Z"
            fill="#424952"/>

        <g fill="#20252B" stroke="#858E98" stroke-width="2">
            <ellipse cx="36" cy="14" rx="13" ry="5"/>
            <ellipse cx="77" cy="14" rx="13" ry="5"/>
            <ellipse cx="30" cy="22" rx="13" ry="5"/>
            <ellipse cx="85" cy="22" rx="13" ry="5"/>
        </g>

        ${[25,42,60,78,95].map(x => `
            <circle cx="${x}" cy="36" r="6" fill="#626C75"/>
            <path d="M${x} 32 V36" stroke="white" stroke-width="2"/>
        `).join("")}

        <rect x="19" y="51" width="82" height="60"
            rx="5" fill="#303B46"/>

        <rect x="27" y="66" width="66" height="35"
            rx="3" fill="#7893A5"/>

        <rect x="28" y="56" width="64" height="5"
            rx="2" fill="#DDE5EA"/>

        <path d="M30 98 L65 68 H88 L53 98Z"
            fill="white" opacity=".15"/>

    `,120,135);
}

// ==================================================
// WASHING MACHINE
// ==================================================

function drawWashingMachine() {

    return svgWrapper(`
        ${shadowEllipse(60,125,45,6)}

        <rect x="12" y="5" width="96" height="118"
            rx="7" fill="#EDF1F4"
            stroke="#A3ADB5" stroke-width="2"/>

        <rect x="12" y="5" width="96" height="28"
            rx="5" fill="#D3DAE0"/>

        <rect x="20" y="14" width="30" height="10"
            rx="2" fill="#A2B0BC"/>

        <circle cx="87" cy="19" r="9" fill="#788590"/>

        <circle cx="60" cy="77" r="36" fill="#ABB8C4"/>

        <circle cx="60" cy="77" r="28"
            fill="#344E63" stroke="#E2E9ED" stroke-width="5"/>

        <path d="M35 84 Q46 65 61 80 T85 80 V96 H35Z"
            fill="#8ACCE8"/>

        <ellipse cx="49" cy="65" rx="9" ry="5"
            fill="white" opacity=".4"/>

    `,120,135);
}

// ==================================================
// MICROWAVE
// ==================================================

function drawMicrowave() {

    return svgWrapper(`
        ${shadowEllipse(65,79,53,5)}

        <rect x="5" y="8" width="120" height="68"
            rx="7" fill="#D6DEE5"
            stroke="#89949E" stroke-width="2"/>

        <rect x="13" y="16" width="80" height="51"
            rx="4" fill="#344652"/>

        <rect x="18" y="21" width="65" height="41"
            fill="#657C89"/>

        <path d="M18 54 L48 21 H65 L35 62Z"
            fill="white" opacity=".13"/>

        <rect x="99" y="16" width="19" height="12"
            rx="2" fill="#263D35"/>

        <circle cx="109" cy="43" r="7" fill="#89949E"/>

        <rect x="100" y="56" width="17" height="6"
            rx="2" fill="#7B8790"/>

    `,130,85);
}

// ==================================================
// TELEVISION
// ==================================================

function drawTelevision() {

    return svgWrapper(`
        ${shadowEllipse(70,98,38,5)}

        <rect x="5" y="5" width="130" height="76"
            rx="5" fill="#252C35"/>

        <rect x="11" y="11" width="118" height="63"
            rx="2" fill="#87BFE4"/>

        <circle cx="105" cy="29" r="12" fill="#FFE18A"/>

        <path d="M11 68 L48 29 L81 65 L100 42 L129 70
            V74 H11Z" fill="#578E68"/>

        <rect x="64" y="81" width="12" height="12"
            fill="#424A54"/>

        <rect x="40" y="92" width="60" height="6"
            rx="3" fill="#424A54"/>

    `,140,105);
}

// ==================================================
// LAPTOP
// ==================================================

function drawLaptop(color) {

    const c = safeColor(color, "#A8B4C0");

    return svgWrapper(`
        ${shadowEllipse(65,90,54,5)}

        <rect x="18" y="5" width="94" height="62"
            rx="5" fill="${c}" stroke="#46525D" stroke-width="3"/>

        <rect x="25" y="12" width="80" height="47"
            rx="2" fill="#79BCE4"/>

        <path d="M18 67 H112 L127 86 H3Z"
            fill="${c}" stroke="#46525D" stroke-width="2"/>

        <path d="M30 71 H100 L107 79 H23Z"
            fill="#535F6B"/>

        <rect x="53" y="80" width="24" height="4"
            rx="2" fill="#DDE5EB"/>

    `,130,95);
}

// ==================================================
// KITCHEN CUPBOARD
// ==================================================

function drawCupboard(color) {

    const c = safeColor(color, "#C99B72");

    return svgWrapper(`
        ${shadowEllipse(60,116,48,5)}

        <rect x="8" y="16" width="104" height="96"
            rx="4" fill="${c}" stroke="#896B53" stroke-width="2"/>

        <rect x="13" y="45" width="44" height="61"
            rx="3" fill="white" opacity=".18"/>

        <rect x="63" y="45" width="44" height="61"
            rx="3" fill="white" opacity=".18"/>

        <path d="M10 40 H110 M60 43 V110"
            stroke="#896B53" stroke-width="2"/>

        <g fill="#6E5849">
            <rect x="22" y="28" width="26" height="4" rx="2"/>
            <rect x="72" y="28" width="26" height="4" rx="2"/>
            <rect x="48" y="65" width="4" height="16" rx="2"/>
            <rect x="68" y="65" width="4" height="16" rx="2"/>
        </g>

        <rect x="3" y="10" width="114" height="12"
            rx="4" fill="#6E5849"/>

    `,120,125);
}

// ==================================================
// BATH
// ==================================================

function drawBath(color) {

    const c = safeColor(color, "#E4F0F6");

    return svgWrapper(`
        ${shadowEllipse(80,90,65,6)}

        <path d="M12 38 H148 L136 77
            Q132 85 120 85 H40 Q28 85 23 72Z"
            fill="${c}" stroke="#8FA7B5" stroke-width="2"/>

        <ellipse cx="80" cy="38" rx="69" ry="23"
            fill="#F7FCFF" stroke="#A6BAC4" stroke-width="2"/>

        <ellipse cx="80" cy="40" rx="55" ry="15"
            fill="#88CFEA"/>

        <path d="M130 24 V12 Q130 4 120 4 H113 V13"
            fill="none" stroke="#8799A7" stroke-width="6"
            stroke-linecap="round"/>

        <rect x="32" y="83" width="9" height="10"
            rx="3" fill="#83919B"/>

        <rect x="119" y="83" width="9" height="10"
            rx="3" fill="#83919B"/>

    `,160,100);
}

// ==================================================
// SHOWER
// ==================================================

function drawShower() {

    return svgWrapper(`
        ${shadowEllipse(55,145,45,5)}

        <rect x="15" y="12" width="80" height="125"
            rx="5" fill="#C5E7F5" opacity=".65"
            stroke="#8DA7B5" stroke-width="3"/>

        <rect x="10" y="135" width="90" height="12"
            rx="4" fill="#E8EDF0"/>

        <path d="M40 95 V35 Q40 23 53 23 H65"
            fill="none" stroke="#778C99" stroke-width="5"/>

        <ellipse cx="65" cy="26" rx="14" ry="5"
            fill="#778C99"/>

        <g stroke="#5CB8DD" stroke-width="2"
            stroke-linecap="round">

            <path d="M56 35 L52 45 M65 35 V48 M74 35 L78 45"/>
            <path d="M51 53 L47 63 M65 56 V68 M79 53 L83 63"/>

        </g>

        <path d="M55 12 V135" stroke="#8DA7B5" stroke-width="3"/>

        <rect x="62" y="74" width="5" height="23"
            rx="2" fill="#778C99"/>

    `,110,155);
}

// ==================================================
// TOILET
// ==================================================

function drawToilet() {

    return svgWrapper(`
        ${shadowEllipse(55,110,38,5)}

        <rect x="15" y="8" width="38" height="55"
            rx="5" fill="#F0F4F7"
            stroke="#A6B6C2" stroke-width="2"/>

        <rect x="13" y="5" width="42" height="9"
            rx="3" fill="#DCE5EB"/>

        <rect x="38" y="8" width="10" height="4"
            rx="2" fill="#9BAAB5"/>

        <path d="M32 58 H96 Q94 80 75 87
            L79 108 H39 L46 82 Q30 74 32 58Z"
            fill="#F5F8FA" stroke="#A6B6C2" stroke-width="2"/>

        <ellipse cx="64" cy="57" rx="33" ry="16"
            fill="#E4EDF2" stroke="#A6B6C2" stroke-width="2"/>

        <ellipse cx="64" cy="57" rx="24" ry="10"
            fill="#9AD4EB"/>

    `,110,120);
}

// ==================================================
// MIRROR
// ==================================================

function drawMirror(color) {

    const c = safeColor(color, "#C9A06A");

    return svgWrapper(`
        <rect x="8" y="4" width="74" height="108"
            rx="25" fill="${c}" stroke="#88725D" stroke-width="2"/>

        <rect x="15" y="11" width="60" height="94"
            rx="20" fill="#C7E4EF"/>

        <path d="M18 75 L70 23 V42 L18 94Z"
            fill="white" opacity=".65"/>

        <path d="M20 50 L52 18 H65 L20 63Z"
            fill="white" opacity=".35"/>

    `,90,120);
}

// ==================================================
// ARMCHAIR
// ==================================================

function drawArmchair(color) {

    const c = safeColor(color, "#B49AD9");

    return svgWrapper(`
        ${shadowEllipse(55,104,43,5)}

        <rect x="25" y="12" width="60" height="65"
            rx="18" fill="${c}"/>

        <rect x="16" y="45" width="78" height="43"
            rx="12" fill="${c}" stroke="#00000025" stroke-width="2"/>

        <rect x="8" y="43" width="20" height="45"
            rx="9" fill="${c}" stroke="#00000025" stroke-width="2"/>

        <rect x="82" y="43" width="20" height="45"
            rx="9" fill="${c}" stroke="#00000025" stroke-width="2"/>

        <rect x="25" y="56" width="60" height="25"
            rx="8" fill="white" opacity=".18"/>

        <rect x="19" y="87" width="9" height="15"
            rx="2" fill="#70513A"/>

        <rect x="82" y="87" width="9" height="15"
            rx="2" fill="#70513A"/>

    `,110,115);
}

// ==================================================
// STORAGE BOX
// ==================================================

function drawStorageBox(color) {

    const c = safeColor(color, "#D0A575");

    return svgWrapper(`
        ${shadowEllipse(60,88,49,5)}

        <rect x="12" y="29" width="96" height="55"
            rx="5" fill="${c}" stroke="#00000025" stroke-width="2"/>

        <rect x="7" y="15" width="106" height="22"
            rx="5" fill="${c}" stroke="#00000035" stroke-width="2"/>

        <rect x="45" y="45" width="30" height="9"
            rx="4" fill="#786652"/>

    `,120,95);
}

// ==================================================
// BEDSIDE TABLE
// ==================================================

function drawBedside(color) {

    const c = safeColor(color, "#C79769");

    return svgWrapper(`
        ${shadowEllipse(45,99,31,5)}

        <rect x="10" y="12" width="70" height="76"
            rx="5" fill="${c}" stroke="#8A6348" stroke-width="2"/>

        <rect x="5" y="5" width="80" height="12"
            rx="4" fill="${c}" stroke="#8A6348" stroke-width="2"/>

        <path d="M15 42 H75 M15 65 H75"
            stroke="#8A6348" stroke-width="2"/>

        <g fill="#795A43">
            <rect x="34" y="27" width="22" height="4" rx="2"/>
            <rect x="34" y="52" width="22" height="4" rx="2"/>
            <rect x="34" y="75" width="22" height="4" rx="2"/>
            <rect x="15" y="88" width="7" height="10"/>
            <rect x="68" y="88" width="7" height="10"/>
        </g>

    `,90,105);
}

// ==================================================
// PIANO
// ==================================================

function drawPiano(color) {

    const c = safeColor(color, "#45404A");

    return svgWrapper(`
        ${shadowEllipse(75,117,60,6)}

        <rect x="8" y="7" width="134" height="82"
            rx="7" fill="${c}" stroke="#25232A" stroke-width="2"/>

        <rect x="15" y="15" width="120" height="34"
            rx="3" fill="white" opacity=".12"/>

        <rect x="8" y="56" width="134" height="30"
            fill="#353239"/>

        ${Array.from({length:14}, (_,i) => `
            <rect x="${12+i*9}" y="59" width="8" height="23"
                fill="#FFFFFF"/>
        `).join("")}

        ${Array.from({length:13}, (_,i) =>
            i%7===2 || i%7===6 ? "" : `
                <rect x="${18+i*9}" y="59" width="5"
                    height="14" fill="#222222"/>
            `
        ).join("")}

        <rect x="15" y="86" width="10" height="28" fill="${c}"/>
        <rect x="125" y="86" width="10" height="28" fill="${c}"/>

    `,150,125);
}

// ==================================================
// FIREPLACE
// ==================================================

function drawFireplace() {

    return svgWrapper(`
        ${shadowEllipse(70,115,56,5)}

        <rect x="13" y="15" width="114" height="98"
            rx="4" fill="#BA826C"/>

        <g stroke="#F0D8C8" stroke-width="3">
            <path d="M13 35 H127 M13 55 H127
                M13 75 H127 M13 95 H127"/>
            <path d="M42 15 V35 M90 15 V35
                M65 35 V55 M35 55 V75 M105 55 V75"/>
        </g>

        <path d="M38 110 V69 Q38 42 70 42
            Q102 42 102 69 V110Z" fill="#39302C"/>

        <path d="M48 106 Q36 85 58 72
            Q53 89 70 57 Q75 79 87 85
            Q101 99 90 106Z" fill="#F28C32"/>

        <path d="M61 106 Q53 92 70 79
            Q72 94 82 106Z" fill="#FFE06B"/>

        <rect x="4" y="5" width="132" height="13"
            rx="3" fill="#88634F"/>

    `,140,125);
}

// ==================================================
// AQUARIUM
// ==================================================

function drawAquarium() {

    return svgWrapper(`
        ${shadowEllipse(75,96,60,5)}

        <rect x="6" y="8" width="138" height="82"
            rx="4" fill="#BCE8F7" stroke="#789DAC" stroke-width="3"/>

        <rect x="10" y="20" width="130" height="66"
            fill="#79C8E7"/>

        <path d="M10 75 Q50 69 83 77 T140 73
            V86 H10Z" fill="#E6CF9B"/>

        <g stroke="#3B946B" stroke-width="4" fill="none">
            <path d="M25 80 Q15 61 30 49"/>
            <path d="M25 80 Q42 65 34 56"/>
            <path d="M123 80 Q105 58 125 46"/>
        </g>

        <ellipse cx="55" cy="44" rx="15" ry="10" fill="#F5A33B"/>
        <path d="M43 44 L29 34 V54Z" fill="#F5A33B"/>
        <circle cx="64" cy="42" r="2" fill="#333"/>

        <ellipse cx="103" cy="61" rx="12" ry="8" fill="#B68CE2"/>
        <path d="M113 61 L125 53 V69Z" fill="#B68CE2"/>
        <circle cx="96" cy="59" r="2" fill="#333"/>

        <g fill="none" stroke="white" opacity=".7">
            <circle cx="78" cy="30" r="4"/>
            <circle cx="84" cy="20" r="3"/>
            <circle cx="69" cy="52" r="3"/>
        </g>

        <rect x="3" y="3" width="144" height="9"
            rx="3" fill="#4B6570"/>

        <rect x="3" y="88" width="144" height="8"
            rx="3" fill="#4B6570"/>

    `,150,105);
}

// ==================================================
// DECORATIONS
// ==================================================

function drawVase(color) {

    const c = safeColor(color, "#A18ACB");

    return svgWrapper(`
        ${shadowEllipse(45,116,27,5)}

        <g stroke="#519460" stroke-width="3">
            <path d="M45 75 L22 20"/>
            <path d="M45 75 V10"/>
            <path d="M45 75 L68 25"/>
        </g>

        <g fill="#ED8AA9">
            <circle cx="22" cy="20" r="13"/>
            <circle cx="45" cy="10" r="13"/>
            <circle cx="68" cy="25" r="13"/>
        </g>

        <g fill="#F7D65B">
            <circle cx="22" cy="20" r="5"/>
            <circle cx="45" cy="10" r="5"/>
            <circle cx="68" cy="25" r="5"/>
        </g>

        <path d="M33 53 H57 L55 69
            Q80 100 59 113 H31 Q10 100 35 69Z"
            fill="${c}" stroke="#00000020" stroke-width="2"/>

    `,90,125);
}

function drawClock(color) {

    const c = safeColor(color, "#B68A5C");

    return svgWrapper(`
        <circle cx="60" cy="60" r="54" fill="${c}"/>
        <circle cx="60" cy="60" r="45" fill="#FFF9EC"/>

        ${Array.from({length:12},(_,i) => `
            <path d="M60 19 V25" stroke="#5B5B5B"
                stroke-width="3"
                transform="rotate(${i*30} 60 60)"/>
        `).join("")}

        <path d="M60 60 L60 34 M60 60 L86 60"
            stroke="#3B4146" stroke-width="5"
            stroke-linecap="round"/>

        <circle cx="60" cy="60" r="4" fill="#3B4146"/>

    `,120,120);
}

function drawCurtains(color) {

    const c = safeColor(color, "#C994B8");

    return svgWrapper(`
        <rect x="18" y="12" width="94" height="100"
            rx="3" fill="#B9E0F5" stroke="#FFFFFF" stroke-width="5"/>

        <path d="M65 15 V112 M18 62 H112"
            stroke="white" stroke-width="5"/>

        <rect x="3" y="5" width="124" height="7"
            rx="3" fill="#856B55"/>

        <path d="M8 12 H49 Q34 60 45 119 H8Z"
            fill="${c}"/>

        <path d="M81 12 H122 V119 H85
            Q96 60 81 12Z" fill="${c}"/>

        <path d="M18 15 V115 M29 15 Q20 70 31 115
            M110 15 V115 M100 15 Q109 70 99 115"
            stroke="#00000020" stroke-width="3" fill="none"/>

    `,130,125);
}

function drawCushion(color) {

    const c = safeColor(color, "#D49AC9");

    return svgWrapper(`
        ${shadowEllipse(55,81,45,5)}

        <path d="M10 14 Q55 4 100 14
            Q90 45 100 75 Q55 85 10 75
            Q20 45 10 14Z"
            fill="${c}" stroke="#00000025" stroke-width="3"/>

        <path d="M23 23 Q55 16 87 23"
            fill="none" stroke="white"
            opacity=".35" stroke-width="4"/>

    `,110,90);
}

// ==================================================
// GARDEN GRAPHICS
// ==================================================

function drawBench(color) {

    const c = safeColor(color, "#B78A56");

    return svgWrapper(`
        ${shadowEllipse(75,95,60,5)}

        <g fill="#65574C">
            <rect x="20" y="60" width="8" height="35"/>
            <rect x="122" y="60" width="8" height="35"/>
        </g>

        ${[15,30,45].map(y => `
            <rect x="12" y="${y}" width="126" height="11"
                rx="3" fill="${c}" stroke="#00000020"/>
        `).join("")}

        <path d="M12 58 H138 L146 73 H4Z"
            fill="${c}" stroke="#00000025" stroke-width="2"/>

    `,150,105);
}

function drawFence(color) {

    const c = safeColor(color, "#D1B18A");

    return svgWrapper(`
        <rect x="4" y="30" width="152" height="10" fill="${c}"/>
        <rect x="4" y="62" width="152" height="10" fill="${c}"/>

        ${[10,40,70,100,130].map(x => `
            <path d="M${x} 90 V15
                L${x+10} 3 L${x+20} 15 V90Z"
                fill="${c}" stroke="#00000025" stroke-width="2"/>
        `).join("")}

    `,160,100);
}

function drawPond() {

    return svgWrapper(`
        <ellipse cx="80" cy="47" rx="76" ry="40" fill="#8A9B70"/>
        <ellipse cx="80" cy="47" rx="65" ry="32" fill="#76C6E1"/>
        <ellipse cx="65" cy="38" rx="30" ry="9"
            fill="#FFFFFF" opacity=".2"/>

        ${[0,1,2,3,4,5,6,7].map(i => `
            <ellipse
                cx="${80+Math.cos(i*Math.PI/4)*68}"
                cy="${47+Math.sin(i*Math.PI/4)*33}"
                rx="10" ry="6" fill="#B6B2A6"/>
        `).join("")}

        <path d="M48 45 A13 8 0 1 1 60 52 L48 45Z"
            fill="#579A58"/>

        <circle cx="51" cy="41" r="5" fill="#F0A5C4"/>

    `,160,95);
}

function drawPool() {

    return svgWrapper(`
        <rect x="4" y="6" width="152" height="90"
            rx="24" fill="#E4D7B5"/>

        <rect x="14" y="16" width="132" height="70"
            rx="18" fill="#50B9E5"/>

        <rect x="19" y="21" width="122" height="60"
            rx="13" fill="#85D8EE"/>

        <g stroke="white" stroke-width="2"
            opacity=".55" fill="none">
            <path d="M30 40 Q48 30 66 40 T102 40 T132 40"/>
            <path d="M30 61 Q48 51 66 61 T102 61 T132 61"/>
        </g>

        <g stroke="#798C98" stroke-width="4" fill="none">
            <path d="M40 32 V14 Q40 3 48 3"/>
            <path d="M58 32 V14 Q58 3 66 3"/>
            <path d="M40 23 H58 M40 32 H58"/>
        </g>

    `,160,105);
}

function drawAnimalHouse(color, bird = false) {

    const c = safeColor(color, "#C38B61");

    return svgWrapper(`
        ${shadowEllipse(60,105,47,5)}

        <rect x="17" y="42" width="86" height="62"
            rx="4" fill="${c}" stroke="#87644E" stroke-width="2"/>

        <path d="M5 46 L60 5 L115 46Z"
            fill="#9D554C" stroke="#75443E" stroke-width="2"/>

        ${bird ? `
            <circle cx="60" cy="65" r="16" fill="#5E4434"/>
            <rect x="42" y="88" width="36" height="6"
                rx="3" fill="#87644E"/>
        ` : `
            <path d="M39 104 V76 Q39 55 60 55
                Q81 55 81 76 V104Z" fill="#644735"/>
        `}

    `,120,115);
}

function drawSwing(color) {

    const c = safeColor(color, "#C39567");

    return svgWrapper(`
        ${shadowEllipse(75,123,62,5)}

        <g stroke="${c}" stroke-width="9"
            stroke-linecap="round" fill="none">

            <path d="M30 12 L8 120 M30 12 L52 120"/>
            <path d="M120 12 L98 120 M120 12 L142 120"/>
            <path d="M30 12 H120"/>

        </g>

        <g stroke="#6B737C" stroke-width="3">
            <path d="M60 13 V88 M90 13 V88"/>
        </g>

        <rect x="51" y="87" width="48" height="10"
            rx="3" fill="#DCA759"/>

    `,150,135);
}

function drawSlide(color) {

    const c = safeColor(color, "#EFA85A");

    return svgWrapper(`
        ${shadowEllipse(75,122,60,5)}

        <g stroke="#6C8F9D" stroke-width="6"
            stroke-linecap="round">

            <path d="M22 18 L8 119 M43 18 L29 119"/>
            <path d="M19 40 H40 M16 60 H37
                M13 80 H34 M10 100 H31"/>

        </g>

        <path d="M27 20 H55
            Q60 68 92 99 Q108 115 143 115
            V126 Q95 126 78 110
            Q42 75 27 20Z"
            fill="${c}" stroke="#00000025" stroke-width="2"/>

        <path d="M28 20 V5 M55 20 V5"
            stroke="#6C8F9D" stroke-width="6"
            stroke-linecap="round"/>

    `,150,135);
}

function drawFlowerbed(color) {

    const c = safeColor(color, "#ED8CA9");

    return svgWrapper(`
        <ellipse cx="75" cy="82" rx="70" ry="23" fill="#8C694A"/>
        <ellipse cx="75" cy="77" rx="60" ry="16" fill="#705238"/>

        ${[20,45,75,105,130].map((x,i) => {

            const y = 30 + (i%2)*18;

            return `
                <path d="M${x} 78 V${y}"
                    stroke="#4E9958" stroke-width="4"/>

                <ellipse cx="${x-6}" cy="${y+20}"
                    rx="9" ry="4" fill="#70B76D"
                    transform="rotate(35 ${x-6} ${y+20})"/>

                <circle cx="${x}" cy="${y}" r="12"
                    fill="${i%2 ? "#F4CE63" : c}"/>

                <circle cx="${x}" cy="${y}" r="4"
                    fill="#FFE59A"/>
            `;

        }).join("")}

    `,150,110);
}

// ==================================================
// UPDATED TYPE DETECTION
// ==================================================

detectGraphicType = function(item = {}) {

    const id = item.itemId || item.id;

    if (newGraphicTypes[id]) {
        return newGraphicTypes[id];
    }

    return originalDetectGraphicType(item);
};

// ==================================================
// UPDATED GRAPHIC DIMENSIONS
// ==================================================

getGraphicSize = function(type) {

    const sizes = {
        armchair:       { w: 105, h: 110 },
        television:     { w: 130, h: 100 },
        laptop:         { w: 85,  h: 65 },
        fridge:         { w: 100, h: 155 },
        cooker:         { w: 110, h: 125 },
        cupboard:       { w: 115, h: 120 },
        microwave:      { w: 90,  h: 60 },
        bath:           { w: 160, h: 100 },
        shower:         { w: 100, h: 155 },
        toilet:         { w: 95,  h: 110 },
        mirror:         { w: 80,  h: 100 },
        storagebox:     { w: 90,  h: 75 },
        bedside:        { w: 75,  h: 85 },
        piano:          { w: 150, h: 125 },
        fireplace:      { w: 130, h: 120 },
        aquarium:       { w: 130, h: 90 },
        washingmachine: { w: 110, h: 125 },
        vase:           { w: 55,  h: 85 },
        clock:          { w: 65,  h: 65 },
        curtains:       { w: 125, h: 120 },
        cushion:        { w: 55,  h: 45 },
        bench:          { w: 150, h: 105 },
        fence:          { w: 160, h: 100 },
        pond:           { w: 160, h: 95 },
        pool:           { w: 190, h: 125 },
        doghouse:       { w: 120, h: 115 },
        rabbithouse:    { w: 95,  h: 90 },
        birdhouse:      { w: 65,  h: 75 },
        swing:          { w: 150, h: 135 },
        slide:          { w: 150, h: 135 },
        flowerbed:      { w: 140, h: 90 }
    };

    return sizes[type] || originalGetGraphicSize(type);
};

// ==================================================
// UPDATED GRAPHIC RENDERER
// ==================================================

renderFurnitureGraphic = function(item = {}, options = {}) {

    const type = options.type || detectGraphicType(item);

    const color =
        options.color || item.colour || item.color;

    switch(type) {

        case "fridge": return drawFridge(color);
        case "cooker": return drawCooker(color);
        case "washingmachine": return drawWashingMachine();
        case "microwave": return drawMicrowave();
        case "television": return drawTelevision();
        case "laptop": return drawLaptop(color);
        case "cupboard": return drawCupboard(color);
        case "bath": return drawBath(color);
        case "shower": return drawShower();
        case "toilet": return drawToilet();
        case "mirror": return drawMirror(color);
        case "armchair": return drawArmchair(color);
        case "storagebox": return drawStorageBox(color);
        case "bedside": return drawBedside(color);
        case "piano": return drawPiano(color);
        case "fireplace": return drawFireplace();
        case "aquarium": return drawAquarium();
        case "vase": return drawVase(color);
        case "clock": return drawClock(color);
        case "curtains": return drawCurtains(color);
        case "cushion": return drawCushion(color);
        case "bench": return drawBench(color);
        case "fence": return drawFence(color);
        case "pond": return drawPond();
        case "pool": return drawPool();
        case "doghouse": return drawAnimalHouse(color);
        case "rabbithouse": return drawAnimalHouse(color);
        case "birdhouse": return drawAnimalHouse(color,true);
        case "swing": return drawSwing(color);
        case "slide": return drawSlide(color);
        case "flowerbed": return drawFlowerbed(color);

        default:
            return originalRenderFurnitureGraphic(
                item, options
            );
    }
};