
// ==================================================
// MY HOME ADVENTURE – TEACHER ENGINE
// ==================================================

import { db, auth } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    serverTimestamp,
    writeBatch
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
    questionCategories
} from "./questions.js";

import {
    rooms,
    items,
    achievements,
    teacherAwards,
    getItemById,
    getHouseById,
    getPlayerTitle,
    calculateInventoryStats
} from "./items.js";


// ==================================================
// BASIC SETTINGS
// ==================================================

const TEACHER_UID = "lpcTAUARUogHnhbiv39uaHUw8dM2";

const $ = id => document.getElementById(id);

const show = id => $(id)?.classList.remove("hidden");
const hide = id => $(id)?.classList.add("hidden");

const text = (id, value) => {
    if ($(id)) $(id).textContent = value;
};

const html = (id, value) => {
    if ($(id)) $(id).innerHTML = value;
};

const click = (id, callback) => {
    $(id)?.addEventListener("click", callback);
};

const esc = value => String(value ?? "").replace(
    /[&<>"']/g,
    char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]
);

const safeColour = (value, fallback = "#397D65") =>
    /^#[0-9a-f]{6}$/i.test(value || "")
        ? value
        : fallback;

const number = value =>
    Number.isFinite(Number(value))
        ? Number(value)
        : 0;

let classes = [];
let players = [];
let votes = [];

let currentClassId = "";
let currentClass = null;

let currentView = "village";

let selectedStudentId = null;

let unsubscribeClasses = null;
let unsubscribePlayers = null;
let unsubscribeVotes = null;

let presentationList = [];
let presentationIndex = 0;

let calculatedAwards = [];

let ceremonyAwards = [];
let ceremonyIndex = 0;

let awardSelections = {};
let manualSelections = {};


// ==================================================
// NOTIFICATIONS
// ==================================================

function toast(message, type = "success") {

    const element = document.createElement("div");

    element.className = `toast ${type}`;

    element.textContent = message;

    $("toastContainer").appendChild(element);

    setTimeout(() => element.remove(), 3500);
}

function information(title, message) {

    text("teacherInformationTitle", title);
    text("teacherInformationContent", message);

    $("teacherInformationModal").showModal();
}

function emptyState(message, icon = "🏡") {

    return `
        <div class="empty-state">

            <div class="empty-state-icon">
                ${icon}
            </div>

            ${esc(message)}

        </div>
    `;
}

function errorMessage(error) {

    console.error(error);

    toast(
        error.message || "Nastala chyba.",
        "error"
    );
}


// ==================================================
// AUTHENTICATION
// ==================================================

function stopListeners() {

    unsubscribeClasses?.();
    unsubscribePlayers?.();
    unsubscribeVotes?.();

    unsubscribeClasses = null;
    unsubscribePlayers = null;
    unsubscribeVotes = null;
}

onAuthStateChanged(auth, async user => {

    hide("teacherLoading");

    if (user && user.uid === TEACHER_UID) {

        hide("teacherLoginScreen");

        show("teacherDashboard");
        show("teacherHeader");

        text("teacherAccount", user.email);

        text(
            "teacherConnectionStatus",
            "● Připojeno k Firebase"
        );

        listenToClasses();

    } else {

        stopListeners();

        classes = [];
        players = [];
        votes = [];

        currentClassId = "";
        currentClass = null;

        calculatedAwards = [];
        ceremonyAwards = [];
        presentationList = [];

        document.querySelectorAll("dialog[open]")
            .forEach(dialog => dialog.close());

        [
            "teacherDashboard",
            "teacherHeader",
            "studentPresentation",
            "villagePresentation",
            "awardsCeremony",
            "classDashboard"
        ].forEach(hide);

        show("teacherLoginScreen");

        text(
            "teacherConnectionStatus",
            "Nepřihlášeno"
        );
    }
});

$("teacherLoginForm").onsubmit = async event => {

    event.preventDefault();

    text("teacherLoginError", "");

    $("teacherLoginBtn").disabled = true;

    try {

        const result = await signInWithEmailAndPassword(

            auth,

            $("teacherEmail").value.trim(),

            $("teacherPassword").value
        );

        if (result.user.uid !== TEACHER_UID) {

            await signOut(auth);

            throw new Error(
                "Tento účet nemá oprávnění učitele."
            );
        }

        $("teacherPassword").value = "";

    } catch (error) {

        text(
            "teacherLoginError",
            "Přihlášení se nezdařilo. Zkontroluj údaje a oprávnění."
        );

        console.error(error);

    } finally {

        $("teacherLoginBtn").disabled = false;
    }
};

click("teacherLogoutBtn", async () => {

    stopListeners();

    await signOut(auth);
});


// ==================================================
// CLASS MANAGEMENT
// ==================================================

function classReference() {

    return doc(db, "classes", currentClassId);
}

function listenToClasses() {

    unsubscribeClasses?.();

    unsubscribeClasses = onSnapshot(

        collection(db, "classes"),

        snapshot => {

            classes = snapshot.docs.map(document => ({

                ...document.data(),

                id: document.id
            }));

            classes.sort((a, b) =>
                String(a.name || a.id).localeCompare(
                    String(b.name || b.id),
                    "cs"
                )
            );

            renderClassSelector();

            if (currentClassId) {

                currentClass = classes.find(
                    c => c.id === currentClassId
                );

                if (!currentClass) {

                    selectClass("");

                } else {

                    renderClassStatus();

                    if (currentView === "settings") {
                        renderSettings();
                    }

                    if (currentView === "voting") {
                        renderVoting();
                    }
                }
            }

        },

        errorMessage
    );
}

function renderClassSelector() {

    html(

        "classSelector",

        `<option value="">Vyber třídu</option>`

        + classes.map(c => `

            <option value="${esc(c.id)}">

                ${esc(c.name)} – ${esc(c.id)}

            </option>

        `).join("")
    );

    $("classSelector").value = currentClassId;

    renderAllClasses();
}

function generateClassCode() {

    const alphabet =
        "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    const values = crypto.getRandomValues(
        new Uint32Array(10)
    );

    return Array.from(
        values,
        value => alphabet[value % alphabet.length]
    ).join("");
}

click("createClassBtn", () => {

    $("newClassName").value = "";

    $("newClassCode").value = generateClassCode();

    text("createClassError", "");

    $("createClassModal").showModal();
});

click("generateClassCodeBtn", () => {

    $("newClassCode").value = generateClassCode();
});

$("createClassForm").onsubmit = async event => {

    event.preventDefault();

    const name = $("newClassName").value.trim();

    const code = $("newClassCode")
        .value.trim().toUpperCase();

    if (!name || !/^[A-Z0-9-]{3,20}$/.test(code)) {

        text(
            "createClassError",
            "Zkontroluj název a kód třídy."
        );

        return;
    }

    $("confirmCreateClassBtn").disabled = true;

    try {

        const reference = doc(db, "classes", code);

        const existing = await getDoc(reference);

        if (existing.exists()) {

            throw new Error(
                "Tento kód třídy již existuje."
            );
        }

        await setDoc(reference, {

            name,
            code,

            active: true,

            votingOpen: false,

            voteHouse: false,
            voteCharacter: false,

            createdAt: serverTimestamp()
        });

        if (!classes.some(c => c.id === code)) {

            classes.push({
                id: code,
                name,
                code,
                active: true
            });
        }

        renderClassSelector();

        $("createClassModal").close();

        selectClass(code);

        toast("Třída byla úspěšně vytvořena.");

    } catch (error) {

        text("createClassError", error.message);

    } finally {

        $("confirmCreateClassBtn").disabled = false;
    }
};

$("classSelector").onchange = event => {

    selectClass(event.target.value);
};

function selectClass(classId) {

    unsubscribePlayers?.();
    unsubscribeVotes?.();

    unsubscribePlayers = null;
    unsubscribeVotes = null;

    players = [];
    votes = [];

    calculatedAwards = [];
    awardSelections = {};
    manualSelections = {};

    selectedStudentId = null;

    presentationList = [];
    ceremonyAwards = [];

    currentClassId = classId;

    currentClass = classes.find(
        c => c.id === classId
    ) || null;

    $("classSelector").value = classId;

    if (!currentClass) {

        show("noClassSelected");

        hide("classDashboard");
        hide("currentClassCode");

        text("currentClassStatus", "");

        return;
    }

    hide("noClassSelected");

    show("classDashboard");
    show("currentClassCode");

    renderClassStatus();

    unsubscribePlayers = onSnapshot(

        collection(
            db,
            "classes",
            classId,
            "players"
        ),

        snapshot => {

            if (currentClassId !== classId) return;

            players = snapshot.docs.map(document => ({

                ...document.data(),

                id: document.id
            }));

            players.sort((a, b) =>
                String(a.name || "").localeCompare(
                    String(b.name || ""),
                    "cs"
                )
            );

            renderEverything();
        },

        errorMessage
    );

    unsubscribeVotes = onSnapshot(

        collection(
            db,
            "classes",
            classId,
            "votes"
        ),

        snapshot => {

            if (currentClassId !== classId) return;

            votes = snapshot.docs.map(document => ({

                ...document.data(),

                id: document.id
            }));

            if (currentView === "voting") {
                renderVoting();
            }
        },

        errorMessage
    );

    openTeacherView("village");
}

function renderClassStatus() {

    if (!currentClass) return;

    text("currentClassCode", currentClassId);

    html(

        "currentClassStatus",

        `<span class="status-label ${
            currentClass.active
                ? "status-active"
                : "status-closed"
        }">

            ${currentClass.active
                ? "Hra otevřená"
                : "Hra uzavřená"}

        </span>`
    );
}


// ==================================================
// COPY CLASS CODE AND LINK
// ==================================================

async function copyText(value) {

    try {

        await navigator.clipboard.writeText(value);

        toast("Zkopírováno.");

    } catch {

        prompt("Zkopíruj tento text:", value);
    }
}

click("copyClassCodeBtn", () => {

    if (currentClassId) {
        copyText(currentClassId);
    }
});

click("copyGameLinkBtn", () => {

    const url = new URL(
        "index.html",
        window.location.href
    );

    copyText(url.href);
});


// ==================================================
// PLAYER STATISTICS
// ==================================================

function storyHistory(player) {

    return Array.isArray(player.questionHistory)

        ? player.questionHistory.filter(
            q => !q.freePlay
        )

        : [];
}

function accuracy(history) {

    if (!history.length) return 0;

    return Math.round(

        history.filter(q => q.correct === true).length

        / history.length * 100
    );
}

function getStats(player) {

    const history = storyHistory(player);

    const fullHistory = Array.isArray(
        player.questionHistory
    ) ? player.questionHistory : [];

    const inventory = Array.isArray(
        player.inventory
    ) ? player.inventory : [];

    const first = history.slice(0, 10);
    const last = history.slice(-10);

    return {

        ...calculateInventoryStats(inventory),

        accuracy: accuracy(history),

        havegotAccuracy: accuracy(
            history.filter(q => q.category === "havegot")
        ),

        demonstrativesAccuracy: accuracy(
            history.filter(
                q => q.category === "demonstratives"
            )
        ),

        improvement: history.length >= 20
            ? accuracy(last) - accuracy(first)
            : 0,

        coins: number(player.coins),

        earnedCoins: number(player.earnedCoins),

        spentCoins: number(player.spentCoins),

        correct: fullHistory.filter(
            q => q.correct === true
        ).length,

        incorrect: fullHistory.filter(
            q => q.correct !== true
        ).length,

        bestStreak: number(player.bestStreak),

        keys: number(player.keys),

        completedMissions:
            player.completedMissions?.length || 0,

        completionTime:

            player.treasure
            && player.finishedAt
            && player.startedAt

                ? Math.max(
                    0,
                    player.finishedAt - player.startedAt
                )

                : null
    };
}

function statCard(label, value) {

    return `

        <div class="teacher-stat-card">

            <span>${esc(label)}</span>

            <strong>${esc(value)}</strong>

        </div>
    `;
}

function renderClassStatistics() {

    const stats = players.map(getStats);

    const completed = players.filter(
        player => player.treasure
    );

    const submitted = players.filter(
        player => player.submitted
    );

    const attempted = players.filter(
        player => storyHistory(player).length
    );

    const average = attempted.length

        ? Math.round(

            attempted.reduce(

                (sum, p) => sum + getStats(p).accuracy,

                0

            ) / attempted.length
        )

        : 0;

    text("totalPlayers", players.length);

    text("completedPlayers", completed.length);

    text("submittedPlayers", submitted.length);

    text("averageAccuracy", average + " %");

    text(
        "totalPets",
        stats.reduce((sum, s) => sum + s.pets, 0)
    );

    text(
        "totalCoins",
        stats.reduce((sum, s) => sum + s.earnedCoins, 0)
    );
}


// ==================================================
// CHARACTER GRAPHICS
// ==================================================

function avatarSVG(character = {}, inventory = []) {

    const skin = safeColour(
        character.skin,
        "#F5CCA6"
    );

    const hair = safeColour(
        character.hairColour,
        "#70482F"
    );

    const eyes = safeColour(
        character.eyeColour,
        "#58995B"
    );

    const shirt = safeColour(
        character.shirt,
        "#AB78DC"
    );

    const trousers = safeColour(
        character.trousers,
        "#42A5F5"
    );

    let backHair = "";
    let frontHair = "";
    let accessories = "";

    switch (character.hairStyle) {

        case "long":
        case "wavy":

            backHair = `
                <rect x="38" y="28" width="104"
                    height="135" rx="40" fill="${hair}"/>
            `;

            break;

        case "ponytail":

            backHair = `
                <ellipse cx="145" cy="90" rx="23"
                    ry="45" fill="${hair}"/>
            `;

            break;

        case "bun":

            backHair = `
                <circle cx="92" cy="16"
                    r="20" fill="${hair}"/>
            `;

            break;

        case "braids":

            backHair = `
                <rect x="35" y="60" width="19"
                    height="100" rx="9" fill="${hair}"/>
                <rect x="126" y="60" width="19"
                    height="100" rx="9" fill="${hair}"/>
            `;

            break;
    }

    if (character.hairStyle === "curly") {

        frontHair = Array.from(
            { length: 10 },
            (_, i) => `

                <circle cx="${43 + i * 10}"
                    cy="${35 + Math.abs(4.5 - i) * 3}"
                    r="15" fill="${hair}"/>

            `
        ).join("");

    } else if (character.hairStyle === "spiky") {

        frontHair = `

            <path d="M40 65 L35 30 L57 35
                L63 7 L82 26 L102 3 L110 27
                L135 14 L143 65 L112 42
                L80 53 Z" fill="${hair}"/>
        `;

    } else if (character.hairStyle !== "bald") {

        frontHair = `

            <path d="M40 65 Q25 10 90 10
                Q153 10 140 65
                Q117 46 107 30
                Q82 57 40 65Z"
                fill="${hair}"/>
        `;
    }

    if (character.accessory === "glasses") {

        accessories = `

            <g fill="none" stroke="#42424A"
                stroke-width="3">

                <rect x="56" y="65" width="29"
                    height="23" rx="7"/>

                <rect x="95" y="65" width="29"
                    height="23" rx="7"/>

                <path d="M85 74 H95"/>

            </g>
        `;

    } else if (character.accessory === "freckles") {

        accessories = `

            <g fill="#A66C48">

                <circle cx="61" cy="91" r="2"/>
                <circle cx="66" cy="95" r="2"/>
                <circle cx="71" cy="91" r="2"/>

                <circle cx="109" cy="91" r="2"/>
                <circle cx="114" cy="95" r="2"/>
                <circle cx="119" cy="91" r="2"/>

            </g>
        `;
    }

    let mouth = `

        <path d="M79 97 Q90 109 102 97"
            fill="none" stroke="#934F49"
            stroke-width="3" stroke-linecap="round"/>
    `;

    if (character.face === "serious") {

        mouth = `
            <path d="M80 100 H101"
                stroke="#934F49" stroke-width="3"/>
        `;

    } else if (character.face === "surprised") {

        mouth = `
            <ellipse cx="90" cy="101"
                rx="6" ry="8" fill="#934F49"/>
        `;

    } else if (character.face === "excited") {

        mouth = `
            <path d="M77 95 Q90 120 104 95Z"
                fill="#934F49"/>
        `;
    }

    const outfitIcons = Object.values(
        character.outfit || {}
    ).map(id =>

        inventory.find(entry => entry.uid === id)

    ).filter(Boolean).map(entry =>

        getItemById(entry.itemId)?.icon || ""

    ).join(" ");

    return `

        <svg viewBox="0 0 180 270"
            xmlns="http://www.w3.org/2000/svg">

            <ellipse cx="90" cy="252"
                rx="55" ry="9" fill="#00000020"/>

            ${backHair}

            <rect x="57" y="174" width="30"
                height="67" rx="10" fill="${trousers}"/>

            <rect x="93" y="174" width="30"
                height="67" rx="10" fill="${trousers}"/>

            <rect x="48" y="232" width="40"
                height="17" rx="7" fill="#353540"/>

            <rect x="92" y="232" width="40"
                height="17" rx="7" fill="#353540"/>

            <rect x="34" y="124" width="25"
                height="62" rx="12" fill="${skin}"/>

            <rect x="121" y="124" width="25"
                height="62" rx="12" fill="${skin}"/>

            <rect x="52" y="116" width="76"
                height="73" rx="17" fill="${shirt}"/>

            <rect x="34" y="120" width="27"
                height="30" rx="9" fill="${shirt}"/>

            <rect x="119" y="120" width="27"
                height="30" rx="9" fill="${shirt}"/>

            <rect x="78" y="99" width="24"
                height="27" rx="8" fill="${skin}"/>

            <circle cx="43" cy="80" r="11"
                fill="${skin}"/>

            <circle cx="137" cy="80" r="11"
                fill="${skin}"/>

            <ellipse cx="90" cy="70" rx="47"
                ry="54" fill="${skin}"/>

            ${frontHair}

            <ellipse cx="71" cy="76" rx="10"
                ry="12" fill="white"/>

            <ellipse cx="109" cy="76" rx="10"
                ry="12" fill="white"/>

            <ellipse cx="72" cy="77" rx="6"
                ry="8" fill="${eyes}"/>

            <ellipse cx="108" cy="77" rx="6"
                ry="8" fill="${eyes}"/>

            <circle cx="72" cy="77" r="3" fill="#222"/>
            <circle cx="108" cy="77" r="3" fill="#222"/>

            <circle cx="74" cy="73" r="2" fill="white"/>
            <circle cx="110" cy="73" r="2" fill="white"/>

            <circle cx="59" cy="94" r="7"
                fill="#E38F8F" opacity=".35"/>

            <circle cx="121" cy="94" r="7"
                fill="#E38F8F" opacity=".35"/>

            ${mouth}
            ${accessories}

            <text x="90" y="169"
                text-anchor="middle" font-size="16">

                ${esc(outfitIcons)}

            </text>

        </svg>
    `;
}


// ==================================================
// HOUSE GRAPHICS
// ==================================================

function houseSVG(house = {}) {

    const wall = safeColour(
        house.wall,
        "#F4D8A5"
    );

    const roof = safeColour(
        house.roof,
        "#A64F38"
    );

    const modern = house.type === "modern";
    const family = house.type === "family";
    const forest = house.type === "forest";

    const top = family ? 65 : 105;

    return `

        <svg viewBox="0 0 360 270"
            xmlns="http://www.w3.org/2000/svg">

            <rect width="360" height="270"
                rx="15" fill="#D9F0FA"/>

            <circle cx="310" cy="40" r="24"
                fill="#FFDC78"/>

            <ellipse cx="70" cy="38" rx="45"
                ry="16" fill="white"/>

            <rect y="195" width="360"
                height="75" fill="#A8D38F"/>

            <path d="M157 220 H204 L240 270 H120Z"
                fill="#E6D3AB"/>

            <rect x="65" y="${top}" width="230"
                height="${220 - top}"
                rx="3" fill="${wall}"
                stroke="#795E4855" stroke-width="3"/>

            ${modern ? `

                <rect x="48" y="${top - 15}"
                    width="264" height="22"
                    rx="4" fill="${roof}"/>

            ` : `

                <path d="M43 ${top + 8}
                    L180 ${top - 76}
                    L317 ${top + 8}Z"
                    fill="${roof}"/>

            `}

            ${forest ? `

                <g stroke="#765338" opacity=".35">

                    <path d="M66 130 H294"/>
                    <path d="M66 150 H294"/>
                    <path d="M66 170 H294"/>
                    <path d="M66 190 H294"/>

                </g>

            ` : ""}

            <rect x="155" y="155" width="50"
                height="65" rx="5" fill="#805C41"/>

            <circle cx="194" cy="190" r="4"
                fill="#FFD276"/>

            ${[88, 225].map(x => `

                <rect x="${x}" y="132" width="47"
                    height="48" rx="3" fill="#A6DDF5"
                    stroke="white" stroke-width="6"/>

                <path d="M${x + 23} 132 V180
                    M${x} 156 H${x + 47}"
                    stroke="white" stroke-width="4"/>

            `).join("")}

            ${family ? `

                <rect x="155" y="80" width="50"
                    height="42" rx="3" fill="#A6DDF5"
                    stroke="white" stroke-width="5"/>

                <path d="M180 80 V122"
                    stroke="white" stroke-width="4"/>

            ` : ""}

            <text x="13" y="210" font-size="55">🌳</text>

            <text x="290" y="218" font-size="50">🌲</text>

            <text x="55" y="246" font-size="23">🌷</text>

            <text x="260" y="246" font-size="23">🌼</text>

        </svg>
    `;
}


// ==================================================
// ROOM GRAPHICS
// ==================================================

function roomScene(player, room) {

    if (
        room.id === "attic"
        && number(player.keys) < 5
    ) {

        return `

            <div class="room-card locked">

                <div class="room-preview"
                    style="display:grid;
                    place-items:center;
                    font-size:55px;">

                    🔒

                </div>

                <h3>${room.name}</h3>

            </div>
        `;
    }

    const design = player.roomDesign?.[room.id] || room;

    const wall = safeColour(design.wall, room.wall);

    const floor = safeColour(design.floor, room.floor);

    const inventory = (player.inventory || []).filter(
        entry => entry.room === room.id
    );

    return `

        <div class="room-card">

            <div class="room-preview"
                style="min-height:180px;
                    background:linear-gradient(
                        ${wall} 0%,
                        ${wall} 63%,
                        ${floor} 63%
                    );">

                <div style="
                    position:absolute;
                    left:15px;
                    top:12px;
                    font-size:35px;
                ">

                    ${room.id === "garden" ? "☀️" : "🪟"}

                </div>

                ${inventory.map(entry => {

                    const item = getItemById(entry.itemId);

                    if (!item) return "";

                    const x = Math.max(
                        8,
                        Math.min(92, number(entry.x))
                    );

                    const y = Math.max(
                        8,
                        Math.min(92, number(entry.y))
                    );

                    return `

                        <div class="placed-item"
                            title="${esc(item.name)}"
                            style="
                                left:${x}%;
                                top:${y}%;
                                font-size:30px;
                            ">

                            <span>

                                ${item.icon}

                                ${entry.colour && item.colourable
                                    ? `

                                        <span style="
                                            display:block;
                                            margin:auto;
                                            width:18px;
                                            height:7px;
                                            border-radius:5px;
                                            border:1px solid #999;
                                            background:${
                                                safeColour(entry.colour)
                                            };
                                        "></span>

                                    ` : ""}

                            </span>

                        </div>
                    `;

                }).join("")}

            </div>

            <h3>${room.icon} ${room.name}</h3>

            <p>${inventory.length} items</p>

        </div>
    `;
}

function renderRooms(player) {

    return rooms.map(
        room => roomScene(player, room)
    ).join("");
}

function renderCategoryItems(player, category) {

    const inventory = (player.inventory || []).filter(

        entry => getItemById(entry.itemId)?.category
            === category
    );

    return inventory.map(entry => {

        const item = getItemById(entry.itemId);

        return `

            <div class="presentation-item">

                <div class="presentation-item-icon">
                    ${item.icon}
                </div>

                <strong>
                    ${esc(entry.name || item.name)}
                </strong>

                ${entry.name
                    ? `<p>${esc(item.name)}</p>`
                    : ""}

                ${item.rarity
                    ? `<span class="rarity rarity-${item.rarity}">
                        ${item.rarity}
                       </span>`
                    : ""}

            </div>
        `;

    }).join("") || "<p>No items yet.</p>";
}

function renderStudentAchievements(player) {

    return achievements.filter(achievement =>

        (player.unlockedAchievements || [])
            .includes(achievement.id)

    ).map(achievement => `

        <span title="${esc(achievement.name)}"
            style="font-size:38px;margin-right:10px;">

            ${achievement.icon}

        </span>

    `).join("") || "Zatím žádné odznaky.";
}


// ==================================================
// TEACHER NAVIGATION
// ==================================================

document.querySelectorAll(
    "[data-teacher-view]"
).forEach(button => {

    button.onclick = () => openTeacherView(
        button.dataset.teacherView
    );
});

function openTeacherView(view) {

    currentView = view;

    document.querySelectorAll(
        ".teacher-view"
    ).forEach(element => {

        element.classList.add("hidden");
    });

    show(view + "TeacherView");

    document.querySelectorAll(
        ".teacher-nav"
    ).forEach(button => {

        button.classList.toggle(

            "active",

            button.dataset.teacherView === view
        );
    });

    renderEverything();
}

function renderEverything() {

    if (!currentClass) return;

    renderClassStatistics();

    const renderers = {

        village: renderVillage,

        players: renderPlayers,

        statistics: renderStatistics,

        presentation: renderPresentationList,

        voting: renderVoting,

        awards: renderAwards,

        settings: renderSettings
    };

    renderers[currentView]?.();
}


// ==================================================
// CLASS VILLAGE
// ==================================================

function villagePlot(player, projected = false) {

    const stats = getStats(player);

    return `

        <button class="village-plot"

            data-player="${esc(player.id)}"

            style="color:inherit;">

            ${houseSVG(player.house)}

            <div class="plot-avatar">

                ${avatarSVG(
                    player.character,
                    player.inventory || []
                )}

            </div>

            <h3>${esc(player.name)}</h3>

            <div class="plot-details">

                <span>🐾 ${stats.pets}</span>

                <span>💎 ${stats.collections}</span>

                <span>🛋️ ${stats.furniture}</span>

            </div>

            ${projected ? "" : `

                <p style="margin:10px 0 0;">

                    🔑 ${stats.keys}/5

                    · 🪙 ${stats.coins}

                </p>

                <span class="status-label ${
                    player.submitted
                        ? "status-active"
                        : "status-progress"
                }">

                    ${player.submitted
                        ? "Odevzdáno"
                        : player.treasure
                            ? "Dokončeno"
                            : "Rozehráno"}

                </span>

            `}

        </button>
    `;
}

function getVillagePlayers() {

    const search = $("villageSearch")
        .value.toLowerCase();

    const filter = $("villageFilter").value;

    return players.filter(player => {

        if (!String(player.name || "")
            .toLowerCase().includes(search)) {

            return false;
        }

        if (filter === "submitted") {
            return player.submitted;
        }

        if (filter === "completed") {
            return player.treasure;
        }

        if (filter === "playing") {
            return !player.treasure;
        }

        return true;
    });
}

function renderVillage() {

    const list = getVillagePlayers();

    html(

        "teacherVillage",

        list.map(player =>
            villagePlot(player)
        ).join("")

        || emptyState(
            "Zatím se nepřipojil žádný žák."
        )
    );

    $("teacherVillage").querySelectorAll(
        "[data-player]"
    ).forEach(button => {

        button.onclick = () => openStudentDetail(
            button.dataset.player
        );
    });
}

$("villageSearch").oninput = renderVillage;

$("villageFilter").onchange = renderVillage;


// ==================================================
// PLAYER TABLE
// ==================================================

function renderPlayers() {

    const search = $("playerSearch")
        .value.toLowerCase();

    const sort = $("playerSort").value;

    let list = players.filter(player =>

        String(player.name || "")
            .toLowerCase()
            .includes(search)
    );

    if (sort === "accuracy") {

        list.sort((a, b) =>
            getStats(b).accuracy - getStats(a).accuracy
        );

    } else if (sort === "coins") {

        list.sort((a, b) =>
            number(b.coins) - number(a.coins)
        );

    } else if (sort === "missions") {

        list.sort((a, b) =>

            getStats(b).completedMissions

            - getStats(a).completedMissions
        );
    }

    html(

        "playersTableBody",

        list.map(player => {

            const s = getStats(player);

            return `

                <tr>

                    <td>${esc(player.name)}</td>

                    <td>${s.completedMissions}/6</td>

                    <td>${s.correct}</td>

                    <td>${s.incorrect}</td>

                    <td>${s.accuracy} %</td>

                    <td>🪙 ${s.coins}</td>

                    <td>${player.submitted ? "Ano" : "Ne"}</td>

                    <td>

                        <button class="btn btn-secondary"
                            data-detail="${esc(player.id)}">

                            Otevřít

                        </button>

                    </td>

                </tr>
            `;

        }).join("")

        || `<tr>
                <td colspan="8">
                    Žádní žáci.
                </td>
            </tr>`
    );

    document.querySelectorAll(
        "[data-detail]"
    ).forEach(button => {

        button.onclick = () => openStudentDetail(
            button.dataset.detail
        );
    });
}

$("playerSearch").oninput = renderPlayers;

$("playerSort").onchange = renderPlayers;


// ==================================================
// GRAMMAR STATISTICS
// ==================================================

function grammarRow(label, history) {

    const result = accuracy(history);

    return `

        <div class="grammar-progress-row">

            <div class="grammar-progress-heading">

                <strong>${esc(label)}</strong>

                <span>

                    ${history.length
                        ? result + " %"
                        : "Bez odpovědí"}

                    (${history.length})

                </span>

            </div>

            <div class="progress-track">

                <div class="progress-fill"
                    style="width:${result}%;">

                </div>

            </div>

        </div>
    `;
}

function renderStatistics() {

    const history = players.flatMap(storyHistory);

    html(

        "grammarStatistics",

        Object.entries(questionCategories).map(

            ([id, label]) => grammarRow(

                label,

                history.filter(q => q.category === id)
            )

        ).join("")
    );

    const taskTypes = {

        choice: "Výběr odpovědi",

        write: "Psaní",

        order: "Skládání vět",

        match: "Přiřazování",

        correct: "Oprava chyb",

        visual: "Obrázkové úlohy"
    };

    html(

        "taskTypeStatistics",

        Object.entries(taskTypes).map(

            ([id, label]) => grammarRow(

                label,

                history.filter(q => q.type === id)
            )

        ).join("")
    );

    const questionMap = new Map();

    history.forEach(question => {

        if (!questionMap.has(question.id)) {

            questionMap.set(question.id, {

                question: question.question,

                expected: question.expected,

                total: 0,

                incorrect: 0
            });
        }

        const entry = questionMap.get(question.id);

        entry.total++;

        if (!question.correct) {
            entry.incorrect++;
        }
    });

    const mistakes = [...questionMap.values()]

        .filter(q => q.incorrect > 0)

        .sort((a, b) =>

            b.incorrect - a.incorrect

        ).slice(0, 10);

    html(

        "commonMistakes",

        mistakes.map(question => `

            <div class="mistake-card">

                <strong>${esc(question.question)}</strong>

                <p>

                    Správně:
                    ${esc(question.expected)}

                </p>

                <p>

                    Chybné odpovědi:
                    ${question.incorrect}/${question.total}

                </p>

            </div>

        `).join("")

        || "<p>Zatím nejsou zaznamenány žádné chyby.</p>"
    );
}


// ==================================================
// STUDENT DETAIL
// ==================================================

function openStudentDetail(playerId) {

    const player = players.find(
        p => p.id === playerId
    );

    if (!player) return;

    selectedStudentId = playerId;

    const stats = getStats(player);

    const title = getPlayerTitle(stats.accuracy);

    text("studentDetailName", player.name);

    text(
        "studentDetailTitle",
        title.icon + " " + title.name
    );

    html(
        "studentDetailAvatar",
        avatarSVG(
            player.character,
            player.inventory || []
        )
    );

    text(
        "studentDetailDescription",
        player.characterDescription || "Bez popisu."
    );

    html("studentDetailStats", [

        statCard("Správně", stats.correct),

        statCard("Chybně", stats.incorrect),

        statCard("Úspěšnost", stats.accuracy + " %"),

        statCard("Mince", stats.coins),

        statCard("Zvířata", stats.pets),

        statCard("Mise", stats.completedMissions + "/6")

    ].join(""));

    html("studentDetailHouse", houseSVG(player.house));

    html("studentDetailRooms", renderRooms(player));

    html(
        "studentDetailPets",
        renderCategoryItems(player, "pets")
    );

    html(
        "studentDetailCollections",
        renderCategoryItems(player, "collections")
    );

    html(
        "studentDetailAchievements",
        renderStudentAchievements(player)
    );

    text(
        "studentDetailSpeaking",
        player.speakingText || "Text zatím nevyplněn."
    );

    const history = storyHistory(player);

    html(

        "studentDetailGrammar",

        Object.entries(questionCategories).map(

            ([id, label]) => grammarRow(

                label,

                history.filter(q => q.category === id)
            )

        ).join("")
    );

    html(

        "studentDetailMistakes",

        (player.questionHistory || [])

            .filter(q => !q.correct)

            .map(q => `

                <div class="mistake-card">

                    <strong>${esc(q.question)}</strong>

                    <p>

                        Odpověď žáka:
                        ${esc(q.answer)}

                    </p>

                    <p>

                        Správná odpověď:
                        ${esc(q.expected)}

                    </p>

                </div>

            `).join("")

        || "<p>Žádné chybné odpovědi.</p>"
    );

    $("studentDetailModal").showModal();
}


// ==================================================
// PRESENTATION MODE
// ==================================================

function getPresentationPlayers() {

    return players.filter(player =>

        !$("presentationSubmittedOnly").checked

        || player.submitted
    );
}

function renderPresentationList() {

    const list = getPresentationPlayers();

    html(

        "presentationPlayerList",

        list.map(player =>

            villagePlot(player, true)

        ).join("")

        || emptyState(
            "Zatím nejsou připravené žádné prezentace."
        )
    );

    $("presentationPlayerList").querySelectorAll(
        "[data-player]"
    ).forEach(button => {

        button.onclick = () => startPresentation(
            button.dataset.player
        );
    });
}

function startPresentation(playerId = null) {

    presentationList = getPresentationPlayers();

    if (playerId && !presentationList.some(
        p => p.id === playerId
    )) {

        const selected = players.find(
            p => p.id === playerId
        );

        if (selected) {
            presentationList = [selected];
        }
    }

    if (!presentationList.length) {

        toast("Nejsou připravené prezentace.", "error");

        return;
    }

    presentationIndex = playerId

        ? Math.max(
            0,
            presentationList.findIndex(
                p => p.id === playerId
            )
        )

        : 0;

    show("studentPresentation");

    renderPresentation();
}

function renderPresentation() {

    const player = presentationList[presentationIndex];

    if (!player) return;

    text(

        "presentationCounter",

        `${presentationIndex + 1} / ${presentationList.length}`
    );

    text(

        "presentationStudentName",

        `${player.name}'s world`
    );

    html(

        "presentationAvatar",

        avatarSVG(
            player.character,
            player.inventory || []
        )
    );

    html("presentationHouse", houseSVG(player.house));

    text(

        "presentationDescription",

        $("presentationShowText").checked

            ? player.characterDescription || ""

            : ""
    );

    html("presentationRooms", renderRooms(player));

    html(
        "presentationPets",
        renderCategoryItems(player, "pets")
    );

    html(
        "presentationCollections",
        renderCategoryItems(player, "collections")
    );

    if ($("presentationShowSpeaking").checked) {

        show("presentationSpeakingSection");

        text(
            "presentationSpeaking",
            player.speakingText || ""
        );

    } else {

        hide("presentationSpeakingSection");
    }

    $("previousPresentationBtn").disabled =
        presentationIndex === 0;

    $("nextPresentationBtn").disabled =
        presentationIndex === presentationList.length - 1;

    $("studentPresentation").scrollTop = 0;
}

click(
    "startPresentationsBtn",
    () => startPresentation()
);

click("previousPresentationBtn", () => {

    if (presentationIndex > 0) {

        presentationIndex--;

        renderPresentation();
    }
});

click("nextPresentationBtn", () => {

    if (
        presentationIndex
        < presentationList.length - 1
    ) {

        presentationIndex++;

        renderPresentation();
    }
});

click("closePresentationBtn", () => {

    hide("studentPresentation");

    if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
    }
});

click("fullscreenPresentationBtn", async () => {

    try {

        if (!document.fullscreenElement) {

            await $("studentPresentation")
                .requestFullscreen();

        } else {

            await document.exitFullscreen();
        }

    } catch {

        toast(
            "Prohlížeč nepovolil celou obrazovku.",
            "error"
        );
    }
});

click("projectStudentBtn", () => {

    $("studentDetailModal").close();

    startPresentation(selectedStudentId);
});

$("presentationSubmittedOnly").onchange =
    renderPresentationList;


// ==================================================
// PROJECT ENTIRE VILLAGE
// ==================================================

click("projectVillageBtn", () => {

    const list = players.filter(
        player => player.submitted
    );

    if (!list.length) {

        toast(
            "Žádný svět zatím nebyl odevzdán.",
            "error"
        );

        return;
    }

    html(

        "projectedVillage",

        list.map(player =>

            villagePlot(player, true)

        ).join("")
    );

    $("projectedVillage").querySelectorAll(
        "[data-player]"
    ).forEach(button => {

        button.onclick = () => {

            hide("villagePresentation");

            startPresentation(button.dataset.player);
        };
    });

    show("villagePresentation");
});

click("closeVillagePresentationBtn", () => {

    hide("villagePresentation");
});


// ==================================================
// CSV EXPORT
// ==================================================

function csvValue(value) {

    let string = String(value ?? "");

    // Prevent spreadsheet formula injection.
    if (/^[\s]*[=+\-@]/.test(string)) {

        string = "'" + string;
    }

    return `"${string.replace(/"/g, '""')}"`;
}

function downloadCSV(filename, rows) {

    const content = "\uFEFF" + rows.map(row =>

        row.map(csvValue).join(";")

    ).join("\r\n");

    const blob = new Blob(
        [content],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    toast("Výsledky byly exportovány.");
}

function exportPlayers(list = players) {

    const rows = [[

        "Žák",
        "Třída",
        "Dokončené mise",
        "Správně",
        "Chybně",
        "Úspěšnost %",
        "Have got %",
        "This / That %",
        "Získané mince",
        "Utracené mince",
        "Zbývající mince",
        "Zvířata",
        "Sbírka",
        "Nábytek",
        "Odznaky",
        "Odevzdáno"

    ]];

    list.forEach(player => {

        const s = getStats(player);

        rows.push([

            player.name,
            currentClassId,
            s.completedMissions,
            s.correct,
            s.incorrect,
            s.accuracy,
            s.havegotAccuracy,
            s.demonstrativesAccuracy,
            s.earnedCoins,
            s.spentCoins,
            s.coins,
            s.pets,
            s.collections,
            s.furniture,
            player.unlockedAchievements?.length || 0,
            player.submitted ? "Ano" : "Ne"

        ]);
    });

    downloadCSV(
        `MyHomeAdventure-${currentClassId}-vysledky.csv`,
        rows
    );
}

function exportAnswers(list = players) {

    const rows = [[

        "Žák",
        "Kategorie",
        "Typ úkolu",
        "Otázka",
        "Odpověď žáka",
        "Správná odpověď",
        "Výsledek",
        "Mise"

    ]];

    list.forEach(player => {

        (player.questionHistory || []).forEach(q => {

            rows.push([

                player.name,

                questionCategories[q.category]
                    || q.category,

                q.type,

                q.question,

                q.answer,

                q.expected,

                q.correct ? "Správně" : "Chybně",

                q.freePlay ? "Free Play" : q.missionId

            ]);
        });
    });

    downloadCSV(
        `MyHomeAdventure-${currentClassId}-odpovedi.csv`,
        rows
    );
}

click("exportPlayersBtn", () => exportPlayers());

click("exportAnswersBtn", () => exportAnswers());

click("exportStudentBtn", () => {

    const player = players.find(
        p => p.id === selectedStudentId
    );

    if (player) {
        exportAnswers([player]);
    }
});


// ==================================================
// VOTING RESULTS
// ==================================================

function voteCounts(category) {

    const counts = {};

    const field = category === "bestHouse"

        ? "houseVote"

        : "characterVote";

    votes.forEach(vote => {

        const candidate = vote[field];

        if (

            candidate
            && candidate !== vote.id

            && players.some(
                p => p.id === candidate && p.submitted
            )

        ) {

            counts[candidate] =
                (counts[candidate] || 0) + 1;
        }
    });

    return counts;
}

function renderVoting() {

    if (!currentClass) return;

    text(

        "votingStateText",

        currentClass.votingOpen

            ? "Hlasování je otevřené."

            : "Hlasování je uzavřené."
    );

    $("voteHouseEnabled").checked =
        currentClass.voteHouse !== false;

    $("voteCharacterEnabled").checked =
        currentClass.voteCharacter !== false;

    // Student voting is enabled in the next setup step.
    $("openVotingBtn").disabled = true;

    text(

        "votingTeacherStatus",

        "Hlasování aktivujeme po doplnění žákovského rozhraní a bezpečnostních pravidel."
    );

    html(

        "votingResults",

        ["bestHouse", "bestCharacter"].map(category => {

            const counts = voteCounts(category);

            const ranking = players.filter(
                p => counts[p.id] > 0
            ).sort((a, b) =>

                counts[b.id] - counts[a.id]
            );

            return `

                <h3>

                    ${category === "bestHouse"

                        ? "🏡 Best Dream House"

                        : "👑 Best Character"}

                </h3>

                ${ranking.map(player => `

                    <p>

                        ${esc(player.name)}

                        – ${counts[player.id]} hlasů

                    </p>

                `).join("")

                || "<p>Zatím žádné hlasy.</p>"}

            `;

        }).join("")
    );
}

click("closeVotingBtn", async () => {

    if (!currentClassId) return;

    try {

        await updateDoc(classReference(), {

            votingOpen: false
        });

        toast("Hlasování bylo uzavřeno.");

    } catch (error) {

        errorMessage(error);
    }
});


// ==================================================
// AWARD DESCRIPTIONS
// ==================================================

const awardDescriptions = {

    grammarChampion:
        "Nejvyšší úspěšnost v hlavním příběhu.",

    haveGotMaster:
        "Nejlepší výsledky v HAVE GOT / HAS GOT.",

    demonstrativeMaster:
        "Nejlepší výsledky v THIS / THAT / THESE / THOSE.",

    unstoppable:
        "Nejdelší série správných odpovědí.",

    improvement:
        "Největší zlepšení mezi prvními a posledními deseti úlohami.",

    millionaire:
        "Nejvíce zbývajících mincí.",

    interiorDesigner:
        "Nejvíce zakoupeného nábytku.",

    animalHero:
        "Nejvíce adoptovaných zvířat.",

    masterCollector:
        "Nejhodnotnější sbírka.",

    natureLover:
        "Nejvíce zahradních předmětů.",

    fashionStar:
        "Nejvíce módních předmětů.",

    treasureHunter:
        "Nejkratší čas od začátku hry do nalezení pokladu.",

    creativeMaster:
        "Nejkreativnější svět podle učitele.",

    bestHouse:
        "Nejhezčí dům podle hlasování třídy.",

    bestCharacter:
        "Nejoriginálnější postava podle hlasování třídy.",

    englishSpeaker:
        "Nejlepší ústní prezentace podle učitele."
};


// ==================================================
// AWARD SETTINGS
// ==================================================

function renderAwards() {

    const automatic = teacherAwards.filter(
        award => award.mode === "automatic"
    );

    const manual = teacherAwards.filter(
        award => award.mode === "teacher"
    );

    const voting = teacherAwards.filter(
        award => award.mode === "voting"
    );

    function awardCard(award, manualMode = false) {

        const enabled =
            awardSelections[award.id] !== false;

        return `

            <div class="award-option">

                <label>

                    <input type="checkbox"

                        data-award-enabled="${award.id}"

                        ${enabled ? "checked" : ""}>

                    <strong>

                        ${award.icon} ${award.name}

                    </strong>

                </label>

                <p class="small-note">

                    ${esc(awardDescriptions[award.id])}

                </p>

                ${manualMode ? `

                    <select data-manual-award="${award.id}">

                        <option value="">
                            Vyber žáka
                        </option>

                        ${players.map(player => `

                            <option value="${esc(player.id)}"

                                ${manualSelections[award.id]
                                    === player.id

                                    ? "selected" : ""}>

                                ${esc(player.name)}

                            </option>

                        `).join("")}

                    </select>

                ` : ""}

            </div>
        `;
    }

    html(

        "automaticAwards",

        automatic.map(award =>

            awardCard(award)

        ).join("")
    );

    html(

        "manualAwards",

        manual.map(award =>

            awardCard(award, true)

        ).join("")
    );

    html(

        "votingAwards",

        voting.map(award =>

            awardCard(award)

        ).join("")
    );

    document.querySelectorAll(
        "[data-award-enabled]"
    ).forEach(input => {

        input.onchange = () => {

            awardSelections[input.dataset.awardEnabled]
                = input.checked;
        };
    });

    document.querySelectorAll(
        "[data-manual-award]"
    ).forEach(select => {

        select.onchange = () => {

            manualSelections[select.dataset.manualAward]
                = select.value;
        };
    });

    renderAwardPreview();
}


// ==================================================
// CALCULATE AWARDS
// ==================================================

function eligibleForAward(player, award) {

    const history = storyHistory(player);

    const value = getStats(player)[award.metric];

    if (award.metric === "accuracy") {

        return history.length > 0;
    }

    if (award.metric === "havegotAccuracy") {

        return history.some(q =>
            q.category === "havegot"
        );
    }

    if (award.metric === "demonstrativesAccuracy") {

        return history.some(q =>
            q.category === "demonstratives"
        );
    }

    if (award.metric === "improvement") {

        return history.length >= 20 && value > 0;
    }

    if (award.metric === "completionTime") {

        return value !== null && value > 0;
    }

    return value !== null && value > 0;
}

function calculateAwards() {

    const completedOnly =
        $("awardCompletedOnly").checked;

    const allowMultiple =
        $("awardMultipleWinners").checked;

    const winnerCount =
        $("awardWinnerCount").value;

    const eligible = players.filter(player =>

        !completedOnly || player.treasure
    );

    const alreadyAwarded = new Set();

    const result = [];

    teacherAwards.forEach(award => {

        if (awardSelections[award.id] === false) {

            return;
        }

        let ranking = [];

        if (award.mode === "automatic") {

            ranking = eligible.filter(player =>

                eligibleForAward(player, award)

            ).map(player => ({

                player,

                value: getStats(player)[award.metric]

            }));

            ranking.sort((a, b) =>

                award.lowestWins

                    ? a.value - b.value

                    : b.value - a.value
            );

        } else if (award.mode === "teacher") {

            const player = players.find(p =>

                p.id === manualSelections[award.id]
            );

            if (player) {

                ranking = [{
                    player,
                    value: null
                }];
            }

        } else if (award.mode === "voting") {

            const counts = voteCounts(award.id);

            ranking = players.filter(player =>

                counts[player.id] > 0

            ).map(player => ({

                player,

                value: counts[player.id]

            }));

            ranking.sort((a, b) => b.value - a.value);
        }

        if (!allowMultiple) {

            ranking = ranking.filter(entry =>

                !alreadyAwarded.has(entry.player.id)
            );
        }

        if (!ranking.length) return;

        let winners;

        if (winnerCount === "ties") {

            winners = ranking.filter(entry =>

                entry.value === ranking[0].value
            );

        } else if (winnerCount === "3") {

            winners = ranking.slice(0, 3);

        } else {

            // Keep joint winners when their best results
            // are exactly equal.

            winners = ranking.filter(entry =>

                entry.value === ranking[0].value
            );
        }

        winners.forEach(entry =>

            alreadyAwarded.add(entry.player.id)
        );

        result.push({

            id: award.id,

            name: award.name,

            icon: award.icon,

            description: awardDescriptions[award.id],

            metric: award.metric || "",

            mode: award.mode,

            winners: winners.map(entry => ({

                id: entry.player.id,

                name: entry.player.name,

                character: entry.player.character || {},

                inventory: (entry.player.inventory || [])
                    .filter(item =>

                        getItemById(item.itemId)?.category
                            === "fashion"
                    ),

                value: entry.value
            }))
        });
    });

    calculatedAwards = result;

    renderAwardPreview();

    toast(
        `${result.length} kategorií je připraveno.`
    );
}

function formatAwardValue(award, value) {

    if (value === null) return "Výběr učitele";

    if (award.mode === "voting") {

        return value + " hlasů";
    }

    if (award.metric.toLowerCase().includes("accuracy")) {

        return value + " %";
    }

    if (award.metric === "improvement") {

        return "+" + value + " procentních bodů";
    }

    if (award.metric === "completionTime") {

        const seconds = Math.round(value / 1000);

        return Math.floor(seconds / 60)
            + " min "
            + seconds % 60
            + " s";
    }

    if (

        award.metric === "coins"

        || award.metric === "collectionValue"

    ) {

        return value + " 🪙";
    }

    return String(value);
}

function renderAwardPreview() {

    html(

        "awardPreview",

        calculatedAwards.map(award => `

            <div class="class-card">

                <div>

                    <h3>${award.icon} ${award.name}</h3>

                    <p class="small-note">

                        ${esc(award.description)}

                    </p>

                </div>

                <div>

                    ${award.winners.map(winner => `

                        <p>

                            <strong>
                                ${esc(winner.name)}
                            </strong>

                            – ${esc(formatAwardValue(
                                award,
                                winner.value
                            ))}

                        </p>

                    `).join("")}

                </div>

            </div>

        `).join("")

        || "<p>Nejprve vypočítej ocenění.</p>"
    );
}

click("calculateAwardsBtn", calculateAwards);


// ==================================================
// SAVE AWARDS
// ==================================================

click("saveAwardsBtn", async () => {

    if (!currentClassId) return;

    if (!calculatedAwards.length) {

        toast("Nejprve vypočítej ocenění.", "error");

        return;
    }

    try {

        await setDoc(

            doc(
                db,
                "classes",
                currentClassId,
                "awards",
                "final"
            ),

            {

                awards: calculatedAwards,

                savedAt: serverTimestamp()
            }
        );

        toast("Ocenění byla uložena.");

    } catch (error) {

        errorMessage(error);
    }
});


// ==================================================
// AWARDS CEREMONY
// ==================================================

async function startCeremony() {

    if (!calculatedAwards.length) {

        try {

            const saved = await getDoc(

                doc(
                    db,
                    "classes",
                    currentClassId,
                    "awards",
                    "final"
                )
            );

            if (saved.exists()) {

                calculatedAwards =
                    saved.data().awards || [];

                renderAwardPreview();
            }

        } catch (error) {

            errorMessage(error);

            return;
        }
    }

    if (!calculatedAwards.length) {

        information(

            "Ocenění",

            "Nejprve vypočítej ocenění. Potom můžeš zahájit slavnostní vyhlášení."
        );

        return;
    }

    ceremonyAwards = [...calculatedAwards];

    ceremonyIndex = 0;

    show("awardsCeremony");

    renderCeremonyAward();
}

function renderCeremonyAward() {

    const award = ceremonyAwards[ceremonyIndex];

    if (!award) return;

    text(

        "ceremonyCounter",

        `Award ${ceremonyIndex + 1} / ${ceremonyAwards.length}`
    );

    text("ceremonyAwardIcon", award.icon);

    text("ceremonyAwardTitle", award.name);

    text(

        "ceremonyAwardDescription",

        award.description
    );

    hide("ceremonyWinnerArea");

    show("ceremonySuspense");

    show("revealAwardBtn");

    hide("nextAwardBtn");

    $("previousAwardBtn").disabled =
        ceremonyIndex === 0;

    html("ceremonyWinnerList", "");

    $("awardsCeremony").scrollTop = 0;
}

function revealAward() {

    const award = ceremonyAwards[ceremonyIndex];

    if (!award) return;

    hide("ceremonySuspense");

    show("ceremonyWinnerArea");

    html(

        "ceremonyWinnerList",

        award.winners.map(winner => `

            <div class="award-winner-card">

                <div class="award-avatar">

                    ${avatarSVG(
                        winner.character,
                        winner.inventory || []
                    )}

                </div>

                <div class="award-winner">

                    ${esc(winner.name)}

                </div>

                <p style="color:#F8D780;">

                    ${esc(formatAwardValue(
                        award,
                        winner.value
                    ))}

                </p>

            </div>

        `).join("")
    );

    hide("revealAwardBtn");

    show("nextAwardBtn");

    text(

        "nextAwardBtn",

        ceremonyIndex === ceremonyAwards.length - 1

            ? "Dokončit vyhlášení"

            : "Další ocenění →"
    );
}

click("startAwardsCeremonyBtn", startCeremony);

click("revealAwardBtn", revealAward);

click("previousAwardBtn", () => {

    if (ceremonyIndex > 0) {

        ceremonyIndex--;

        renderCeremonyAward();
    }
});

click("nextAwardBtn", () => {

    if (ceremonyIndex < ceremonyAwards.length - 1) {

        ceremonyIndex++;

        renderCeremonyAward();

    } else {

        hide("awardsCeremony");

        toast("Slavnostní vyhlášení bylo dokončeno.");
    }
});

click("closeCeremonyBtn", () => {

    hide("awardsCeremony");
});


// ==================================================
// CLASS SETTINGS
// ==================================================

function renderSettings() {

    if (!currentClass) return;

    $("settingsClassName").value =
        currentClass.name || "";

    text("settingsClassCode", currentClassId);

    text(

        "classAccessStatus",

        currentClass.active

            ? "Žáci se mohou připojovat a ukládat postup."

            : "Hra je uzavřena."
    );

    $("activateClassBtn").disabled =
        currentClass.active === true;

    $("deactivateClassBtn").disabled =
        currentClass.active !== true;

    renderAllClasses();
}

function renderAllClasses() {

    html(

        "allClassesList",

        classes.map(c => `

            <div class="class-card">

                <div>

                    <h3>${esc(c.name)}</h3>

                    <span class="class-code">

                        ${esc(c.id)}

                    </span>

                </div>

                <div>

                    <span class="status-label ${
                        c.active

                            ? "status-active"

                            : "status-closed"
                    }">

                        ${c.active ? "Otevřená" : "Uzavřená"}

                    </span>

                    <button class="btn btn-secondary"

                        data-select-class="${esc(c.id)}">

                        Otevřít

                    </button>

                </div>

            </div>

        `).join("")

        || "<p>Zatím žádné třídy.</p>"
    );

    document.querySelectorAll(
        "[data-select-class]"
    ).forEach(button => {

        button.onclick = () => selectClass(
            button.dataset.selectClass
        );
    });
}

click("saveClassSettingsBtn", async () => {

    const name = $("settingsClassName").value.trim();

    if (!currentClassId || !name) return;

    try {

        await updateDoc(classReference(), { name });

        toast("Nastavení bylo uloženo.");

    } catch (error) {

        errorMessage(error);
    }
});

click("activateClassBtn", async () => {

    if (!currentClassId) return;

    try {

        await updateDoc(classReference(), {

            active: true
        });

        toast("Hra byla otevřena.");

    } catch (error) {

        errorMessage(error);
    }
});

click("deactivateClassBtn", async () => {

    if (!currentClassId) return;

    if (!confirm(

        "Opravdu chceš uzavřít hru pro tuto třídu?"

    )) return;

    try {

        await updateDoc(classReference(), {

            active: false,

            votingOpen: false
        });

        toast("Hra byla uzavřena.");

    } catch (error) {

        errorMessage(error);
    }
});


// ==================================================
// DELETE STUDENT
// ==================================================

click("deleteStudentBtn", async () => {

    const player = players.find(

        p => p.id === selectedStudentId
    );

    if (!player) return;

    const classId = currentClassId;

    if (!confirm(

        `Opravdu chceš odstranit uložený svět žáka ${player.name}?`

    )) return;

    try {

        await deleteDoc(

            doc(
                db,
                "classes",
                classId,
                "players",
                player.id
            )
        );

        $("studentDetailModal").close();

        calculatedAwards = [];

        toast("Uložená data žáka byla odstraněna.");

    } catch (error) {

        errorMessage(error);
    }
});


// ==================================================
// DELETE ENTIRE CLASS
// ==================================================

async function deleteSubcollection(classId, name) {

    const snapshot = await getDocs(

        collection(
            db,
            "classes",
            classId,
            name
        )
    );

    const documents = snapshot.docs;

    for (let i = 0; i < documents.length; i += 400) {

        const batch = writeBatch(db);

        documents.slice(i, i + 400).forEach(

            document => batch.delete(document.ref)
        );

        await batch.commit();
    }
}

click("deleteClassBtn", async () => {

    if (!currentClassId) return;

    const classId = currentClassId;

    const confirmation = prompt(

        `Tato akce trvale odstraní třídu ${classId}.\n\nPro potvrzení napiš přesný kód třídy.`
    );

    if (confirmation !== classId) {

        toast("Odstranění bylo zrušeno.", "error");

        return;
    }

    $("deleteClassBtn").disabled = true;

    try {

        // Stop student writes before deleting records.

        await updateDoc(

            doc(db, "classes", classId),

            {
                active: false,
                votingOpen: false
            }
        );

        await deleteSubcollection(classId, "players");

        await deleteSubcollection(classId, "votes");

        await deleteSubcollection(classId, "awards");

        await deleteDoc(

            doc(db, "classes", classId)
        );

        selectClass("");

        toast("Třída byla odstraněna.");

    } catch (error) {

        errorMessage(error);

    } finally {

        $("deleteClassBtn").disabled = false;
    }
});


// ==================================================
// GENERAL MODAL CONTROLS
// ==================================================

document.querySelectorAll(
    "[data-close]"
).forEach(button => {

    button.onclick = () => {

        $(button.dataset.close)?.close();
    };
});

window.addEventListener("online", () => {

    text(
        "teacherConnectionStatus",
        "● Online"
    );
});

window.addEventListener("offline", () => {

    text(
        "teacherConnectionStatus",
        "● Offline"
    );
});


// ==================================================
// KEYBOARD CONTROLS
// ==================================================

document.addEventListener("keydown", event => {

    const active = document.activeElement;

    if (

        active?.tagName === "INPUT"

        || active?.tagName === "TEXTAREA"

        || active?.tagName === "SELECT"

        || document.querySelector("dialog[open]")

    ) return;

    if (

        !$("studentPresentation")
            .classList.contains("hidden")

    ) {

        if (event.key === "ArrowRight") {

            $("nextPresentationBtn").click();
        }

        if (event.key === "ArrowLeft") {

            $("previousPresentationBtn").click();
        }

        if (event.key === "Escape") {

            $("closePresentationBtn").click();
        }

    } else if (

        !$("awardsCeremony")
            .classList.contains("hidden")

    ) {

        if (event.key === "ArrowRight") {

            if (

                !$("revealAwardBtn")
                    .classList.contains("hidden")

            ) {

                revealAward();

            } else {

                $("nextAwardBtn").click();
            }
        }

        if (event.key === "ArrowLeft") {

            $("previousAwardBtn").click();
        }

        if (event.key === "Escape") {

            hide("awardsCeremony");
        }
    }
});


// ==================================================
// END OF TEACHER ENGINE
// ==================================================

// ==================================================
// TEACHER ENGINE – NEW GRAPHICS UPDATE
// ==================================================

import { renderAvatar } from "./avatar.js";

import {
    renderFurnitureGraphic,
    detectGraphicType,
    getGraphicSize,
    getRoomStyle
} from "./graphics.js";


// ==================================================
// NEW AVATAR GRAPHICS
// ==================================================

avatarSVG = function(character = {}, inventory = []) {

    return renderAvatar(

        character || {},

        Array.isArray(inventory) ? inventory : []

    );

};


// ==================================================
// FURNITURE GRAPHICS
// ==================================================

const teacherGraphicTypes = [

    "bed",
    "lamp",
    "sofa",
    "chair",
    "desk",
    "table",
    "shelf",
    "wardrobe",
    "rug",
    "plant",
    "poster",
    "books",
    "window",
    "computer"

];

function teacherGraphicType(item) {

    if (!item) return "generic";

    if (item.id === "f31") return "table";

    if (item.id === "f05") return "chair";

    if (item.id === "f14") return "shelf";

    if (item.id === "f26") return "generic";

    if (item.id === "g09") return "generic";

    return detectGraphicType(item);

}

function teacherItemGraphic(item, colour) {

    if (!item) return "";

    const type = teacherGraphicType(item);

    if (

        teacherGraphicTypes.includes(type)

        && ["furniture", "decorations"].includes(
            item.category
        )

    ) {

        return `

            <div style="
                width:100%;
                height:100%;
                display:flex;
                align-items:center;
                justify-content:center;
                pointer-events:none;
            ">

                ${renderFurnitureGraphic(item, {

                    type,

                    color: colour
                        ? safeColour(colour)
                        : undefined

                })}

            </div>

        `;

    }

    return `

        <span style="
            display:inline-block;
            pointer-events:none;
        ">

            ${esc(item.icon)}

        </span>

    `;

}


// ==================================================
// NEW ROOM BACKGROUNDS
// ==================================================

function teacherRoomBackground(roomId, design) {

    const wall = safeColour(

        design.wall,

        "#F4E6D5"

    );

    const floor = safeColour(

        design.floor,

        "#C6A17E"

    );

    const isGarden = roomId === "garden";

    const isTiled = [

        "kitchen",

        "bathroom"

    ].includes(roomId);


// ==================================================
// GARDEN
// ==================================================

    if (isGarden) {

        return `

            <svg viewBox="0 0 800 400"

                preserveAspectRatio="none"

                xmlns="http://www.w3.org/2000/svg"

                style="
                    position:absolute;
                    inset:0;
                    width:100%;
                    height:100%;
                    pointer-events:none;
                ">

                <rect width="800" height="400"
                    fill="${wall}"/>

                <circle cx="680" cy="65"
                    r="32" fill="#FFE18A"/>

                <g fill="#FFFFFF" opacity=".85">

                    <ellipse cx="130" cy="65"
                        rx="60" ry="20"/>

                    <ellipse cx="170" cy="55"
                        rx="40" ry="25"/>

                    <ellipse cx="480" cy="90"
                        rx="65" ry="22"/>

                </g>

                <path d="M0 180 Q200 30 400 180
                    T800 180 V400 H0Z"
                    fill="#A4C991"/>

                <rect y="200"
                    width="800" height="200"
                    fill="${floor}"/>

                <g fill="#FFFFFF" opacity=".12">

                    ${Array.from(

                        { length: 35 },

                        (_, i) => `

                            <ellipse

                                cx="${(i * 137) % 800}"

                                cy="${210 + (i * 73) % 190}"

                                rx="8" ry="3"/>

                        `

                    ).join("")}

                </g>

                <g fill="#D1B68F"
                    stroke="#AE936D"
                    stroke-width="2">

                    ${Array.from(

                        { length: 23 },

                        (_, i) => `

                            <rect

                                x="${i * 36}"

                                y="165"

                                width="20"

                                height="65"

                                rx="4"/>

                        `

                    ).join("")}

                    <rect x="0" y="185"
                        width="800" height="9"/>

                    <rect x="0" y="210"
                        width="800" height="9"/>

                </g>

            </svg>

        `;

    }


// ==================================================
// INTERIOR ROOM
// ==================================================

    return `

        <svg viewBox="0 0 800 400"

            preserveAspectRatio="none"

            xmlns="http://www.w3.org/2000/svg"

            style="
                position:absolute;
                inset:0;
                width:100%;
                height:100%;
                pointer-events:none;
            ">

            <!-- BACK WALL -->

            <rect x="65" y="0"
                width="670" height="260"
                fill="${wall}"/>

            <!-- SIDE WALLS -->

            <path d="M0 0 H65 V260 L0 400Z"
                fill="${wall}"/>

            <path d="M735 0 H800 V400 L735 260Z"
                fill="${wall}"/>

            <path d="M0 0 H65 V260 L0 400Z"
                fill="#000000" opacity=".10"/>

            <path d="M735 0 H800 V400 L735 260Z"
                fill="#000000" opacity=".18"/>

            <!-- FLOOR -->

            <path d="M65 260 H735 L800 400 H0Z"
                fill="${floor}"/>

            <!-- FLOOR PATTERN -->

            <g stroke="#000000"
                stroke-width="1.3"
                opacity=".15">

                ${Array.from(

                    { length: 12 },

                    (_, i) => `

                        <path d="M${65 + i * 61} 260

                            L${-100 + i * 91} 400"/>

                    `

                ).join("")}

                ${[275, 295, 323, 357, 398].map(

                    y => `

                        <path d="M0 ${y} H800"/>

                    `

                ).join("")}

                ${isTiled ? "" : `

                    <path d="M0 286 H800"/>

                    <path d="M0 340 H800"/>

                    <path d="M0 378 H800"/>

                `}

            </g>

            <!-- SKIRTING BOARD -->

            <rect x="65" y="250"
                width="670" height="12"
                fill="#F4F0E8"/>

            <path d="M0 385 L65 250 V262 L0 400Z"
                fill="#DED8CE"/>

            <path d="M735 250 L800 385
                V400 L735 262Z"
                fill="#C8C0B4"/>

            <!-- WINDOW SHADOW -->

            <rect x="320" y="50"
                width="170" height="130"
                rx="4" fill="#000000"
                opacity=".09"/>

            <!-- WINDOW FRAME -->

            <rect x="310" y="40"
                width="170" height="130"
                rx="3" fill="#F9F8F3"
                stroke="#D4D0C6"
                stroke-width="3"/>

            <!-- VIEW OUTSIDE -->

            <rect x="322" y="52"
                width="146" height="106"
                fill="#A7D8F2"/>

            <circle cx="440" cy="73"
                r="14" fill="#FFE29A"/>

            <path d="M322 135
                Q355 80 390 135
                Q430 95 468 135
                V158 H322Z"
                fill="#82B981"/>

            <!-- WINDOW CROSSBARS -->

            <path d="M395 52 V158
                M322 105 H468"
                stroke="#FFFFFF"
                stroke-width="7"/>

            <!-- WINDOW SILL -->

            <rect x="303" y="165"
                width="185" height="10"
                rx="3" fill="#F7F2E8"/>

            <!-- CURTAINS -->

            <path d="M298 33 H330
                Q315 95 330 177
                H294 Q309 100 298 33Z"
                fill="#EDE6D8"/>

            <path d="M460 33 H492
                Q481 95 496 177
                H460 Q475 100 460 33Z"
                fill="#EDE6D8"/>

            <rect x="285" y="29"
                width="220" height="6"
                rx="3" fill="#8B7963"/>

            <!-- LIGHT -->

            <path d="M322 175 H468
                L600 400 H220Z"
                fill="#FFFFFF"
                opacity=".045"/>

        </svg>

    `;

}


// ==================================================
// ROOM OBJECT SIZE AND POSITION
// ==================================================

function teacherClamp(value, min, max) {

    return Math.max(

        min,

        Math.min(max, value)

    );

}

function teacherFurnitureSize(item) {

    const type = teacherGraphicType(item);

    const size = getGraphicSize(type) || {

        w: 100,

        h: 100

    };

    let scale = 1.15;

    if (item.id === "f02") scale = 1.35;

    if (item.id === "f03") scale = 1.45;

    if (item.id === "f07") scale = 1.35;

    if (item.id === "f15") scale = 0.65;

    if (item.id === "f31") scale = 0.75;

    if (item.id === "d04") scale = 0.7;

    return {

        width: teacherClamp(

            (Number(size.w) || 100)

            / 800 * 100 * scale,

            2,

            95

        ),

        height: teacherClamp(

            (Number(size.h) || 100)

            / 400 * 100 * scale,

            2,

            95

        )

    };

}


// ==================================================
// NEW ROOM SCENE
// ==================================================

roomScene = function(player, room) {

    if (

        room.id === "attic"

        && number(player.keys) < 5

    ) {

        return `

            <div class="room-card locked">

                <div class="room-preview"

                    style="
                        aspect-ratio:2/1;
                        display:grid;
                        place-items:center;
                        font-size:55px;
                    ">

                    🔒

                </div>

                <h3>

                    ${esc(room.icon)}

                    ${esc(room.name)}

                </h3>

                <p>Find all five keys</p>

            </div>

        `;

    }

    const design = getRoomStyle(

        room.id,

        player.roomDesign?.[room.id] || {}

    ) || {};

    const inventory = (

        Array.isArray(player.inventory)

            ? player.inventory

            : []

    ).filter(

        entry => entry.room === room.id

    );

    const sortedInventory = [...inventory].sort(

        (a, b) => {

            const typeA = teacherGraphicType(

                getItemById(a.itemId)

            );

            const typeB = teacherGraphicType(

                getItemById(b.itemId)

            );

            if (

                typeA === "rug"

                && typeB !== "rug"

            ) {

                return -1;

            }

            if (

                typeB === "rug"

                && typeA !== "rug"

            ) {

                return 1;

            }

            return number(a.y) - number(b.y);

        }

    );

    return `

        <div class="room-card"

            style="overflow:hidden;">

            <div class="room-preview"

                style="
                    position:relative;
                    width:100%;
                    aspect-ratio:2/1;
                    height:auto;
                    min-height:0;
                    overflow:hidden;
                    border-radius:12px;
                    isolation:isolate;
                    background:${safeColour(design.wall)};
                ">

                ${teacherRoomBackground(

                    room.id,

                    design

                )}

                ${sortedInventory.map((entry, index) => {

                    const item = getItemById(

                        entry.itemId

                    );

                    if (!item) return "";

                    const size = teacherFurnitureSize(

                        item

                    );

                    const width = size.width;

                    const height = size.height;

                    const x = teacherClamp(

                        Number(entry.x) || 50,

                        width / 2,

                        100 - width / 2

                    );

                    const y = teacherClamp(

                        Number(entry.y) || 75,

                        height / 2,

                        100 - height / 2

                    );

                    return `

                        <div class="placed-item"

                            title="${esc(item.name)}"

                            style="
                                position:absolute;

                                left:${x}%;

                                top:${y}%;

                                width:${width}%;

                                height:${height}%;

transform:translate(-50%,-50%) scaleX(${entry.flipped === true ? -1 : 1});
                                z-index:${index + 2};

                                display:flex;

                                align-items:center;

                                justify-content:center;

                                font-size:26px;

                                cursor:default;

                                pointer-events:none;

                                user-select:none;
                            ">

                            ${teacherItemGraphic(

                                item,

                                entry.colour

                            )}

                        </div>

                    `;

                }).join("")}

            </div>

            <h3>

                ${esc(room.icon)}

                ${esc(room.name)}

            </h3>

            <p>

                ${inventory.length} items

            </p>

        </div>

    `;

};


// ==================================================
// UPDATED PRESENTATION ITEMS
// ==================================================

renderCategoryItems = function(player, category) {

    const inventory = (

        Array.isArray(player.inventory)

            ? player.inventory

            : []

    ).filter(

        entry => getItemById(entry.itemId)?.category

            === category

    );

    return inventory.map(entry => {

        const item = getItemById(entry.itemId);

        if (!item) return "";

        let graphic = teacherItemGraphic(

            item,

            entry.colour

        );

        if (

            category === "fashion"

            && item.slot

        ) {

            const previewCharacter = {

                ...(player.character || {}),

                outfit: {

                    [item.slot]: entry.uid

                }

            };

            graphic = `

                <div style="
                    width:85px;
                    margin:auto;
                ">

                    ${renderAvatar(

                        previewCharacter,

                        [entry]

                    )}

                </div>

            `;

        }

        return `

            <div class="presentation-item">

                <div class="presentation-item-icon"

                    style="
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        min-height:65px;
                    ">

                    ${graphic}

                </div>

                <strong>

                    ${esc(entry.name || item.name)}

                </strong>

                ${entry.name ? `

                    <p>

                        ${esc(item.name)}

                    </p>

                ` : ""}

                ${item.rarity ? `

                    <span class="rarity rarity-${esc(item.rarity)}">

                        ${esc(item.rarity)}

                    </span>

                ` : ""}

            </div>

        `;

    }).join("") || "<p>No items yet.</p>";

};


// ==================================================
// GRAPHICS UPDATE COMPLETE
// ==================================================

console.log(

    "My Home Adventure – Teacher graphics loaded."

);


// ==================================================
// END OF TEACHER GRAPHICS UPDATE
// ==================================================
// ==================================================
// TEACHER – UPDATED GRAPHICS AND ANIMATED PETS
// ==================================================

teacherGraphicTypes.push(

    "armchair",
    "television",
    "laptop",
    "fridge",
    "cooker",
    "cupboard",
    "microwave",
    "bath",
    "shower",
    "toilet",
    "mirror",
    "storagebox",
    "bedside",
    "piano",
    "fireplace",
    "aquarium",
    "washingmachine",
    "vase",
    "clock",
    "curtains",
    "cushion",
    "flowerbed",
    "bench",
    "fence",
    "pond",
    "pool",
    "doghouse",
    "rabbithouse",
    "birdhouse",
    "swing",
    "slide"

);

teacherGraphicType = function(item) {

    if (!item) return "generic";

    if (item.id === "f14") return "shelf";

    return detectGraphicType(item);

};

function teacherPetAnimation(itemId) {

    const animations = {

        p01: "pet-walk",
        p02: "pet-walk",
        p03: "pet-walk",
        p04: "pet-walk",
        p05: "pet-jump",
        p06: "pet-run",
        p07: "pet-run",
        p08: "pet-run",
        p09: "pet-run",
        p10: "pet-fly",
        p11: "pet-fly",
        p12: "pet-swim",
        p13: "pet-swim",
        p14: "pet-slow",
        p15: "pet-crawl",
        p16: "pet-jump",
        p17: "pet-crawl",
        p18: "pet-crawl",
        p19: "pet-fly",
        p20: "pet-walk",
        p21: "pet-walk",
        p22: "pet-walk",
        p23: "pet-walk",
        p24: "pet-slow",
        p25: "pet-crawl"

    };

    return animations[itemId] || "pet-walk";

}

teacherItemGraphic = function(item, colour) {

    if (!item) return "";

    const type = teacherGraphicType(item);

    // Animated animals

    if (item.category === "pets") {

        return `

            <span class="animated-pet ${teacherPetAnimation(item.id)}"
                style="
                    display:inline-block;
                    pointer-events:none;
                ">

                ${esc(item.icon)}

            </span>

        `;

    }

    // Furniture, decorations and garden items

    if (

        teacherGraphicTypes.includes(type)

        && [

            "furniture",
            "decorations",
            "garden"

        ].includes(item.category)

    ) {

        return `

            <div style="
                width:100%;
                height:100%;
                display:flex;
                align-items:center;
                justify-content:center;
                pointer-events:none;
            ">

                ${renderFurnitureGraphic(item, {

                    type,

                    color: colour
                        ? safeColour(colour)
                        : undefined

                })}

            </div>

        `;

    }

    // Other items

    return `

        <span style="
            display:inline-block;
            pointer-events:none;
        ">

            ${esc(item.icon)}

        </span>

    `;

};

console.log(
    "Teacher – updated graphics and animated pets loaded."
);

// ==================================================
// END OF UPDATE
// ==================================================
