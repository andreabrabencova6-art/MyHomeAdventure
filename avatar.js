
// ==================================================
// MY HOME ADVENTURE – AVATAR ENGINE
// Real clothes and accessories
// ==================================================

const safeColour = (value, fallback) =>
    /^#[0-9a-f]{6}$/i.test(value || "")
        ? value
        : fallback;

function shade(colour, amount) {

    const hex = safeColour(colour, "#888888");

    const values = [1, 3, 5].map(index => {

        const value = parseInt(
            hex.substring(index, index + 2), 16
        );

        return Math.max(
            0, Math.min(255, value + amount)
        ).toString(16).padStart(2, "0");

    });

    return "#" + values.join("");
}


// ==================================================
// MAIN AVATAR FUNCTION
// ==================================================

export function renderAvatar(character = {}, inventory = []) {

    const c = character;

    const skin = safeColour(c.skin, "#F5CCA6");
    const hair = safeColour(c.hairColour, "#70482F");
    const eyes = safeColour(c.eyeColour, "#58995B");

    const outfit = c.outfit || {};

    function equipped(slot) {

        return inventory.find(
            entry => entry.uid === outfit[slot]
        ) || null;
    }

    const top = equipped("top");
    const bottom = equipped("bottom");
    const dress = equipped("outfit");
    const shoes = equipped("shoes");
    const hat = equipped("hat");
    const glasses = equipped("glasses");
    const neck = equipped("neck");
    const bag = equipped("bag");
    const watch = equipped("wrist");
    const headphones = equipped("headphones");

    const shirtColour = safeColour(
        top?.colour || c.shirt, "#AB78DC"
    );

    const trousersColour = safeColour(
        bottom?.colour || c.trousers, "#42A5F5"
    );

    const shoeColour = safeColour(
        shoes?.colour, "#353540"
    );

    let backHair = "";
    let frontHair = "";
    let clothing = "";
    let legClothing = "";
    let footwear = "";
    let headwear = "";
    let eyewear = "";
    let neckwear = "";
    let bagFront = "";
    let bagBack = "";
    let wristwear = "";
    let headset = "";
    let freckles = "";


// ==================================================
// HAIRSTYLES
// ==================================================

    switch (c.hairStyle) {

        case "long":

            backHair = `
                <rect x="36" y="30" width="108"
                    height="139" rx="38" fill="${hair}"/>
            `;

            break;

        case "wavy":

            backHair = `
                <path d="M42 25
                    Q18 66 40 95
                    Q18 120 40 145
                    Q20 160 45 178
                    H135
                    Q160 160 140 145
                    Q162 120 140 95
                    Q160 55 138 25Z"
                    fill="${hair}"/>
            `;

            break;

        case "ponytail":

            backHair = `
                <path d="M133 42
                    Q171 48 164 93
                    Q151 120 160 145
                    Q125 132 137 95Z"
                    fill="${hair}"/>
                <rect x="131" y="48" width="14"
                    height="9" rx="4" fill="#D99CB8"/>
            `;

            break;

        case "bun":

            backHair = `
                <circle cx="92" cy="14" r="20"
                    fill="${hair}"/>
                <path d="M79 12 Q94 0 106 15"
                    fill="none"
                    stroke="${shade(hair, 25)}"
                    stroke-width="3"/>
            `;

            break;

        case "braids":

            backHair = `
                ${[43, 137].map(x => `
                    ${Array.from({ length: 7 }, (_, i) => `
                        <ellipse cx="${x}"
                            cy="${75 + i * 12}"
                            rx="10" ry="13"
                            fill="${shade(hair, i % 2 ? 10 : 0)}"/>
                    `).join("")}
                    <rect x="${x - 9}" y="150"
                        width="18" height="7"
                        rx="3" fill="#DA82AB"/>
                `).join("")}
            `;

            break;
    }

    if (c.hairStyle === "curly") {

        frontHair = `
            ${Array.from({ length: 10 }, (_, i) => `
                <circle cx="${43 + i * 10}"
                    cy="${33 + Math.abs(4.5 - i) * 4}"
                    r="16" fill="${hair}"/>
            `).join("")}
        `;

    } else if (c.hairStyle === "spiky") {

        frontHair = `
            <path d="M40 65 L35 30 L57 35
                L63 7 L82 26 L102 3 L110 27
                L135 14 L143 65 L112 42
                L80 53Z" fill="${hair}"/>
        `;

    } else if (c.hairStyle !== "bald") {

        frontHair = `
            <path d="M40 65
                Q25 10 90 10
                Q153 10 140 65
                Q117 46 107 30
                Q82 57 40 65Z"
                fill="${hair}"/>
            <path d="M48 38 Q80 8 121 29"
                stroke="${shade(hair, 18)}"
                stroke-width="4"
                fill="none"
                stroke-linecap="round"/>
        `;
    }


// ==================================================
// LEGS – JEANS, TROUSERS, SHORTS AND SKIRT
// ==================================================

    switch (bottom?.itemId) {

        // Shorts

        case "a11":

            legClothing = `
                <rect x="57" y="173" width="30"
                    height="39" rx="6"
                    fill="${trousersColour}"/>
                <rect x="93" y="173" width="30"
                    height="39" rx="6"
                    fill="${trousersColour}"/>
                <path d="M58 207 H86 M94 207 H122"
                    stroke="${shade(trousersColour, -25)}"
                    stroke-width="4"/>
            `;

            break;

        // Skirt

        case "a12":

            legClothing = `
                <path d="M55 170 H125
                    L141 216
                    Q90 227 39 216Z"
                    fill="${trousersColour}"/>
                <rect x="55" y="170" width="70"
                    height="9" rx="3"
                    fill="${shade(trousersColour, -25)}"/>
                <path d="M70 181 L62 215
                    M90 181 V220
                    M110 181 L118 215"
                    stroke="${shade(trousersColour, -20)}"
                    stroke-width="3"/>
            `;

            break;

        // Jeans

        case "a09":

            legClothing = `
                <rect x="57" y="173" width="30"
                    height="68" rx="7"
                    fill="${trousersColour}"/>
                <rect x="93" y="173" width="30"
                    height="68" rx="7"
                    fill="${trousersColour}"/>
                <path d="M62 179 V232
                    M118 179 V232"
                    stroke="${shade(trousersColour, 35)}"
                    stroke-width="2"/>
                <path d="M58 179 Q75 195 86 180
                    M94 180 Q108 195 122 179"
                    fill="none"
                    stroke="${shade(trousersColour, -25)}"
                    stroke-width="2"/>
            `;

            break;

        // Trousers and starting outfit

        default:

            legClothing = `
                <rect x="57" y="173" width="30"
                    height="68" rx="8"
                    fill="${trousersColour}"/>
                <rect x="93" y="173" width="30"
                    height="68" rx="8"
                    fill="${trousersColour}"/>
                <path d="M72 184 V230
                    M108 184 V230"
                    stroke="${shade(trousersColour, 15)}"
                    stroke-width="2"/>
            `;
    }


// ==================================================
// FOOTWEAR
// ==================================================

    switch (shoes?.itemId) {

        // Trainers

        case "a13":

            footwear = `
                ${[48, 92].map(x => `
                    <rect x="${x}" y="231"
                        width="40" height="18" rx="7"
                        fill="${shoeColour}"/>
                    <rect x="${x}" y="245"
                        width="40" height="5" rx="2"
                        fill="#FFFFFF"/>
                    <path d="M${x + 14} 236 H${x + 28}
                        M${x + 14} 240 H${x + 28}"
                        stroke="white" stroke-width="2"/>
                `).join("")}
            `;

            break;

        // Boots

        case "a14":

            footwear = `
                ${[54, 96].map(x => `
                    <rect x="${x}" y="214"
                        width="30" height="33" rx="4"
                        fill="${shoeColour}"/>
                    <rect x="${x - 6}" y="235"
                        width="40" height="15" rx="5"
                        fill="${shoeColour}"/>
                    <path d="M${x + 5} 222 H${x + 25}
                        M${x + 5} 228 H${x + 25}"
                        stroke="${shade(shoeColour, 45)}"
                        stroke-width="2"/>
                    <rect x="${x - 6}" y="246"
                        width="40" height="5" rx="2"
                        fill="#333333"/>
                `).join("")}
            `;

            break;

        // Sandals

        case "a15":

            footwear = `
                ${[48, 92].map(x => `
                    <rect x="${x}" y="235"
                        width="40" height="13" rx="7"
                        fill="${skin}"/>
                    <rect x="${x}" y="246"
                        width="40" height="5" rx="2"
                        fill="${shoeColour}"/>
                    <path d="M${x + 9} 237
                        L${x + 20} 245
                        L${x + 30} 237"
                        stroke="${shoeColour}"
                        stroke-width="6"
                        fill="none"/>
                `).join("")}
            `;

            break;

        // Smart shoes

        case "a16":

            footwear = `
                ${[48, 92].map(x => `
                    <path d="M${x} 241
                        Q${x} 231 ${x + 17} 231
                        H${x + 31}
                        L${x + 40} 244
                        V250 H${x}Z"
                        fill="${shoeColour}"/>
                    <path d="M${x + 6} 239
                        Q${x + 15} 234 ${x + 23} 237"
                        stroke="${shade(shoeColour, 45)}"
                        fill="none" stroke-width="3"/>
                `).join("")}
            `;

            break;

        default:

            footwear = `
                <rect x="48" y="232"
                    width="40" height="17"
                    rx="7" fill="${shoeColour}"/>
                <rect x="92" y="232"
                    width="40" height="17"
                    rx="7" fill="${shoeColour}"/>
            `;
    }


// ==================================================
// CLOTHING – BASIC T-SHIRT
// ==================================================

    function tShirt(colour) {

        return `
            <rect x="52" y="116"
                width="76" height="73"
                rx="17" fill="${colour}"/>
            <rect x="34" y="120"
                width="27" height="30"
                rx="9" fill="${colour}"/>
            <rect x="119" y="120"
                width="27" height="30"
                rx="9" fill="${colour}"/>
            <path d="M76 119 Q90 138 104 119"
                fill="none"
                stroke="${shade(colour, -20)}"
                stroke-width="4"/>
        `;
    }


// ==================================================
// TOPS – SHIRT, HOODIE, SWEATER, JACKET AND COAT
// ==================================================

    switch (top?.itemId) {

        // Shirt

        case "a02":

            clothing = `
                ${tShirt(shirtColour)}

                <path d="M76 115 L63 133
                    L87 145 L90 127Z"
                    fill="${shade(shirtColour, 30)}"/>

                <path d="M104 115 L117 133
                    L93 145 L90 127Z"
                    fill="${shade(shirtColour, 30)}"/>

                <path d="M90 135 V186"
                    stroke="${shade(shirtColour, -25)}"
                    stroke-width="2"/>

                ${[142, 154, 166, 178].map(y => `
                    <circle cx="94" cy="${y}"
                        r="2.5" fill="#EEE8DC"/>
                `).join("")}

                <rect x="102" y="145" width="17"
                    height="17" rx="2"
                    fill="${shade(shirtColour, -15)}"/>
            `;

            break;

        // Hoodie

        case "a03":

            clothing = `
                <ellipse cx="90" cy="119"
                    rx="41" ry="25"
                    fill="${shade(shirtColour, -18)}"/>

                <rect x="34" y="120"
                    width="27" height="65" rx="10"
                    fill="${shirtColour}"/>

                <rect x="119" y="120"
                    width="27" height="65" rx="10"
                    fill="${shirtColour}"/>

                <rect x="52" y="116"
                    width="76" height="77" rx="17"
                    fill="${shirtColour}"/>

                <path d="M71 160 H109
                    L119 181 H61Z"
                    fill="${shade(shirtColour, -13)}"/>

                <path d="M80 128 L77 150
                    M100 128 L103 150"
                    stroke="#F0F0F0"
                    stroke-width="2.5"/>

                <rect x="53" y="184"
                    width="74" height="9" rx="3"
                    fill="${shade(shirtColour, -20)}"/>
            `;

            break;

        // Sweater

        case "a04":

            clothing = `
                <rect x="34" y="121"
                    width="27" height="63" rx="9"
                    fill="${shirtColour}"/>

                <rect x="119" y="121"
                    width="27" height="63" rx="9"
                    fill="${shirtColour}"/>

                <rect x="52" y="116"
                    width="76" height="76" rx="14"
                    fill="${shirtColour}"/>

                ${[65, 77, 89, 101, 113].map(x => `
                    <path d="M${x} 137 V180"
                        stroke="${shade(shirtColour, 18)}"
                        stroke-width="3"
                        stroke-dasharray="4 3"/>
                `).join("")}

                <rect x="52" y="183"
                    width="76" height="9" rx="3"
                    fill="${shade(shirtColour, -20)}"/>

                <path d="M75 119 Q90 139 105 119"
                    fill="none"
                    stroke="${shade(shirtColour, -22)}"
                    stroke-width="6"/>
            `;

            break;

        // Jacket

        case "a05":

            clothing = `
                ${tShirt("#F3EFE8")}

                <rect x="33" y="120"
                    width="29" height="65" rx="10"
                    fill="${shirtColour}"/>

                <rect x="118" y="120"
                    width="29" height="65" rx="10"
                    fill="${shirtColour}"/>

                <path d="M53 117 H80
                    L86 190 H48Z"
                    fill="${shirtColour}"/>

                <path d="M100 117 H127
                    L132 190 H94Z"
                    fill="${shirtColour}"/>

                <path d="M80 121 L85 187
                    M100 121 L95 187"
                    stroke="${shade(shirtColour, -30)}"
                    stroke-width="3"/>

                <path d="M56 163 L74 156
                    M106 156 L124 163"
                    stroke="${shade(shirtColour, -35)}"
                    stroke-width="4"/>
            `;

            break;

        // Coat

        case "a06":

            clothing = `
                <rect x="33" y="119"
                    width="28" height="69" rx="10"
                    fill="${shade(shirtColour, -12)}"/>

                <rect x="119" y="119"
                    width="28" height="69" rx="10"
                    fill="${shade(shirtColour, -12)}"/>

                <path d="M56 115 H124
                    L138 215 H42Z"
                    fill="${shirtColour}"
                    stroke="${shade(shirtColour, -20)}"
                    stroke-width="1.5"/>

                <path d="M78 115 L62 135
                    L90 164 L85 115Z"
                    fill="${shade(shirtColour, 30)}"
                    stroke="${shade(shirtColour, -20)}"/>

                <path d="M102 115 L118 135
                    L90 164 L95 115Z"
                    fill="${shade(shirtColour, 30)}"
                    stroke="${shade(shirtColour, -20)}"/>

                <path d="M90 164 V215"
                    stroke="${shade(shirtColour, -35)}"
                    stroke-width="2"/>

                ${[169, 181, 193, 205].map(y => `
                    <circle cx="98" cy="${y}" r="3"
                        fill="#77563F"/>
                `).join("")}

                <path d="M53 180 L73 176
                    M107 176 L127 180"
                    stroke="${shade(shirtColour, -35)}"
                    stroke-width="4"/>
            `;

            break;

        default:

            clothing = tShirt(shirtColour);
    }


// ==================================================
// DRESSES
// ==================================================

    if (dress) {

        const colour = safeColour(
            dress.colour, "#DB7398"
        );

        // A dress replaces the top and trousers.

        legClothing = "";

        clothing = `
            <rect x="35" y="120"
                width="25" height="25" rx="9"
                fill="${colour}"/>

            <rect x="120" y="120"
                width="25" height="25" rx="9"
                fill="${colour}"/>

            <path d="M55 116 H125
                L116 166 L143 218
                Q90 231 37 218
                L64 166Z"
                fill="${colour}"/>

            <path d="M64 166 H116"
                stroke="${shade(colour, -30)}"
                stroke-width="8"/>

            <path d="M72 177 L62 216
                M90 177 V223
                M108 177 L118 216"
                stroke="${shade(colour, 25)}"
                stroke-width="3"/>

            <path d="M76 117 Q90 134 104 117"
                stroke="${shade(colour, -20)}"
                stroke-width="4"
                fill="none"/>
        `;

        // Party dress

        if (dress.itemId === "a08") {

            clothing += `
                <path d="M64 167
                    Q79 150 90 166
                    Q101 150 116 167
                    Q101 184 90 170
                    Q79 184 64 167Z"
                    fill="${shade(colour, 45)}"/>

                ${Array.from({ length: 12 }, (_, i) => `
                    <circle
                        cx="${61 + (i * 17) % 60}"
                        cy="${181 + (i * 11) % 33}"
                        r="2.5" fill="#FFF4D8"/>
                `).join("")}
            `;
        }
    }


// ==================================================
// HATS – CAP, WINTER HAT, COWBOY HAT,
// TOP HAT AND CROWN
// ==================================================

    const hatColour = safeColour(
        hat?.colour, "#5289B9"
    );

    switch (hat?.itemId) {

        // Baseball cap

        case "a17":

            headwear = `
                <path d="M39 47
                    Q39 4 90 4
                    Q140 4 141 47Z"
                    fill="${hatColour}"/>

                <path d="M40 45 H140
                    Q161 49 151 57
                    H72Z"
                    fill="${shade(hatColour, -25)}"/>

                <path d="M90 7 V44"
                    stroke="${shade(hatColour, 20)}"
                    stroke-width="2"/>
            `;

            break;

        // Winter hat

        case "a18":

            headwear = `
                <path d="M38 52
                    Q27 2 90 2
                    Q153 2 142 52Z"
                    fill="${hatColour}"/>

                <rect x="35" y="39"
                    width="110" height="18" rx="7"
                    fill="${shade(hatColour, -25)}"/>

                <circle cx="90" cy="2"
                    r="13"
                    fill="${shade(hatColour, 25)}"/>

                ${[50, 65, 80, 95, 110, 125].map(x => `
                    <path d="M${x} 42 V53"
                        stroke="${shade(hatColour, 10)}"
                        stroke-width="3"/>
                `).join("")}
            `;

            break;

        // Cowboy hat

        case "a19":

            headwear = `
                <ellipse cx="90" cy="42"
                    rx="79" ry="17"
                    fill="${shade(hatColour, -15)}"/>

                <path d="M44 40 L52 3
                    Q72 14 90 8
                    Q109 14 128 3
                    L136 40Z"
                    fill="${hatColour}"/>

                <path d="M46 32 H134"
                    stroke="#70482F"
                    stroke-width="9"/>
            `;

            break;

        // Top hat

        case "a20":

            headwear = `
                <rect x="52" y="-13"
                    width="76" height="57" rx="6"
                    fill="${hatColour}"/>

                <rect x="52" y="28"
                    width="76" height="13"
                    fill="#784554"/>

                <ellipse cx="90" cy="45"
                    rx="65" ry="10"
                    fill="${shade(hatColour, -20)}"/>
            `;

            break;

        // Crown

        case "a21":

            headwear = `
                <path d="M43 40 L33 4
                    L62 21 L90 -4
                    L118 21 L147 4
                    L137 40Z"
                    fill="#F2C34F"
                    stroke="#BC8C23"
                    stroke-width="2"/>

                <rect x="43" y="32"
                    width="94" height="12" rx="3"
                    fill="#DFAC34"/>

                <circle cx="90" cy="24" r="7"
                    fill="#D85A78"/>

                <circle cx="62" cy="29" r="4"
                    fill="#61B9D2"/>

                <circle cx="118" cy="29" r="4"
                    fill="#61B9D2"/>
            `;

            break;
    }


// ==================================================
// GLASSES AND SUNGLASSES
// ==================================================

    const glassesColour = safeColour(
        glasses?.colour, "#42424A"
    );

    if (glasses?.itemId === "a23") {

        eyewear = `
            <g stroke="${glassesColour}"
                stroke-width="4">

                <rect x="53" y="64"
                    width="33" height="26" rx="9"
                    fill="#30333C"/>

                <rect x="94" y="64"
                    width="33" height="26" rx="9"
                    fill="#30333C"/>

                <path d="M86 74 H94"/>

            </g>

            <path d="M58 70 L69 83
                M99 70 L110 83"
                stroke="#FFFFFF"
                stroke-width="3"
                opacity=".25"/>
        `;

    } else if (
        glasses || c.accessory === "glasses"
    ) {

        eyewear = `
            <g fill="#FFFFFF"
                fill-opacity=".08"
                stroke="${glassesColour}"
                stroke-width="3.5">

                <rect x="55" y="64"
                    width="31" height="26" rx="8"/>

                <rect x="94" y="64"
                    width="31" height="26" rx="8"/>

                <path d="M86 74 H94
                    M55 71 L43 66
                    M125 71 L137 66"/>

            </g>
        `;
    }

    if (c.accessory === "freckles") {

        freckles = `
            <g fill="#AC714F">
                <circle cx="60" cy="92" r="2"/>
                <circle cx="66" cy="96" r="2"/>
                <circle cx="72" cy="92" r="2"/>
                <circle cx="108" cy="92" r="2"/>
                <circle cx="114" cy="96" r="2"/>
                <circle cx="120" cy="92" r="2"/>
            </g>
        `;
    }


// ==================================================
// SCARF AND NECKLACE
// ==================================================

    const neckColour = safeColour(
        neck?.colour, "#D66F83"
    );

    if (neck?.itemId === "a24") {

        neckwear = `
            <rect x="70" y="111"
                width="40" height="16" rx="6"
                fill="${neckColour}"/>

            <path d="M92 120 H110
                L114 169 H94Z"
                fill="${neckColour}"/>

            <path d="M96 165 V174
                M102 165 V174
                M108 165 V174"
                stroke="${shade(neckColour, -20)}"
                stroke-width="3"/>
        `;

    } else if (neck?.itemId === "a25") {

        neckwear = `
            <path d="M73 119
                Q90 161 107 119"
                fill="none"
                stroke="${neckColour}"
                stroke-width="3"/>

            <circle cx="90" cy="141"
                r="7" fill="${neckColour}"/>

            <circle cx="88" cy="139"
                r="2.5" fill="#FFF4D8"/>
        `;
    }


// ==================================================
// BACKPACK AND HANDBAG
// ==================================================

    const bagColour = safeColour(
        bag?.colour, "#A57557"
    );

    if (bag?.itemId === "a26") {

        bagBack = `
            <rect x="39" y="116"
                width="102" height="87" rx="20"
                fill="${bagColour}"
                stroke="${shade(bagColour, -20)}"
                stroke-width="2"/>
        `;

        bagFront = `
            <path d="M59 117 Q49 143 64 180
                M121 117 Q131 143 116 180"
                stroke="${bagColour}"
                stroke-width="9"
                fill="none"
                stroke-linecap="round"/>

            <path d="M61 120 Q54 141 65 175
                M119 120 Q126 141 115 175"
                stroke="${shade(bagColour, 22)}"
                stroke-width="3"
                fill="none"/>
        `;

    } else if (bag?.itemId === "a27") {

        bagFront = `
            <path d="M128 169
                Q151 137 163 174"
                fill="none"
                stroke="${shade(bagColour, -25)}"
                stroke-width="6"/>

            <path d="M124 170 H166
                L171 208 H119Z"
                fill="${bagColour}"
                stroke="${shade(bagColour, -20)}"
                stroke-width="2"/>

            <path d="M124 179 H166"
                stroke="${shade(bagColour, 30)}"
                stroke-width="4"/>

            <rect x="139" y="177"
                width="12" height="9" rx="2"
                fill="#E9C45E"/>
        `;
    }


// ==================================================
// WATCHES
// ==================================================

    if (watch) {

        const golden = watch.itemId === "a29";

        const strap = golden
            ? "#D5AA42"
            : safeColour(watch.colour, "#44454A");

        wristwear = `
            <rect x="32" y="174"
                width="29" height="11" rx="4"
                fill="${strap}"/>

            <circle cx="46" cy="179"
                r="9" fill="${strap}"
                stroke="#6D665E"
                stroke-width="1"/>

            <circle cx="46" cy="179"
                r="6.5"
                fill="${golden ? "#FFF4CD" : "#E8F4F7"}"/>

            <path d="M46 174 V179 L50 181"
                stroke="#494949"
                stroke-width="1.5"
                fill="none"/>
        `;
    }


// ==================================================
// HEADPHONES
// ==================================================

    if (headphones) {

        const colour = safeColour(
            headphones.colour, "#52556A"
        );

        headset = `
            <path d="M33 76
                Q16 -5 90 -5
                Q164 -5 147 76"
                fill="none"
                stroke="${colour}"
                stroke-width="8"/>

            <rect x="23" y="65"
                width="22" height="37" rx="8"
                fill="${colour}"/>

            <rect x="135" y="65"
                width="22" height="37" rx="8"
                fill="${colour}"/>

            <rect x="27" y="70"
                width="10" height="27" rx="5"
                fill="${shade(colour, 25)}"/>

            <rect x="143" y="70"
                width="10" height="27" rx="5"
                fill="${shade(colour, 25)}"/>
        `;
    }


// ==================================================
// FACIAL EXPRESSIONS
// ==================================================

    let mouth = `
        <path d="M79 97 Q90 109 102 97"
            fill="none"
            stroke="#934F49"
            stroke-width="3"
            stroke-linecap="round"/>
    `;

    if (c.face === "serious") {

        mouth = `
            <path d="M80 100 H101"
                stroke="#934F49"
                stroke-width="3"
                stroke-linecap="round"/>
        `;

    } else if (c.face === "surprised") {

        mouth = `
            <ellipse cx="90" cy="101"
                rx="6" ry="8" fill="#934F49"/>
        `;

    } else if (c.face === "excited") {

        mouth = `
            <path d="M77 95
                Q90 120 104 95Z"
                fill="#934F49"/>
            <path d="M81 97 H100 L97 101 H84Z"
                fill="white"/>
        `;

    } else if (c.face === "friendly") {

        mouth = `
            <path d="M80 99
                Q90 106 101 97"
                fill="none"
                stroke="#934F49"
                stroke-width="3"
                stroke-linecap="round"/>
        `;
    }


// ==================================================
// FINAL AVATAR – ALL GRAPHIC LAYERS
// ==================================================

    return `

        <svg viewBox="-8 -25 196 295"
            xmlns="http://www.w3.org/2000/svg"
            style="width:100%;height:auto;">

            <!-- Ground shadow -->

            <ellipse cx="90" cy="254"
                rx="57" ry="9"
                fill="#00000020"/>

            <!-- Hair behind body -->

            ${backHair}

            <!-- Backpack behind body -->

            ${bagBack}

            <!-- Bare legs -->

            <rect x="57" y="173"
                width="30" height="68" rx="10"
                fill="${skin}"/>

            <rect x="93" y="173"
                width="30" height="68" rx="10"
                fill="${skin}"/>

            <!-- Trousers or skirt -->

            ${legClothing}

            <!-- Shoes -->

            ${footwear}

            <!-- Arms -->

            <rect x="34" y="124"
                width="25" height="65" rx="12"
                fill="${skin}"/>

            <rect x="121" y="124"
                width="25" height="65" rx="12"
                fill="${skin}"/>

            <!-- Main clothing -->

            ${clothing}

            <!-- Neck -->

            <rect x="78" y="99"
                width="24" height="27" rx="8"
                fill="${skin}"/>

            <!-- Accessories on the body -->

            ${neckwear}

            ${bagFront}

            ${wristwear}

            <!-- Ears -->

            <circle cx="43" cy="80"
                r="11" fill="${skin}"/>

            <circle cx="137" cy="80"
                r="11" fill="${skin}"/>

            <!-- Head -->

            <ellipse cx="90" cy="70"
                rx="47" ry="54"
                fill="${skin}"/>

            <!-- Front hair -->

            ${frontHair}

            <!-- Eyebrows -->

            <path d="M62 60 Q71 55 80 60
                M100 60 Q109 55 118 60"
                stroke="${hair}"
                stroke-width="2.5"
                stroke-linecap="round"
                fill="none"/>

            <!-- Eyes -->

            ${[71, 109].map(x => `
                <ellipse cx="${x}" cy="76"
                    rx="10" ry="12"
                    fill="#FFFFFF"/>

                <ellipse cx="${x}" cy="77"
                    rx="6.5" ry="8.5"
                    fill="${eyes}"/>

                <circle cx="${x}" cy="77"
                    r="3.5" fill="#222222"/>

                <circle cx="${x + 2}" cy="73"
                    r="2.3" fill="#FFFFFF"/>
            `).join("")}

            <!-- Nose -->

            <path d="M90 82 L87 91
                Q91 93 94 90"
                stroke="${shade(skin, -22)}"
                stroke-width="2"
                fill="none"
                stroke-linecap="round"/>

            <!-- Cheeks -->

            <circle cx="59" cy="94"
                r="7" fill="#E38F8F"
                opacity=".35"/>

            <circle cx="121" cy="94"
                r="7" fill="#E38F8F"
                opacity=".35"/>

            <!-- Mouth and freckles -->

            ${mouth}

            ${freckles}

            <!-- Glasses -->

            ${eyewear}

            <!-- Hats -->

            ${headwear}

            <!-- Headphones -->

            ${headset}

        </svg>
    `;
}
