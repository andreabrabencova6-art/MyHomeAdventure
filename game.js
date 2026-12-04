
// ==================================================
// MY HOME ADVENTURE – GAME ENGINE
// PART 1 – FIREBASE, PLAYER, CHARACTER AND HOUSE
// ==================================================

import { db, auth } from "./firebase-config.js";

import {
    signInAnonymously,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
    questions,
    questionSettings,
    questionCategories,
    shuffleArray,
    normalizeAnswer,
    checkWrittenAnswer,
    checkMatchingPair,
    createMissionQuestions
} from "./questions.js";

import {
    items,
    rooms,
    colours,
    houseTypes,
    characterOptions,
    shopCategories,
    missions,
    achievements,
    mysteryPacks,
    getItemById,
    getRoomById,
    getHouseById,
    getPlayerTitle,
    openMysteryPack,
    calculateInventoryStats
} from "./items.js";

import {
    renderFurnitureGraphic,
    detectGraphicType,
    getGraphicSize,
    getRoomStyle
} from "./graphics.js";

import { renderAvatar } from "./avatar.js";


// ==================================================
// BASIC VARIABLES
// ==================================================

const $ = id => document.getElementById(id);

const show = id => $(id)?.classList.remove("hidden");

const hide = id => $(id)?.classList.add("hidden");

const text = (id, value) => {
    if ($(id)) $(id).textContent = value ?? "";
};

const html = (id, value) => {
    if ($(id)) $(id).innerHTML = value;
};

const click = (id, callback) => {
    $(id)?.addEventListener("click", callback);
};

const escape = value => String(value ?? "").replace(
    /[&<>"']/g,
    char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]
);

const random = array =>
    array[Math.floor(Math.random() * array.length)];

const uid = () => crypto.randomUUID();

const safeColour = (value, fallback = "#397D65") =>
    /^#[0-9a-f]{6}$/i.test(value || "")
        ? value : fallback;

const clamp = (value, min, max) =>
    Math.max(min, Math.min(max, value));

let player = null;
let currentUser = null;
let currentClass = null;
let classActive = false;
let classUnsubscribe = null;

let currentView = "home";
let shopCategory = "furniture";
let inventoryCategory = "all";

let purchaseItem = null;
let purchaseColour = "#FFFFFF";

let editingRoom = null;
let selectedRoomItem = null;

let currentQuestion = null;
let selectedAnswer = "";
let selectedWords = [];
let matchingSelection = null;
let matchedPairs = [];
let matchingMistakes = 0;
let matchingRightOrder = [];

let answerChecked = false;
let saveQueue = Promise.resolve();
let saveTimer = null;


// ==================================================
// SCREEN MANAGEMENT
// ==================================================

function showScreen(id) {

    document.querySelectorAll(".screen").forEach(
        screen => screen.classList.add("hidden")
    );

    show(id);

    if (player && [
        "dashboardScreen",
        "challengeScreen",
        "missionCompleteScreen",
        "treasureScreen",
        "summaryScreen"
    ].includes(id)) {

        show("gameHeader");

    } else {

        hide("gameHeader");
    }

    window.scrollTo(0, 0);
}

function toast(message, type = "success") {

    const element = document.createElement("div");

    element.className = `toast ${type}`;

    element.textContent = message;

    $("toastContainer").appendChild(element);

    setTimeout(() => element.remove(), 3500);
}

function information(title, message) {

    text("informationTitle", title);
    text("informationContent", message);

    if (!$("informationModal").open) {

        $("informationModal").showModal();

    }
}

function emptyState(message, icon = "📦") {

    return `
        <div class="empty-state">

            <div class="empty-state-icon">
                ${icon}
            </div>

            ${escape(message)}

        </div>
    `;
}


// ==================================================
// PLAYER DATA
// ==================================================

function generateMissionData() {

    const result = {};

    createMissionQuestions().forEach((group, index) => {

        result[String(index + 1)] =
            group.map(question => question.id);

    });

    return result;
}

function createPlayer(name, classCode) {

    return {

        uid: currentUser.uid,

        name,
        classCode,

        stage: "character",

        coins: questionSettings.startingCoins ?? 100,

        earnedCoins: 0,
        spentCoins: 0,

        keys: 0,
        streak: 0,
        bestStreak: 0,

        correct: 0,
        incorrect: 0,

        startedAt: Date.now(),
        finishedAt: null,

        completedMissions: [],

        missionQuestions: generateMissionData(),

        questionHistory: [],

        challenge: null,

        treasure: false,

        submitted: false,

        character: {

            gender: "girl",

            skin: "#F5CCA6",

            hairColour: "#70482F",

            hairStyle: "long",

            eyeColour: "#58995B",

            shirt: "#AB78DC",

            trousers: "#42A5F5",

            face: "happy",

            accessory: "none",

            outfit: {}

        },

        characterDescription: "",

        speakingText: "",

        house: {

            type: "country",

            wall: "#F4D8A5",

            roof: "#A64F38"

        },

        roomDesign: Object.fromEntries(

            rooms.map(room => [

                room.id,

                {
                    wall: room.wall,
                    floor: room.floor
                }

            ])
        ),

        inventory: [],

        unlockedAchievements: []

    };
}

function restorePlayer(data) {

    const defaults = createPlayer(
        data.name,
        data.classCode
    );

    const restored = {

        ...defaults,

        ...data,

        character: {

            ...defaults.character,

            ...(data.character || {})

        },

        house: {

            ...defaults.house,

            ...(data.house || {})

        },

        roomDesign: {

            ...defaults.roomDesign,

            ...(data.roomDesign || {})

        }

    };

    if (Array.isArray(restored.missionQuestions)) {

        restored.missionQuestions = Object.fromEntries(

            restored.missionQuestions.map(
                (group, index) => [

                    String(index + 1),

                    group

                ]
            )
        );
    }

    restored.character.outfit =
        restored.character.outfit || {};

    return restored;
}


// ==================================================
// PLAYER STATISTICS
// ==================================================

function getStats() {

    const story = player.questionHistory.filter(
        entry => !entry.freePlay
    );

    const correct = story.filter(q => q.correct).length;

    const accuracy = story.length

        ? Math.round(correct / story.length * 100)

        : 0;

    function categoryAccuracy(category) {

        const group = story.filter(
            q => q.category === category
        );

        return group.length

            ? Math.round(
                group.filter(q => q.correct).length
                / group.length * 100
            )

            : 0;

    }

    const first = story.slice(0, 10);

    const last = story.slice(-10);

    return {

        ...calculateInventoryStats(player.inventory),

        accuracy,

        finalAccuracy: player.treasure ? accuracy : 0,

        havegotAccuracy:
            categoryAccuracy("havegot"),

        demonstrativesAccuracy:
            categoryAccuracy("demonstratives"),

        improvement: story.length >= 20

            ? (
                last.filter(q => q.correct).length
                - first.filter(q => q.correct).length
            ) * 10

            : 0,

        correct: player.correct,

        incorrect: player.incorrect,

        bestStreak: player.bestStreak,

        coins: player.coins,

        earnedCoins: player.earnedCoins,

        spentCoins: player.spentCoins,

        keys: player.keys,

        treasure: player.treasure ? 1 : 0,

        completionTime: player.finishedAt

            ? player.finishedAt - player.startedAt

            : null,

        completedMissions:
            player.completedMissions.length

    };
}

function getTitle() {

    const title = getPlayerTitle(getStats().accuracy);

    if (typeof title === "string") {

        return {
            name: title,
            icon: "⭐"
        };

    }

    return title || {
        name: "Adventurer",
        icon: "⭐"
    };
}


// ==================================================
// FIREBASE – SAVE PROGRESS
// ==================================================

function playerReference() {

    return doc(

        db,

        "classes",

        player.classCode,

        "players",

        currentUser.uid

    );
}

function saveLocal() {

    if (!player || !currentUser) return;

    try {

        localStorage.setItem(

            `mha-${player.classCode}-${currentUser.uid}`,

            JSON.stringify(player)

        );

        localStorage.setItem(

            "mha-last-class",

            player.classCode

        );

    } catch (error) {

        console.warn("Local save failed:", error);

    }
}

function saveGame(manual = false) {

    if (!player || !currentUser) {

        return Promise.resolve(false);

    }

    clearTimeout(saveTimer);

    checkAchievements();

    saveLocal();

    if (!classActive) {

        text(
            "saveStatus",
            "🔒 Class closed – local copy only"
        );

        return Promise.resolve(false);

    }

    const snapshot = JSON.parse(JSON.stringify({

        ...player,

        stats: getStats()

    }));

    const reference = playerReference();

    text("saveStatus", "● Saving...");

    saveQueue = saveQueue.catch(() => {}).then(async () => {

        try {

            await setDoc(reference, {

                ...snapshot,

                updatedAt: serverTimestamp()

            });

            text("saveStatus", "✓ Saved online");

            if (manual) {

                toast("Your adventure has been saved!");

            }

            return true;

        } catch (error) {

            console.error("Firebase save error:", error);

            text(
                "saveStatus",
                "⚠ Saved locally – online save failed"
            );

            if (manual) {

                toast(
                    "Online save failed: " + error.message,
                    "error"
                );

            }

            return false;

        }

    });

    return saveQueue;
}

function scheduleSave() {

    saveLocal();

    clearTimeout(saveTimer);

    saveTimer = setTimeout(

        () => saveGame(),

        700

    );
}

function watchClass() {

    if (classUnsubscribe) {

        classUnsubscribe();

    }

    classUnsubscribe = onSnapshot(

        doc(db, "classes", player.classCode),

        snapshot => {

            currentClass = snapshot.exists()

                ? snapshot.data()

                : null;

            classActive = currentClass?.active === true;

            if (!classActive) {

                document.querySelectorAll("dialog[open]")
                    .forEach(dialog => dialog.close());

                text("saveStatus", "🔒 Class closed");

                toast(
                    "Your teacher has closed the game.",
                    "error"
                );

                showScreen("welcomeScreen");

            }

            hide("votingNavBtn");

        },

        error => {

            console.error(error);

            classActive = false;

            text(
                "connectionStatus",
                "Connection problem"
            );

        }

    );
}


// ==================================================
// AUTHENTICATION
// ==================================================

async function initialize() {

    try {

        currentUser = await new Promise(
            (resolve, reject) => {

                const unsubscribe = onAuthStateChanged(

                    auth,

                    user => {

                        unsubscribe();

                        resolve(user);

                    },

                    reject

                );

            }
        );

        if (!currentUser) {

            const result = await signInAnonymously(auth);

            currentUser = result.user;

        }

        if (!currentUser.isAnonymous) {

            currentUser = null;

            throw new Error(
                "Open the student game in a separate browser or private window."
            );

        }

        text("connectionStatus", "● Connected");

        $("connectionStatus").className = "online";

        const lastClass = localStorage.getItem(
            "mha-last-class"
        );

        if (lastClass) {

            $("classCode").value = lastClass;

            show("continueGameBtn");

        }

    } catch (error) {

        console.error(error);

        text(
            "connectionStatus",
            "Connection failed"
        );

        text(
            "loginError",
            error.message
        );

    } finally {

        hide("loadingScreen");

        showScreen("welcomeScreen");

    }

}


// ==================================================
// JOIN CLASS
// ==================================================

async function joinGame(resume = false) {

    if (!currentUser) {

        text(
            "loginError",
            "Please open the student game in a private window and reload."
        );

        return;

    }

    const code = $("classCode")
        .value.trim().toUpperCase();

    const name = $("playerName").value.trim();

    if (!/^[A-Z0-9-]{3,20}$/.test(code)) {

        text(
            "loginError",
            "Enter a valid class code."
        );

        return;

    }

    text("loginError", "");

    $("joinGameBtn").disabled = true;

    $("continueGameBtn").disabled = true;

    try {

        const classSnapshot = await getDoc(

            doc(db, "classes", code)

        );

        if (!classSnapshot.exists()) {

            throw new Error("Class not found.");

        }

        currentClass = classSnapshot.data();

        if (currentClass.active !== true) {

            throw new Error("This class is closed.");

        }

        const reference = doc(

            db,

            "classes",

            code,

            "players",

            currentUser.uid

        );

        const existing = await getDoc(reference);

        if (!existing.exists()) {

            if (resume) {

                throw new Error(
                    "No saved adventure found."
                );

            }

            if (!name) {

                throw new Error(
                    "Enter your nickname."
                );

            }

        }

        if (classUnsubscribe) {

            classUnsubscribe();

            classUnsubscribe = null;

        }

        clearTimeout(saveTimer);

        await saveQueue;

        classActive = true;

        if (existing.exists()) {

            player = restorePlayer(existing.data());

            toast(
                "Welcome back, " + player.name + "!"
            );

        } else {

            player = createPlayer(name, code);

            const saved = await saveGame();

            if (!saved) {

                throw new Error(
                    "Could not save your player in Firebase."
                );

            }

        }

        watchClass();

        if (player.stage === "character") {

            $("characterDescription").value =
                player.characterDescription || "";

            renderCharacterCreator();

            showScreen("characterScreen");

        } else if (player.stage === "house") {

            renderHouseSelection();

            showScreen("houseSelectionScreen");

        } else if (player.stage === "story") {

            showScreen("storyScreen");

        } else {

            openDashboard("home");

        }

    } catch (error) {

        text("loginError", error.message);

        console.error(error);

    } finally {

        $("joinGameBtn").disabled = false;

        $("continueGameBtn").disabled = false;

    }

}


// ==================================================
// NEW CHARACTER GRAPHICS
// ==================================================

function avatarSVG(character) {

    return renderAvatar(

        character,

        player?.inventory || []

    );

}


// ==================================================
// HOUSE GRAPHICS
// ==================================================

function houseSVG(house = player.house) {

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

            <circle cx="310" cy="40"
                r="24" fill="#FFDC78"/>

            <g fill="white">

                <ellipse cx="70" cy="38"
                    rx="45" ry="16"/>

                <ellipse cx="90" cy="28"
                    rx="28" ry="18"/>

            </g>

            <rect y="195" width="360"
                height="75" fill="#A8D38F"/>

            <ellipse cx="180" cy="224"
                rx="125" ry="10"
                fill="#00000012"/>

            <path d="M157 220 H204 L240 270 H120Z"
                fill="#E6D3AB"/>

            <rect x="65" y="${top}"
                width="230"
                height="${220 - top}"
                rx="3"
                fill="${wall}"
                stroke="#795E4855"
                stroke-width="3"/>

            ${modern ? `

                <rect x="48" y="${top - 15}"
                    width="264" height="22"
                    rx="4" fill="${roof}"/>

            ` : `

                <path d="M43 ${top + 8}
                    L180 ${top - 76}
                    L317 ${top + 8}Z"
                    fill="${roof}"/>

                <path d="M43 ${top + 8}
                    L180 ${top - 76}
                    L317 ${top + 8}"
                    stroke="#00000015"
                    stroke-width="6"
                    fill="none"/>

            `}

            ${forest ? `

                <g stroke="#765338" opacity=".35">

                    <path d="M66 130 H294"/>

                    <path d="M66 150 H294"/>

                    <path d="M66 170 H294"/>

                    <path d="M66 190 H294"/>

                </g>

            ` : ""}

            <rect x="155" y="155"
                width="50" height="65"
                rx="5" fill="#805C41"/>

            <rect x="162" y="164"
                width="36" height="49"
                rx="3"
                fill="#9A7657"/>

            <circle cx="194" cy="190"
                r="4" fill="#FFD276"/>

            ${[88, 225].map(x => `

                <rect x="${x}" y="132"
                    width="47" height="48"
                    rx="3" fill="#A6DDF5"
                    stroke="white"
                    stroke-width="6"/>

                <path d="M${x + 23} 132 V180
                    M${x} 156 H${x + 47}"
                    stroke="white"
                    stroke-width="4"/>

                <rect x="${x - 5}" y="180"
                    width="57" height="6"
                    rx="2" fill="#EFE4CE"/>

            `).join("")}

            ${family ? `

                <rect x="155" y="80"
                    width="50" height="42"
                    rx="3" fill="#A6DDF5"
                    stroke="white"
                    stroke-width="5"/>

                <path d="M180 80 V122"
                    stroke="white"
                    stroke-width="4"/>

            ` : ""}

            <text x="13" y="210"
                font-size="55">🌳</text>

            <text x="290" y="218"
                font-size="50">🌲</text>

            <text x="55" y="246"
                font-size="23">🌷</text>

            <text x="260" y="246"
                font-size="23">🌼</text>

        </svg>

    `;

}


// ==================================================
// CHARACTER CREATOR
// ==================================================

function colourPicker(id, options, selected, callback) {

    html(id, "");

    (options || []).forEach(option => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "colour-option";

        button.style.background = option.value;

        button.title = option.name;

        button.setAttribute(
            "aria-label",
            option.name
        );

        if (selected === option.value) {

            button.classList.add("selected");

        }

        button.onclick = () => callback(option.value);

        $(id).appendChild(button);

    });

}

function optionPicker(id, options, selected, callback) {

    html(id, "");

    (options || []).forEach(option => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "option-button";

        button.textContent = option.name;

        if (option.id === selected) {

            button.classList.add("selected");

        }

        button.onclick = () => callback(option.id);

        $(id).appendChild(button);

    });

}

function colourName(options, value) {

    return (options || [])
        .find(c => c.value === value)
        ?.name.toLowerCase() || "colourful";

}

function characterDescription() {

    const c = player.character;

    const hair = colourName(

        characterOptions.hairColours,

        c.hairColour

    );

    const eyes = colourName(

        characterOptions.eyeColours,

        c.eyeColour

    );

    const shirt = colourName(
        colours,
        c.shirt
    );

    const trousers = colourName(
        colours,
        c.trousers
    );

    const style = {

        short: "short",

        long: "long",

        curly: "curly",

        wavy: "wavy",

        spiky: "spiky"

    }[c.hairStyle] || "";

    let hairSentence;

    if (c.hairStyle === "bald") {

        hairSentence = "I haven't got any hair.";

    } else if (c.hairStyle === "ponytail") {

        hairSentence =
            `I've got ${hair} hair in a ponytail.`;

    } else if (c.hairStyle === "bun") {

        hairSentence =
            `I've got ${hair} hair in a bun.`;

    } else if (c.hairStyle === "braids") {

        hairSentence =
            `I've got ${hair} hair in braids.`;

    } else {

        hairSentence =
            `I've got ${[style, hair].filter(Boolean).join(" ")} hair.`;

    }

    return [

        `My name is ${player.name}.`,

        hairSentence,

        `I've got ${eyes} eyes.`,

        `I've got a ${shirt} T-shirt.`,

        `I've got ${trousers} trousers.`,

        c.accessory === "glasses"

            ? "I've got glasses."

            : c.accessory === "freckles"

                ? "I've got freckles."

                : "I haven't got glasses."

    ].join("\n");

}

function renderCharacterCreator() {

    const c = player.character;

    $("characterGender").value = c.gender;

    html("characterPreview", avatarSVG(c));

    text(
        "characterPreviewName",
        player.name
    );

    text(
        "characterDescriptionPreview",
        characterDescription()
    );

    $("characterDescriptionPreview")
        .style.whiteSpace = "pre-line";

    const update = (key, value) => {

        c[key] = value;

        renderCharacterCreator();

        scheduleSave();

    };

    colourPicker(

        "skinOptions",

        characterOptions.skinColours,

        c.skin,

        value => update("skin", value)

    );

    colourPicker(

        "hairColourOptions",

        characterOptions.hairColours,

        c.hairColour,

        value => update("hairColour", value)

    );

    colourPicker(

        "eyeColourOptions",

        characterOptions.eyeColours,

        c.eyeColour,

        value => update("eyeColour", value)

    );

    colourPicker(

        "shirtColourOptions",

        colours,

        c.shirt,

        value => update("shirt", value)

    );

    colourPicker(

        "trousersColourOptions",

        colours,

        c.trousers,

        value => update("trousers", value)

    );

    optionPicker(

        "hairStyleOptions",

        characterOptions.hairStyles,

        c.hairStyle,

        value => update("hairStyle", value)

    );

    optionPicker(

        "faceOptions",

        characterOptions.faces,

        c.face,

        value => update("face", value)

    );

    optionPicker(

        "accessoryOptions",

        characterOptions.accessories,

        c.accessory,

        value => update("accessory", value)

    );

}

function randomCharacter() {

    const c = player.character;

    c.skin =
        random(characterOptions.skinColours).value;

    c.hairColour =
        random(characterOptions.hairColours).value;

    c.hairStyle =
        random(characterOptions.hairStyles).id;

    c.eyeColour =
        random(characterOptions.eyeColours).value;

    c.shirt = random(colours).value;

    c.trousers = random(colours).value;

    c.face =
        random(characterOptions.faces).id;

    c.accessory =
        random(characterOptions.accessories).id;

    renderCharacterCreator();

    scheduleSave();

}

function confirmCharacter() {

    const description = $("characterDescription")
        .value.trim();

    const sentences = description.split(/[.!?]+/)

        .filter(sentence =>
            sentence.trim().length > 2
        );

    if (sentences.length < 3) {

        text(

            "characterError",

            "Write at least three sentences about your character."

        );

        return;

    }

    text("characterError", "");

    player.characterDescription = description;

    player.stage = "house";

    saveGame();

    renderHouseSelection();

    showScreen("houseSelectionScreen");

}


// ==================================================
// HOUSE SELECTION
// ==================================================

function renderHouseSelection() {

    html(

        "houseOptions",

        houseTypes.map(house => `

            <button class="house-card ${

                player.house.type === house.id

                    ? "selected" : ""

            }" data-house="${escape(house.id)}">

                ${houseSVG({

                    type: house.id,

                    wall: house.wall,

                    roof: house.roof

                })}

                <h3>${escape(house.name)}</h3>

                <span>FREE</span>

            </button>

        `).join("")

    );

    document.querySelectorAll("[data-house]")
        .forEach(button => {

            button.onclick = () => {

                const house = getHouseById(
                    button.dataset.house
                );

                if (!house) return;

                player.house = {

                    type: house.id,

                    wall: house.wall,

                    roof: house.roof

                };

                renderHouseSelection();

                scheduleSave();

            };

        });

    html(
        "selectedHousePreview",
        houseSVG()
    );

    colourPicker(

        "houseWallOptions",

        colours,

        player.house.wall,

        value => {

            player.house.wall = value;

            renderHouseSelection();

            scheduleSave();

        }

    );

    colourPicker(

        "houseRoofOptions",

        colours,

        player.house.roof,

        value => {

            player.house.roof = value;

            renderHouseSelection();

            scheduleSave();

        }

    );

}


// ==================================================
// HEADER AND DASHBOARD
// ==================================================

function refreshHeader() {

    if (!player) return;

    text("headerCoins", player.coins);

    text("headerKeys", player.keys);

    text("headerStreak", player.streak);

    text("headerScore", player.correct);

    text("headerPlayerName", player.name);

    text("sidebarPlayerName", player.name);

    text(
        "sidebarPlayerTitle",
        getTitle().name
    );

    html(
        "headerAvatar",
        avatarSVG(player.character)
    );

    html(
        "sidebarAvatar",
        avatarSVG(player.character)
    );

    text("shopCoins", player.coins);

}

function openDashboard(view = "home") {

    if (!classActive) {

        showScreen("welcomeScreen");

        return;

    }

    refreshHeader();

    showScreen("dashboardScreen");

    openView(view);

}

function openView(view) {

    currentView = view;

    document.querySelectorAll(".game-view")
        .forEach(element =>
            element.classList.add("hidden")
        );

    show(view + "View");

    document.querySelectorAll(".nav-button")
        .forEach(button => {

            button.classList.toggle(

                "active",

                button.dataset.view === view

            );

        });

    refreshHeader();

    const renderers = {

        home: renderHome,

        missions: renderMissions,

        shop: renderShop,

        inventory: renderInventory,

        pets: renderPets,

        collections: renderCollections,

        wardrobe: renderWardrobe,

        achievements: renderAchievements,

        profile: renderProfile,

        voting: renderVoting

    };

    renderers[view]?.();

}

function statCard(label, value) {

    return `

        <div class="stat-card">

            <strong>${escape(value)}</strong>

            <span>${escape(label)}</span>

        </div>

    `;

}


// ==================================================
// END OF PART 1
// ==================================================

// ==================================================
// MY HOME ADVENTURE – GAME ENGINE
// PART 2 – ROOMS, FURNITURE AND ENGLISH MISSIONS
// ==================================================


// ==================================================
// FURNITURE GRAPHICS
// ==================================================

const graphicTypes = [
    "bed", "lamp", "sofa", "chair", "desk", "table", "shelf",
    "wardrobe", "rug", "plant", "poster", "books", "window", "computer",
    "armchair", "television", "laptop", "fridge", "cooker", "cupboard",
    "microwave", "bath", "shower", "toilet", "mirror", "storagebox",
    "bedside", "piano", "fireplace", "aquarium", "washingmachine",
    "vase", "clock", "curtains", "cushion", "flowerbed", "bench",
    "fence", "pond", "pool", "doghouse", "rabbithouse", "birdhouse",
    "swing", "slide"
];

function graphicType(item) {
    if (!item) return "generic";
    if (item.id === "f14") return "shelf";
    return detectGraphicType(item);
}

function itemGraphic(item, colour) {
    if (!item) return "";
    const type = graphicType(item);
    if (graphicTypes.includes(type) &&
        ["furniture", "decorations", "garden"].includes(item.category)) {
        return `
            <div class="item-svg-graphic" style="
                width:100%;height:100%;max-width:180px;
                display:flex;align-items:center;justify-content:center;
                pointer-events:none;">
                ${renderFurnitureGraphic(item, { type, color: colour || undefined })}
            </div>`;
    }
    return `<span class="item-emoji-graphic" style="display:inline-block;pointer-events:none;line-height:1.2;">${escape(item.icon)}</span>`;
}

function itemGraphicPreview(item, colour) {
    return `<div class="large-graphic-preview" style="width:100%;height:135px;display:flex;align-items:center;justify-content:center;font-size:85px;">
        ${itemGraphic(item, colour)}
    </div>`;
}


// ==================================================
// ROOM BACKGROUNDS
// ==================================================

function roomBackground(roomId, design) {

    const isGarden = roomId === "garden";

    const isTiled = [

        "kitchen",

        "bathroom"

    ].includes(roomId);

    if (isGarden) {

        return `

            <svg viewBox="0 0 800 400"

                preserveAspectRatio="none"

                style="
                    position:absolute;
                    inset:0;
                    width:100%;
                    height:100%;
                    pointer-events:none;
                ">

                <rect width="800" height="400"
                    fill="${design.wall}"/>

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
                    fill="${design.floor}"/>

                <g fill="#FFFFFF" opacity=".12">

                    ${Array.from(
                        { length: 35 },
                        (_, i) => `

                        <ellipse

                            cx="${(i * 137) % 800}"

                            cy="${210 + (i * 73) % 190}"

                            rx="8" ry="3"/>

                    `).join("")}

                </g>

                <g fill="#D1B68F"
                    stroke="#AE936D"
                    stroke-width="2">

                    ${Array.from(
                        { length: 23 },
                        (_, i) => `

                        <rect x="${i * 36}" y="165"

                            width="20" height="65"

                            rx="4"/>

                    `).join("")}

                    <rect x="0" y="185"
                        width="800" height="9"/>

                    <rect x="0" y="210"
                        width="800" height="9"/>

                </g>

            </svg>

        `;

    }

    return `

        <svg viewBox="0 0 800 400"

            preserveAspectRatio="none"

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
                fill="${design.wall}"/>

            <!-- SIDE WALLS -->

            <path d="M0 0 H65 V260 L0 400Z"
                fill="${design.wall}"/>

            <path d="M735 0 H800 V400 L735 260Z"
                fill="${design.wall}"/>

            <path d="M0 0 H65 V260 L0 400Z"
                fill="#000000" opacity=".10"/>

            <path d="M735 0 H800 V400 L735 260Z"
                fill="#000000" opacity=".18"/>

            <!-- FLOOR -->

            <path d="M65 260 H735 L800 400 H0Z"
                fill="${design.floor}"/>

            <!-- FLOOR PATTERN -->

            <g stroke="#000000"
                stroke-width="1.3"
                opacity=".15">

                ${Array.from(
                    { length: 12 },
                    (_, i) => `

                    <path d="M${65 + i * 61} 260

                        L${-100 + i * 91} 400"/>

                `).join("")}

                ${[275, 295, 323, 357, 398].map(y => `

                    <path d="M0 ${y} H800"/>

                `).join("")}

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
// ROOM SCENE
// ==================================================

function roomScene(roomId, interactive = false) {

    const design = getRoomStyle(

        roomId,

        player.roomDesign[roomId] || {}

    );

    const entries = player.inventory.filter(

        entry => entry.room === roomId

    );

    const sortedEntries = [...entries].sort((a, b) => {

        const typeA = graphicType(
            getItemById(a.itemId)
        );

        const typeB = graphicType(
            getItemById(b.itemId)
        );

        if (typeA === "rug" && typeB !== "rug") {

            return -1;

        }

        if (typeB === "rug" && typeA !== "rug") {

            return 1;

        }

        return Number(a.y) - Number(b.y);

    });

    return `

        <div class="room-preview"

            data-room-scene="${escape(roomId)}"

            style="
                position:relative;
                width:100%;
                aspect-ratio:2/1;
                ${interactive ? "height:100%;" : ""}
                min-height:0;
                overflow:hidden;
                border-radius:12px;
                background:${design.wall};
                isolation:isolate;
            ">

            ${roomBackground(roomId, design)}

            ${sortedEntries.map((entry, index) => {

                const item = getItemById(entry.itemId);

                if (!item) return "";

                const type = graphicType(item);

                const size = getGraphicSize(type);

                let scale = 1.15;

                if (item.id === "f02") scale = 1.35;

                if (item.id === "f03") scale = 1.45;

                if (item.id === "f07") scale = 1.35;

                if (item.id === "f15") scale = 0.65;

                if (item.id === "f31") scale = 0.75;

                if (item.id === "d04") scale = 0.7;

                const width =
                    size.w / 800 * 100 * scale;

                const height =
                    size.h / 400 * 100 * scale;

                const x = clamp(

                    Number(entry.x) || 50,

                    width / 2,

                    100 - width / 2

                );

                const y = clamp(

                    Number(entry.y) || 75,

                    height / 2,

                    100 - height / 2

                );

                const selected =

                    selectedRoomItem === entry.uid

                    && interactive;

                return `

                    <div class="placed-item ${

                        selected ? "selected" : ""

                    }"

                        data-placement="${escape(entry.uid)}"

                        title="${escape(item.name)}"

                        style="
                            position:absolute;
                            left:${x}%;
                            top:${y}%;

                            width:${width}%;
                            height:${height}%;

                            transform:translate(-50%,-50%) scaleX(${entry.flipped === true ? -1 : 1});

                            z-index:${index + 2};

                            font-size:${interactive ? 40 : 22}px;

                            display:flex;
                            align-items:center;
                            justify-content:center;

                            cursor:${
                                interactive ? "grab" : "default"
                            };

                            touch-action:${
                                interactive ? "none" : "auto"
                            };

                            user-select:none;
                        ">

                        ${item.category === "pets" ? animatedPetGraphic(item) : itemGraphic(item, entry.colour)}

                    </div>

                `;

            }).join("")}

        </div>

    `;

}


// ==================================================
// ROOM CARDS
// ==================================================

function roomCards() {

    return rooms.map(room => {

        const locked =

            room.id === "attic"

            && player.keys < 5;

        const count = player.inventory.filter(

            entry => entry.room === room.id

        ).length;

        return `

            <div class="room-card ${

                locked ? "locked" : ""

            }"

                data-room="${escape(room.id)}">

                ${locked ? `

                    <div class="room-preview"

                        style="
                            display:grid;
                            place-items:center;
                            font-size:60px;
                        ">

                        🔒

                    </div>

                ` : roomScene(room.id)}

                <h3>

                    ${room.icon} ${escape(room.name)}

                </h3>

                <p>

                    ${locked

                        ? "Find all five keys"

                        : `${count} items · Customise`}

                </p>

            </div>

        `;

    }).join("");

}


// ==================================================
// HOME SCREEN
// ==================================================

function renderHome() {

    const stats = getStats();

    html("mainHousePreview", houseSVG());

    text(
        "homeOwnerName",
        `${player.name}'s home`
    );

    html("homeStatistics", [

        statCard("Furniture", stats.furniture),

        statCard("Pets", stats.pets),

        statCard("Collectibles", stats.collections),

        statCard("Coins", player.coins)

    ].join(""));

    html("houseRooms", roomCards());

    $("houseRooms")

        .querySelectorAll("[data-room]")

        .forEach(element => {

            element.onclick = () => {

                const id = element.dataset.room;

                if (
                    id === "attic"
                    && player.keys < 5
                ) {

                    toast(
                        "Find all five keys first!",
                        "error"
                    );

                    return;

                }

                openRoomEditor(id);

            };

        });

    html("homeStoryProgress", `

        <h3>🔑 Your adventure</h3>

        <p>

            You have got ${player.keys} of 5 secret keys.

        </p>

        <button id="homeMissionShortcut"

            class="btn btn-primary">

            ${player.treasure

                ? "Free Play"

                : "Continue your missions"}

        </button>

    `);

    click(

        "homeMissionShortcut",

        () => openView("missions")

    );

}


// ==================================================
// ROOM EDITOR
// ==================================================

function openRoomEditor(roomId) {

    if (!classActive) return;

    editingRoom = roomId;

    selectedRoomItem = null;

    renderRoomEditor();

    $("roomModal").showModal();

}

function renderRoomEditor() {

    const room = getRoomById(editingRoom);

    if (!room) return;

    if (!player.roomDesign[editingRoom]) {

        player.roomDesign[editingRoom] = {

            wall: room.wall,

            floor: room.floor

        };

    }

    const design = player.roomDesign[editingRoom];

    text("roomEditorName", room.name);

    const canvas = $("roomEditorCanvas");

    canvas.style.height = "auto";

    canvas.style.aspectRatio = "2 / 1";

    canvas.style.touchAction = "manipulation";

    html(

        "roomEditorCanvas",

        roomScene(editingRoom, true)

    );

    colourPicker(

        "roomWallColours",

        colours,

        design.wall,

        value => {

            design.wall = value;

            renderRoomEditor();

            scheduleSave();

        }

    );

    colourPicker(

        "roomFloorColours",

        colours,

        design.floor,

        value => {

            design.floor = value;

            renderRoomEditor();

            scheduleSave();

        }

    );

    const present = player.inventory.filter(

        entry => entry.room === editingRoom

    );

    const available = player.inventory.filter(entry => {

        const item = getItemById(entry.itemId);

        return entry.room !== editingRoom

            && item

            && item.category !== "fashion";

    });

    html(

        "roomEditorItems",

        present.map(entry => {

            const item = getItemById(entry.itemId);

            if (!item) return "";

            return `

                <div style="
                    display:flex;
                    flex-direction:column;
                    gap:5px;
                    background:#F3F6EF;
                    padding:8px;
                    border-radius:12px;
                ">

                    <button class="option-button ${

                        selectedRoomItem === entry.uid

                            ? "selected" : ""

                    }"

                        data-select-item="${escape(entry.uid)}">

                        ${item.icon}

                        ${escape(item.name)}

                    </button>

                    <button class="option-button"

                        data-remove-item="${escape(entry.uid)}">

                        ↩ Inventory

                    </button>

                </div>

            `;

        }).join("") || "No items yet."

    );

    html(

        "roomAvailableItems",

        available.map(entry => {

            const item = getItemById(entry.itemId);

            return `

                <button class="option-button"

                    data-add-item="${escape(entry.uid)}">

                    ${item.icon}

                    ${escape(item.name)}

                </button>

            `;

        }).join("") || "No other items."

    );

    $("roomModal")

        .querySelectorAll("[data-select-item]")

        .forEach(button => {

            button.onclick = () => {

                selectedRoomItem =
                    button.dataset.selectItem;

                renderRoomEditor();

            };

        });

    $("roomModal")

        .querySelectorAll("[data-add-item]")

        .forEach(button => {

            button.onclick = () => {

                if (!classActive) return;

                const entry = player.inventory.find(

                    item =>
                        item.uid === button.dataset.addItem

                );

                if (!entry) return;

                entry.room = editingRoom;

                entry.x = 50;

                entry.y = 78;

                selectedRoomItem = entry.uid;

                renderRoomEditor();

                scheduleSave();

            };

        });

    $("roomModal")

        .querySelectorAll("[data-remove-item]")

        .forEach(button => {

            button.onclick = () => {

                if (!classActive) return;

                const entry = player.inventory.find(

                    item =>
                        item.uid === button.dataset.removeItem

                );

                if (!entry) return;

                entry.room = null;

                selectedRoomItem = null;

                renderRoomEditor();

                scheduleSave();

            };

        });

    const flipButton = $("flipRoomItemBtn");
    if (flipButton) {
        const selectedEntry = player.inventory.find(entry =>
            entry.uid === selectedRoomItem && entry.room === editingRoom);
        flipButton.disabled = !selectedEntry;
        flipButton.onclick = () => {
            if (!classActive) return;
            const entry = player.inventory.find(item =>
                item.uid === selectedRoomItem && item.room === editingRoom);
            if (!entry) return;
            entry.flipped = entry.flipped !== true;
            renderRoomEditor();
            scheduleSave();
        };
    }
    enableFurnitureDragging();

}


// ==================================================
// DRAG AND DROP – MOUSE AND TOUCH
// ==================================================

function enableFurnitureDragging() {

    const canvas = $("roomEditorCanvas");

    canvas.querySelectorAll("[data-placement]")

        .forEach(element => {

            let dragging = false;

            let moved = false;

            let activePointer = null;

            let startX = 0;

            let startY = 0;

            let offsetX = 0;

            let offsetY = 0;

            element.addEventListener(

                "pointerdown",

                event => {

                    if (!classActive || dragging) return;

                    if (

                        event.pointerType === "mouse"

                        && event.button !== 0

                    ) return;

                    event.preventDefault();

                    event.stopPropagation();

                    const rect =
                        element.getBoundingClientRect();

                    selectedRoomItem =
                        element.dataset.placement;

                    canvas.querySelectorAll(".placed-item")

                        .forEach(item =>

                            item.classList.remove("selected")

                        );

                    element.classList.add("selected");

                    startX = event.clientX;

                    startY = event.clientY;

                    offsetX = event.clientX

                        - (rect.left + rect.width / 2);

                    offsetY = event.clientY

                        - (rect.top + rect.height / 2);

                    dragging = true;

                    moved = false;

                    activePointer = event.pointerId;

                    element.style.cursor = "grabbing";

                    element.setPointerCapture(
                        event.pointerId
                    );

                }

            );

            element.addEventListener(

                "pointermove",

                event => {

                    if (

                        !dragging

                        || event.pointerId !== activePointer

                        || !classActive

                    ) return;

                    const scene =
                        element.parentElement;

                    const rect =
                        scene.getBoundingClientRect();

                    if (!rect.width || !rect.height) return;

                    const itemRect =
                        element.getBoundingClientRect();

                    const halfWidth =
                        itemRect.width / rect.width * 50;

                    const halfHeight =
                        itemRect.height / rect.height * 50;

                    const x = clamp(

                        (

                            event.clientX

                            - rect.left

                            - offsetX

                        ) / rect.width * 100,

                        halfWidth,

                        100 - halfWidth

                    );

                    const y = clamp(

                        (

                            event.clientY

                            - rect.top

                            - offsetY

                        ) / rect.height * 100,

                        halfHeight,

                        100 - halfHeight

                    );

                    if (

                        Math.abs(event.clientX - startX) > 3

                        || Math.abs(event.clientY - startY) > 3

                    ) {

                        moved = true;

                    }

                    if (!moved) return;

                    element.style.left = x + "%";

                    element.style.top = y + "%";

                    const entry = player.inventory.find(

                        item =>
                            item.uid === element.dataset.placement

                    );

                    if (entry) {

                        entry.x = x;

                        entry.y = y;

                    }

                }

            );

            function finishDrag(event) {

                if (

                    !dragging

                    || event.pointerId !== activePointer

                ) return;

                dragging = false;

                activePointer = null;

                element.style.cursor = "grab";

                if (

                    element.hasPointerCapture(event.pointerId)

                ) {

                    element.releasePointerCapture(
                        event.pointerId
                    );

                }

                if (moved) {

                    scheduleSave();

                }

                setTimeout(() => {

                    if ($("roomModal").open) {

                        renderRoomEditor();

                    }

                }, 0);

            }

            element.addEventListener(

                "pointerup",

                finishDrag

            );

            element.addEventListener(

                "pointercancel",

                finishDrag

            );

            element.addEventListener(

                "click",

                event => event.stopPropagation()

            );

        });

}


// ==================================================
// MISSIONS
// ==================================================

function renderMissions() {

    html(

        "missionKeys",

        Array.from({ length: 5 }, (_, i) =>

            i < player.keys ? "🔑" : "🔒"

        ).join(" ")

    );

    $("missionProgressBar").style.width =

        player.completedMissions.length / 6 * 100 + "%";

    text(

        "missionProgressText",

        `${player.completedMissions.length} of 6 missions completed`

    );

    html(

        "missionList",

        missions.map((mission, index) => {

            const completed =

                player.completedMissions.includes(mission.id);

            const locked =

                index > player.completedMissions.length;

            return `

                <div class="mission-card ${

                    completed

                        ? "completed"

                        : locked ? "locked" : ""

                }">

                    <div class="mission-icon">

                        ${mission.icon}

                    </div>

                    <h2>${escape(mission.name)}</h2>

                    <p>${escape(mission.description)}</p>

                    <p>

                        🪙 +${mission.reward}

                        ${mission.key

                            ? "· 🔑 Secret key"

                            : ""}

                    </p>

                    <button class="btn btn-primary"

                        data-mission="${mission.id}"

                        ${locked || completed

                            ? "disabled" : ""}>

                        ${completed

                            ? "✓ Completed"

                            : locked

                                ? "🔒 Locked"

                                : player.challenge?.missionId === mission.id

                                    ? "Continue mission"

                                    : "Start mission"}

                    </button>

                </div>

            `;

        }).join("")

    );

    document.querySelectorAll("[data-mission]")

        .forEach(button => {

            button.onclick = () => startMission(

                Number(button.dataset.mission)

            );

        });

    if (player.treasure) {

        show("freePlayCard");

        if (player.challenge?.freePlay) {

            text(
                "freePlayBtn",
                "Continue your challenge"
            );

        } else {

            text(
                "freePlayBtn",
                "Play more challenges"
            );

        }

    } else {

        hide("freePlayCard");

    }

    if (

        player.completedMissions.length === 6

        && !player.treasure

    ) {

        const button = document.createElement("button");

        button.className = "btn btn-gold";

        button.textContent = "🏆 Open your treasure";

        button.onclick = () => {

            show("openTreasureBtn");

            hide("treasureReward");

            showScreen("treasureScreen");

        };

        $("missionList").appendChild(button);

    }

}


// ==================================================
// START MISSION
// ==================================================

function startMission(missionId, freePlay = false) {

    if (!classActive) return;

    if (freePlay && !player.treasure) return;

    if (

        !freePlay

        && player.completedMissions.includes(missionId)

    ) return;

    if (

        !freePlay

        && missionId > player.completedMissions.length + 1

    ) return;

    if (

        player.challenge

        && player.challenge.missionId === missionId

        && player.challenge.freePlay === freePlay

    ) {

        showScreen("challengeScreen");

        renderQuestion();

        return;

    }

    if (player.challenge) {

        toast(

            "Finish your current challenge first.",

            "error"

        );

        return;

    }

    let ids;

    if (freePlay) {

        const used = new Set(

            player.questionHistory.map(q => q.id)

        );

        const unused = shuffleArray(

            questions.filter(q => !used.has(q.id))

        );

        const remaining = shuffleArray(

            questions.filter(q => used.has(q.id))

        );

        ids = [...unused, ...remaining]

            .slice(0, 10)

            .map(q => q.id);

    } else {

        ids = player.missionQuestions[String(missionId)];

    }

    if (!Array.isArray(ids) || !ids.length) {

        toast(
            "No questions available.",
            "error"
        );

        return;

    }

    player.challenge = {

        missionId,

        freePlay,

        questionIds: ids,

        index: 0,

        correct: 0,

        startingCoins: player.earnedCoins,

        checked: false,

        lastCorrect: false,

        lastAnswer: "",

        wordOrder: [],

        matchingMistakes: 0,

        matchedPairs: [],

        selectedWords: [],

        draftAnswer: ""

    };

    saveGame();

    showScreen("challengeScreen");

    renderQuestion();

}


// ==================================================
// QUESTION RENDERING
// ==================================================

function renderQuestion() {

    const challenge = player.challenge;

    if (!challenge) return;

    currentQuestion = questions.find(

        q => q.id === challenge.questionIds[challenge.index]

    );

    if (!currentQuestion) {

        if (
            challenge.index >= challenge.questionIds.length
        ) {

            finishMission();

        } else {

            toast("Question not found.", "error");

            openDashboard("missions");

        }

        return;

    }

    const q = currentQuestion;

    selectedAnswer = challenge.draftAnswer || "";

    selectedWords = challenge.selectedWords || [];

    matchedPairs = challenge.matchedPairs || [];

    matchingSelection = null;

    matchingMistakes =
        challenge.matchingMistakes || 0;

    answerChecked = false;

    [

        "visualQuestionArea",

        "choiceAnswerArea",

        "writtenAnswerArea",

        "wordOrderArea",

        "matchingArea",

        "questionFeedback",

        "nextQuestionBtn"

    ].forEach(hide);

    show("checkAnswerBtn");

    $("checkAnswerBtn").disabled = false;

    $("writtenAnswer").value = "";

    $("writtenAnswer").className = "";

    text(

        "challengeMissionName",

        challenge.freePlay

            ? "Free Play"

            : missions[challenge.missionId - 1]?.name

                || "English Mission"

    );

    text("challengeCoins", player.coins);

    text(

        "questionCounter",

        `Question ${challenge.index + 1} / ${challenge.questionIds.length}`

    );

    $("questionProgressBar").style.width =

        challenge.index

        / challenge.questionIds.length * 100 + "%";

    text(

        "questionCategory",

        questionCategories[q.category] || q.category

    );

    text("questionText", q.question);

    const instructions = {

        choice: "Choose the correct answer.",

        write: "Write your answer.",

        correct: "Write the corrected sentence.",

        order: "Tap the words in the correct order.",

        match: "Match the items from both columns.",

        visual: "Look at the picture and choose."

    };

    text(

        "questionInstruction",

        instructions[q.type] || "Complete the task."

    );

    if (q.type === "choice" || q.type === "visual") {

        show("choiceAnswerArea");

        html(

            "choiceAnswerArea",

            shuffleArray([...q.options]).map(option => `

                <button class="answer-option ${

                    selectedAnswer === option

                        ? "selected" : ""

                }">

                    ${escape(option)}

                </button>

            `).join("")

        );

        $("choiceAnswerArea")

            .querySelectorAll(".answer-option")

            .forEach(button => {

                button.onclick = () => {

                    if (answerChecked) return;

                    selectedAnswer =
                        button.textContent.trim();

                    challenge.draftAnswer = selectedAnswer;

                    $("choiceAnswerArea")

                        .querySelectorAll(".answer-option")

                        .forEach(b =>

                            b.classList.remove("selected")

                        );

                    button.classList.add("selected");

                };

            });

    }

    if (q.type === "visual") {

        show("visualQuestionArea");

        const distance =
            q.distance === "near" ? "near" : "far";

        const count = Math.max(

            1,

            Math.min(20, Number(q.count) || 1)

        );

        html("visualQuestionArea", `

            <div class="visual-scene">

                <div class="visual-person"

                    style="width:95px;">

                    ${avatarSVG(player.character)}

                </div>

                <div class="visual-objects ${distance}">

                    ${Array(count).fill(

                        `<span>${escape(q.object)}</span>`

                    ).join("")}

                </div>

                <div class="distance-label"

                    style="${distance === "near"

                        ? "left:25%;bottom:2px;"

                        : "right:8%;top:20%;"}">

                    ${distance.toUpperCase()}

                </div>

            </div>

        `);

    }

    if (q.type === "write" || q.type === "correct") {

        show("writtenAnswerArea");

        $("writtenAnswer").disabled = false;

        $("writtenAnswer").value =
            challenge.draftAnswer || "";

    }

    if (q.type === "order") {

        show("wordOrderArea");

        if (

            !Array.isArray(challenge.wordOrder)

            || challenge.wordOrder.length !== q.words.length

        ) {

            challenge.wordOrder = shuffleArray(

                q.words.map((word, index) => index)

            );

        }

        renderWordOrder();

    }

    if (q.type === "match") {

        show("matchingArea");

        renderMatching(true);

    }

    if (challenge.checked) {

        answerChecked = true;

        if (q.type === "write" || q.type === "correct") {

            $("writtenAnswer").value =
                challenge.lastAnswer || "";

        }

        displayFeedback(challenge.lastCorrect);

        lockAnswerControls();

    }

}


// ==================================================
// WORD ORDER
// ==================================================

function renderWordOrder() {

    const q = currentQuestion;

    const challenge = player.challenge;

    html(

        "selectedWords",

        selectedWords.map(index => `

            <button class="word-chip"

                data-selected-word="${index}">

                ${escape(q.words[index])}

            </button>

        `).join("")

    );

    const order = challenge.wordOrder;

    html(

        "availableWords",

        order.map(index => `

            <button class="word-chip"

                data-word="${index}"

                ${selectedWords.includes(index)

                    ? "disabled" : ""}>

                ${escape(q.words[index])}

            </button>

        `).join("")

    );

    document.querySelectorAll("[data-word]")

        .forEach(button => {

            button.onclick = () => {

                if (answerChecked) return;

                const index = Number(
                    button.dataset.word
                );

                if (selectedWords.includes(index)) return;

                selectedWords.push(index);

                challenge.selectedWords =
                    [...selectedWords];

                renderWordOrder();

            };

        });

    document.querySelectorAll("[data-selected-word]")

        .forEach(button => {

            button.onclick = () => {

                if (answerChecked) return;

                selectedWords = selectedWords.filter(

                    i => i !== Number(

                        button.dataset.selectedWord

                    )

                );

                challenge.selectedWords =
                    [...selectedWords];

                renderWordOrder();

            };

        });

}


// ==================================================
// MATCHING
// ==================================================

function renderMatching(reset = false) {

    const q = currentQuestion;

    const challenge = player.challenge;

    if (reset) {

        matchingRightOrder = shuffleArray(

            q.pairs.map((pair, i) => i)

        );

    }

    html(

        "matchingLeft",

        q.pairs.map((pair, i) => `

            <button class="match-item

                ${matchingSelection === i

                    ? "selected" : ""}

                ${matchedPairs.some(p => p.left === i)

                    ? "matched" : ""}"

                data-match-left="${i}"

                ${matchedPairs.some(p => p.left === i)

                    ? "disabled" : ""}>

                ${escape(pair[0])}

            </button>

        `).join("")

    );

    html(

        "matchingRight",

        matchingRightOrder.map(i => `

            <button class="match-item

                ${matchedPairs.some(p => p.right === i)

                    ? "matched" : ""}"

                data-match-right="${i}"

                ${matchedPairs.some(p => p.right === i)

                    ? "disabled" : ""}>

                ${escape(q.pairs[i][1])}

            </button>

        `).join("")

    );

    document.querySelectorAll("[data-match-left]")

        .forEach(button => {

            button.onclick = () => {

                if (answerChecked) return;

                matchingSelection = Number(

                    button.dataset.matchLeft

                );

                renderMatching();

            };

        });

    document.querySelectorAll("[data-match-right]")

        .forEach(button => {

            button.onclick = () => {

                if (

                    answerChecked

                    || matchingSelection === null

                ) return;

                const right = Number(

                    button.dataset.matchRight

                );

                if (

                    checkMatchingPair(

                        q,

                        q.pairs[matchingSelection][0],

                        q.pairs[right][1]

                    )

                ) {

                    matchedPairs.push({

                        left: matchingSelection,

                        right

                    });

                    challenge.matchedPairs =
                        [...matchedPairs];

                    matchingSelection = null;

                    renderMatching();

                } else {

                    matchingMistakes++;

                    challenge.matchingMistakes =
                        matchingMistakes;

                    button.classList.add("incorrect");

                    setTimeout(

                        () =>
                            button.classList.remove("incorrect"),

                        400

                    );

                    toast(
                        "Try another pair.",
                        "error"
                    );

                }

            };

        });

}


// ==================================================
// ANSWER VALIDATION
// ==================================================

function checkAnswer() {

    if (

        answerChecked

        || !classActive

        || !player.challenge

    ) return;

    const q = currentQuestion;

    if (!q) return;

    let correct = false;

    let answer = "";

    if (q.type === "choice" || q.type === "visual") {

        answer = selectedAnswer;

        if (!answer) {

            toast(
                "Choose an answer first.",
                "error"
            );

            return;

        }

        correct =

            normalizeAnswer(answer)

            === normalizeAnswer(q.answer);

    }

    if (q.type === "write" || q.type === "correct") {

        answer = $("writtenAnswer").value.trim();

        if (!answer) {

            toast(
                "Write your answer first.",
                "error"
            );

            return;

        }

        correct = checkWrittenAnswer(q, answer);

    }

    if (q.type === "order") {

        if (selectedWords.length !== q.words.length) {

            toast(
                "Use all the words.",
                "error"
            );

            return;

        }

        answer = selectedWords.map(

            index => q.words[index]

        ).join(" ");

        correct =

            normalizeAnswer(answer)

            === normalizeAnswer(q.answer);

    }

    if (q.type === "match") {

        if (matchedPairs.length !== q.pairs.length) {

            toast(
                "Match all the pairs first.",
                "error"
            );

            return;

        }

        answer = matchedPairs.map(pair =>

            q.pairs[pair.left][0]

            + " → "

            + q.pairs[pair.right][1]

        ).join("; ");

        correct = matchingMistakes === 0;

    }

    answerChecked = true;

    player.challenge.checked = true;

    player.challenge.lastCorrect = correct;

    player.challenge.lastAnswer = answer;

    if (correct) {

        player.correct++;

        player.challenge.correct++;

        player.streak++;

        player.bestStreak = Math.max(

            player.bestStreak,

            player.streak

        );

        earnCoins(

            questionSettings.coinsPerCorrectAnswer ?? 20

        );

        const streakLength =
            questionSettings.streakLength || 5;

        if (

            player.streak % streakLength === 0

        ) {

            const bonus =
                questionSettings.streakBonus ?? 50;

            earnCoins(bonus);

            toast(

                `🔥 Streak bonus! +${bonus} coins`,

                "reward"

            );

        }

    } else {

        player.incorrect++;

        player.streak = 0;

    }

    player.questionHistory.push({

        id: q.id,

        category: q.category,

        type: q.type,

        question: q.question,

        answer,

        expected: q.answer

            || q.answers?.join(" / ")

            || "All matching pairs",

        correct,

        freePlay: player.challenge.freePlay,

        missionId: player.challenge.missionId,

        time: Date.now()

    });

    displayFeedback(correct);

    lockAnswerControls();

    refreshHeader();

    text("challengeCoins", player.coins);

    saveGame();

}


// ==================================================
// ANSWER FEEDBACK
// ==================================================

function displayFeedback(correct) {

    const q = currentQuestion;

    const expected = q.answer

        || q.answers?.[0]

        || "All pairs are now matched.";

    const element = $("questionFeedback");

    element.className =

        "question-feedback "

        + (correct ? "correct" : "incorrect");

    if (correct) {

        element.textContent =

            "Excellent! Correct answer. +"

            + (questionSettings.coinsPerCorrectAnswer ?? 20)

            + " coins";

    } else {

        element.textContent = q.type === "match"

            ? "Well done for finishing! Practise these pairs again."

            : "Keep going! Correct answer: " + expected;

    }

    if (q.type === "choice" || q.type === "visual") {

        $("choiceAnswerArea")

            .querySelectorAll(".answer-option")

            .forEach(button => {

                const value = button.textContent.trim();

                if (

                    normalizeAnswer(value)

                    === normalizeAnswer(q.answer)

                ) {

                    button.classList.add("correct");

                } else if (

                    normalizeAnswer(value)

                    === normalizeAnswer(
                        player.challenge.lastAnswer
                    )

                ) {

                    button.classList.add("incorrect");

                }

            });

    }

    if (q.type === "write" || q.type === "correct") {

        $("writtenAnswer").className =

            correct ? "correct" : "incorrect";

    }

    show("questionFeedback");

    hide("checkAnswerBtn");

    show("nextQuestionBtn");

}

function lockAnswerControls() {

    [

        "choiceAnswerArea",

        "wordOrderArea",

        "matchingArea"

    ].forEach(id => {

        $(id).querySelectorAll("button")

            .forEach(button =>

                button.disabled = true

            );

    });

    $("writtenAnswer").disabled = true;

}

function nextQuestion() {

    if (

        !answerChecked

        || !classActive

        || !player.challenge

    ) return;

    answerChecked = false;

    player.challenge.index++;

    player.challenge.checked = false;

    player.challenge.lastAnswer = "";

    player.challenge.draftAnswer = "";

    player.challenge.selectedWords = [];

    player.challenge.wordOrder = [];

    player.challenge.matchedPairs = [];

    player.challenge.matchingMistakes = 0;

    if (

        player.challenge.index

        >= player.challenge.questionIds.length

    ) {

        finishMission();

    } else {

        saveGame();

        renderQuestion();

    }

}


// ==================================================
// COINS AND REWARDS
// ==================================================

function earnCoins(amount) {

    const value = Number(amount);

    if (!Number.isFinite(value) || value < 0) return;

    player.coins += value;

    player.earnedCoins += value;

}

function spendCoins(amount) {

    const value = Number(amount);

    if (

        !classActive

        || !Number.isFinite(value)

        || value < 0

        || player.coins < value

    ) {

        toast(

            "You haven't got enough coins.",

            "error"

        );

        return false;

    }

    player.coins -= value;

    player.spentCoins += value;

    return true;

}


// ==================================================
// MISSION COMPLETION
// ==================================================

function finishMission() {

    const challenge = player.challenge;

    if (!challenge) return;

    const mission = missions.find(

        m => m.id === challenge.missionId

    );

    if (!challenge.freePlay && mission) {

        if (!player.completedMissions.includes(mission.id)) {

            player.completedMissions.push(mission.id);

            earnCoins(mission.reward ?? 100);

            if (mission.key) {

                player.keys = Math.min(

                    5,

                    player.keys + 1

                );

            }

        }

    }

    const total = challenge.questionIds.length;

    text(

        "missionCompleteTitle",

        challenge.freePlay

            ? "Challenge completed!"

            : (mission?.name || "Mission") + " completed!"

    );

    text(

        "missionCorrect",

        `${challenge.correct}/${total}`

    );

    text(

        "missionEarned",

        player.earnedCoins - challenge.startingCoins

    );

    text(

        "missionAccuracy",

        (total

            ? Math.round(
                challenge.correct / total * 100
            )

            : 0

        ) + "%"

    );

    text(

        "missionRewardIcon",

        mission?.key && !challenge.freePlay

            ? "🔑" : "🏆"

    );

    text(

        "missionCompleteMessage",

        "Great work! Your adventure continues."

    );

    text(

        "missionRewardDetails",

        mission?.key && !challenge.freePlay

            ? `You have found a secret key! ${player.keys}/5`

            : "You've completed your English challenge."

    );

    const final =

        !challenge.freePlay

        && challenge.missionId === 6;

    player.challenge = null;

    saveGame();

    refreshHeader();

    if (final) {

        show("openTreasureBtn");

        hide("treasureReward");

    }

    showScreen(

        final

            ? "treasureScreen"

            : "missionCompleteScreen"

    );

}


// ==================================================
// SECRET TREASURE
// ==================================================

function openTreasure() {

    if (

        !classActive

        || player.keys < 5

        || player.completedMissions.length < 6

    ) return;

    if (!player.treasure) {

        player.treasure = true;

        player.finishedAt = Date.now();

        const reward =
            questionSettings.treasureReward ?? 500;

        earnCoins(reward);

        saveGame();

        toast(

            `Treasure found! +${reward} coins`,

            "reward"

        );

    }

    text("treasureChest", "💎");

    hide("openTreasureBtn");

    show("treasureReward");

    refreshHeader();

}


// ==================================================
// END OF PART 2
// ==================================================

// ==================================================
// MY HOME ADVENTURE – GAME ENGINE
// PART 3 – SHOP, INVENTORY, PETS AND WARDROBE
// ==================================================


// ==================================================
// SHOP
// ==================================================

function renderShop() {

    text("shopCoins", player.coins);

    html(

        "shopCategoryTabs",

        shopCategories.map(category => `

            <button class="category-tab ${

                shopCategory === category.id

                    ? "active" : ""

            }" data-shop-category="${escape(category.id)}">

                ${category.icon} ${escape(category.name)}

            </button>

        `).join("")

    );

    document.querySelectorAll("[data-shop-category]")

        .forEach(button => {

            button.onclick = () => {

                shopCategory =
                    button.dataset.shopCategory;

                $("shopSearch").value = "";

                renderShop();

            };

        });

    const search = $("shopSearch")
        .value.toLowerCase();

    let list = items.filter(item =>

        item.category === shopCategory

        && item.name.toLowerCase().includes(search)

    );

    const sort = $("shopSort").value;

    if (sort === "priceAsc") {

        list.sort((a, b) => a.price - b.price);

    }

    if (sort === "priceDesc") {

        list.sort((a, b) => b.price - a.price);

    }

    if (sort === "name") {

        list.sort((a, b) =>

            a.name.localeCompare(b.name)

        );

    }

    html(

        "shopItems",

        list.map(item => `

            <div class="shop-item">

                <div class="item-icon">

                    ${shopItemPreview(item)}

                </div>

                <h3>${escape(item.name)}</h3>

                ${item.rarity ? `

                    <span class="rarity rarity-${escape(item.rarity)}">

                        ${escape(item.rarity)}

                    </span>

                ` : ""}

                <div class="item-price">

                    🪙 ${item.price}

                </div>

                <button class="btn btn-primary"

                    data-buy="${escape(item.id)}"

                    ${player.coins < item.price

                        ? "disabled" : ""}>

                    ${item.category === "pets"

                        ? "Adopt" : "Buy"}

                </button>

            </div>

        `).join("") || emptyState(

            "No items found."

        )

    );

    document.querySelectorAll("[data-buy]")

        .forEach(button => {

            button.onclick = () =>

                openPurchase(button.dataset.buy);

        });

    if (shopCategory === "collections") {

        show("mysteryPacksSection");

        renderMysteryPacks();

    } else {

        hide("mysteryPacksSection");

    }

}


// ==================================================
// FASHION PREVIEW
// ==================================================

function fashionPreview(item, colour) {

    if (!item || !item.slot) {

        return itemGraphicPreview(item, colour);

    }

    const previewId = "preview-fashion-item";

    const previewEntry = {

        uid: previewId,

        itemId: item.id,

        colour: colour || null,

        room: null

    };

    const previewCharacter = {

        ...player.character,

        outfit: {

            [item.slot]: previewId

        }

    };

    return `

        <div style="
            width:100%;
            height:150px;
            display:flex;
            justify-content:center;
            align-items:center;
            overflow:hidden;
        ">

            <div style="
                width:100px;
                max-width:100%;
            ">

                ${renderAvatar(

                    previewCharacter,

                    [previewEntry]

                )}

            </div>

        </div>

    `;

}

function shopItemPreview(item, colour) {

    if (!item) return "";

    if (item.category === "fashion") {

        return fashionPreview(item, colour);

    }

    return itemGraphicPreview(item, colour);

}


// ==================================================
// PURCHASE DIALOG
// ==================================================

function openPurchase(id) {

    if (!classActive) return;

    purchaseItem = getItemById(id);

    if (!purchaseItem) return;

    const item = purchaseItem;

    purchaseColour = "#FFFFFF";

    html(

        "purchaseItemPreview",

        shopItemPreview(item, purchaseColour)

    );

    text(

        "purchaseItemName",

        item.name

    );

    text(

        "purchaseItemDescription",

        item.description

        || `Can I have this ${item.name.toLowerCase()}, please?`

    );

    text("purchasePrice", item.price);

    text("purchaseError", "");

    $("purchasePetName").value = "";

    // Colour selection.

    if (item.colourable) {

        show("purchaseColourSection");

        renderPurchaseColours();

    } else {

        hide("purchaseColourSection");

    }

    // Pet name.

    if (item.category === "pets") {

        show("purchasePetNameSection");

    } else {

        hide("purchasePetNameSection");

    }

    // Room selection.

    if (item.category === "fashion") {

        hide("purchaseRoomSection");

    } else {

        show("purchaseRoomSection");

        html(

            "purchaseRoom",

            `<option value="">Inventory</option>`

            + rooms.filter(room =>

                room.id !== "attic"

                || player.keys >= 5

            ).map(room => `

                <option value="${escape(room.id)}">

                    ${escape(room.name)}

                </option>

            `).join("")

        );

        let defaultRoom = "bedroom";

        if (

            item.category === "garden"

            || item.category === "pets"

        ) {

            defaultRoom = "garden";

        } else if (

            item.category === "collections"

        ) {

            defaultRoom = "collectionroom";

        } else if (

            ["f22", "f23", "f24", "f25"]
                .includes(item.id)

        ) {

            defaultRoom = "kitchen";

        } else if (

            ["f26", "f27", "f28", "f35"]
                .includes(item.id)

        ) {

            defaultRoom = "bathroom";

        } else if (

            /sofa|couch|television|tv/i.test(item.name)

        ) {

            defaultRoom = "livingroom";

        }

        $("purchaseRoom").value = defaultRoom;

    }

    $("confirmPurchaseBtn").disabled =

        player.coins < item.price;

    $("purchaseModal").showModal();

}


// ==================================================
// PURCHASE COLOURS
// ==================================================

function renderPurchaseColours() {

    if (!purchaseItem) return;

    colourPicker(

        "purchaseColourOptions",

        colours,

        purchaseColour,

        value => {

            purchaseColour = value;

            html(

                "purchaseItemPreview",

                shopItemPreview(

                    purchaseItem,

                    value

                )

            );

            renderPurchaseColours();

        }

    );

}


// ==================================================
// CREATE INVENTORY ITEM
// ==================================================

function makeInventoryEntry(

    item,

    room,

    colour,

    name = ""

) {

    const type = graphicType(item);

    const wallItem = [

        "poster",

        "window"

    ].includes(type);

    return {

        uid: uid(),

        itemId: item.id,

        colour: colour || null,

        room: room || null,

        name: String(name || "").slice(0, 25),

        x: 20 + Math.random() * 60,

        y: wallItem

            ? 28 + Math.random() * 15

            : 72 + Math.random() * 10,

        purchasedAt: Date.now()

    };

}


// ==================================================
// CONFIRM PURCHASE
// ==================================================

function confirmPurchase() {

    if (!purchaseItem || !classActive) return;

    const item = purchaseItem;

    if (!spendCoins(item.price)) {

        text(

            "purchaseError",

            "Not enough coins."

        );

        return;

    }

    const room = item.category === "fashion"

        ? null

        : $("purchaseRoom").value || null;

    const entry = makeInventoryEntry(

        item,

        room,

        item.colourable

            ? purchaseColour

            : null,

        item.category === "pets"

            ? $("purchasePetName").value.trim()

            : ""

    );

    player.inventory.push(entry);

    purchaseItem = null;

    $("purchaseModal").close();

    saveGame();

    refreshHeader();

    renderShop();

    toast(

        item.category === "pets"

            ? "Your new pet is home!"

            : "You have got a new "

                + item.name.toLowerCase()

                + "!"

    );

}


// ==================================================
// MYSTERY PACKS
// ==================================================

function renderMysteryPacks() {

    html(

        "mysteryPackList",

        mysteryPacks.map(pack => `

            <div class="shop-item">

                <div class="item-icon">

                    🎁

                </div>

                <h3>${escape(pack.name)}</h3>

                <p>${escape(pack.description)}</p>

                <small>

                    Common 50% · Rare 30%<br>

                    Epic 15% · Legendary 5%

                </small>

                <div class="item-price">

                    🪙 ${pack.price}

                </div>

                <button class="btn btn-primary"

                    data-pack="${escape(pack.id)}"

                    ${player.coins < pack.price

                        ? "disabled" : ""}>

                    Open pack

                </button>

            </div>

        `).join("")

    );

    document.querySelectorAll("[data-pack]")

        .forEach(button => {

            button.onclick = () => {

                if (!classActive) return;

                const pack = mysteryPacks.find(

                    p => p.id === button.dataset.pack

                );

                if (!pack) return;

                if (player.coins < pack.price) {

                    toast(

                        "You haven't got enough coins.",

                        "error"

                    );

                    return;

                }

                const rewards = openMysteryPack(pack.id);

                if (

                    !Array.isArray(rewards)

                    || !rewards.length

                    || rewards.some(item => !item?.id)

                ) {

                    toast(

                        "This pack is unavailable.",

                        "error"

                    );

                    return;

                }

                if (!spendCoins(pack.price)) return;

                rewards.forEach(item => {

                    player.inventory.push(

                        makeInventoryEntry(

                            item,

                            "collectionroom",

                            null

                        )

                    );

                });

                saveGame();

                refreshHeader();

                renderShop();

                html(

                    "packOpeningAnimation",

                    "🎁 ✨"

                );

                html(

                    "packRewards",

                    rewards.map(item => `

                        <div class="collectible-card
                            ${escape(item.rarity)}">

                            <div class="collectible-icon">

                                ${item.icon}

                            </div>

                            <strong>

                                ${escape(item.name)}

                            </strong>

                            <span class="rarity
                                rarity-${escape(item.rarity)}">

                                ${escape(item.rarity)}

                            </span>

                        </div>

                    `).join("")

                );

                $("packModal").showModal();

            };

        });

}


// ==================================================
// INVENTORY
// ==================================================

function renderInventory() {

    const filters = [

        {

            id: "all",

            name: "All items",

            icon: "🎒"

        },

        ...shopCategories

    ];

    html(

        "inventoryFilters",

        filters.map(filter => `

            <button class="category-tab ${

                inventoryCategory === filter.id

                    ? "active" : ""

            }"

                data-inventory-filter="${escape(filter.id)}">

                ${filter.icon} ${escape(filter.name)}

            </button>

        `).join("")

    );

    document.querySelectorAll("[data-inventory-filter]")

        .forEach(button => {

            button.onclick = () => {

                inventoryCategory =

                    button.dataset.inventoryFilter;

                renderInventory();

            };

        });

    const entries = player.inventory.filter(entry =>

        inventoryCategory === "all"

        || getItemById(entry.itemId)?.category

            === inventoryCategory

    );

    html(

        "inventoryItems",

        entries.map(entry => {

            const item = getItemById(entry.itemId);

            if (!item) return "";

            return `

                <div class="inventory-card">

                    <div class="item-icon">

                        ${shopItemPreview(

                            item,

                            entry.colour

                        )}

                    </div>

                    <h3>${escape(item.name)}</h3>

                    <p>${escape(entry.name)}</p>

                    ${entry.colour ? `

                        <div style="
                            width:22px;
                            height:22px;
                            border-radius:50%;
                            border:1px solid #AAAAAA;
                            margin:8px auto;
                            background:${
                                safeColour(entry.colour)
                            };
                        "></div>

                    ` : ""}

                    <small>

                        ${escape(

                            item.category === "fashion"

                                ? "My Wardrobe"

                                : getRoomById(entry.room)?.name

                                    || "Inventory"

                        )}

                    </small>

                    ${item.category !== "fashion" ? `

                        <select

                            data-inventory-room="${escape(entry.uid)}">

                            <option value=""

                                ${!entry.room

                                    ? "selected" : ""}>

                                Inventory

                            </option>

                            ${rooms.filter(room =>

                                room.id !== "attic"

                                || player.keys >= 5

                            ).map(room => `

                                <option value="${escape(room.id)}"

                                    ${entry.room === room.id

                                        ? "selected" : ""}>

                                    ${escape(room.name)}

                                </option>

                            `).join("")}

                        </select>

                    ` : `

                        <button class="btn btn-secondary"

                            data-open-wardrobe="true">

                            My Wardrobe

                        </button>

                    `}

                </div>

            `;

        }).join("") || emptyState(

            "Your inventory is empty."

        )

    );

    document.querySelectorAll("[data-inventory-room]")

        .forEach(select => {

            select.onchange = () => {

                if (!classActive) return;

                const entry = player.inventory.find(

                    e =>

                        e.uid === select.dataset.inventoryRoom

                );

                if (!entry) return;

                entry.room = select.value || null;

                saveGame();

                renderInventory();

            };

        });

    document.querySelectorAll("[data-open-wardrobe]")

        .forEach(button => {

            button.onclick = () =>

                openView("wardrobe");

        });

}


// ==================================================
// PETS
// ==================================================

function petAnimationClass(itemId) {
    const animations = {
        p01:"pet-walk", p02:"pet-walk", p03:"pet-walk", p04:"pet-walk",
        p05:"pet-jump", p06:"pet-run", p07:"pet-run", p08:"pet-run",
        p09:"pet-run", p10:"pet-fly", p11:"pet-fly", p12:"pet-swim",
        p13:"pet-swim", p14:"pet-slow", p15:"pet-crawl", p16:"pet-jump",
        p17:"pet-crawl", p18:"pet-crawl", p19:"pet-fly", p20:"pet-walk",
        p21:"pet-walk", p22:"pet-walk", p23:"pet-walk", p24:"pet-slow",
        p25:"pet-crawl"
    };
    return animations[itemId] || "pet-walk";
}

function animatedPetGraphic(item) {
    if (!item) return "";
    return `<span class="animated-pet ${petAnimationClass(item.id)}">${escape(item.icon)}</span>`;
}

function renderPets() {

    const pets = player.inventory.filter(entry =>

        getItemById(entry.itemId)?.category === "pets"

    );

    html(

        "petGarden",

        pets.map(entry => `

            <span class="pet-icon"
                style="animation:none; padding:10px 24px;"
                title="${escape(entry.name)}">
                ${animatedPetGraphic(getItemById(entry.itemId))}

            </span>

        `).join("")

        || "Your garden is waiting for animals!"

    );

    html(

        "petList",

        pets.map(entry => {

            const item = getItemById(entry.itemId);

            if (!item) return "";

            return `

                <div class="pet-card">

                    <div class="pet-icon">

                        ${item.icon}

                    </div>

                    <h2>

                        ${escape(

                            entry.name || item.name

                        )}

                    </h2>

                    <p>${escape(item.name)}</p>

                    <p>

                        ${escape(item.description)}

                    </p>

                    <small>

                        🏡 ${escape(

                            getRoomById(entry.room)?.name

                            || "Inventory"

                        )}

                    </small>

                    <button class="btn btn-secondary"

                        data-rename-pet="${escape(entry.uid)}">

                        Rename

                    </button>

                </div>

            `;

        }).join("") || emptyState(

            "You haven't got any pets yet.",

            "🐾"

        )

    );

    document.querySelectorAll("[data-rename-pet]")

        .forEach(button => {

            button.onclick = () => {

                if (!classActive) return;

                const entry = player.inventory.find(

                    e =>

                        e.uid === button.dataset.renamePet

                );

                if (!entry) return;

                const name = prompt(

                    "What is your pet's name?",

                    entry.name

                );

                if (name !== null) {

                    entry.name = name.trim().slice(0, 25);

                    saveGame();

                    renderPets();

                }

            };

        });

}


// ==================================================
// COLLECTIONS
// ==================================================

function renderCollections() {

    const stats = getStats();

    html("collectionStatistics", [

        statCard(

            "Collectibles",

            stats.collections

        ),

        statCard(

            "Different items",

            stats.uniqueCollections

        ),

        statCard(

            "Legendary items",

            stats.legendary

        ),

        statCard(

            "Collection value",

            stats.collectionValue + " 🪙"

        )

    ].join(""));

    const entries = player.inventory.filter(entry =>

        getItemById(entry.itemId)?.category

            === "collections"

    );

    html(

        "collectionShelves",

        entries.map(entry => {

            const item = getItemById(entry.itemId);

            if (!item) return "";

            return `

                <div class="collectible-card

                    ${escape(item.rarity)}">

                    <div class="collectible-icon">

                        ${item.icon}

                    </div>

                    <strong>

                        ${escape(item.name)}

                    </strong>

                    <span class="rarity

                        rarity-${escape(item.rarity)}">

                        ${escape(item.rarity)}

                    </span>

                    <small>

                        🪙 ${item.price}

                    </small>

                </div>

            `;

        }).join("") || emptyState(

            "Start your collection!",

            "💎"

        )

    );

}


// ==================================================
// NEW WARDROBE SYSTEM
// ==================================================

function renderWardrobe() {

    if (!player) return;

    player.character.outfit =

        player.character.outfit || {};

    const outfit = player.character.outfit;

    const fashion = player.inventory.filter(entry =>

        getItemById(entry.itemId)?.category === "fashion"

    );

    // Render current character.

    html(

        "wardrobeAvatar",

        avatarSVG(player.character)

    );

    // Render all purchased clothes.

    html(

        "wardrobeItems",

        fashion.map(entry => {

            const item = getItemById(entry.itemId);

            if (!item) return "";

            const equipped =

                outfit[item.slot] === entry.uid;

            // Create a preview wearing only this item.

            const previewCharacter = {

                ...player.character,

                outfit: {

                    [item.slot]: entry.uid

                }

            };

            return `

                <div class="inventory-card"

                    style="
                        display:flex;
                        flex-direction:column;
                        align-items:center;
                        border:2px solid ${

                            equipped

                                ? "#397D65"

                                : "#DFE7DF"

                        };

                        background:${

                            equipped

                                ? "#EDF7EB"

                                : "#FFFFFF"

                        };

                    ">

                    <div class="item-icon"

                        style="
                            width:100%;
                            height:185px;
                            overflow:hidden;
                            display:flex;
                            align-items:center;
                            justify-content:center;
                            background:#EDE5F5;
                            border-radius:14px;
                        ">

                        <div style="
                            width:115px;
                            max-width:100%;
                        ">

                            ${renderAvatar(

                                previewCharacter,

                                player.inventory

                            )}

                        </div>

                    </div>

                    <h3 style="margin-top:12px;">

                        ${escape(item.name)}

                    </h3>

                    <p style="
                        font-size:12px;
                        color:#74837B;
                        text-transform:capitalize;
                    ">

                        ${escape(item.slot)}

                    </p>

                    ${entry.colour ? `

                        <div style="
                            width:24px;
                            height:24px;
                            border-radius:50%;
                            border:2px solid #D5D5D5;
                            margin-bottom:12px;
                            background:${

                                safeColour(entry.colour)

                            };
                        "></div>

                    ` : ""}

                    ${equipped ? `

                        <span style="
                            color:#397D65;
                            font-size:12px;
                            font-weight:bold;
                            margin-bottom:8px;
                        ">

                            ✓ Currently wearing

                        </span>

                    ` : ""}

                    <button

                        class="btn ${

                            equipped

                                ? "btn-secondary"

                                : "btn-primary"

                        }"

                        data-wear="${escape(entry.uid)}"

                        style="
                            width:100%;
                            margin-top:auto;
                        ">

                        ${equipped

                            ? "Take off"

                            : "Wear"}

                    </button>

                </div>

            `;

        }).join("") || emptyState(

            "Buy new clothes in the Fashion Shop.",

            "👕"

        )

    );

    // Wear or remove an item.

    $("wardrobeItems")

        .querySelectorAll("[data-wear]")

        .forEach(button => {

            button.onclick = () => {

                if (!classActive) return;

                const entry = player.inventory.find(

                    e => e.uid === button.dataset.wear

                );

                if (!entry) return;

                const item = getItemById(entry.itemId);

                if (!item || !item.slot) return;

                const slot = item.slot;

                // Remove currently equipped item.

                if (outfit[slot] === entry.uid) {

                    delete outfit[slot];

                    toast(

                        "You have taken off your "

                        + item.name.toLowerCase()

                        + "."

                    );

                } else {

                    // A dress replaces top and bottom.

                    if (slot === "outfit") {

                        delete outfit.top;

                        delete outfit.bottom;

                    }

                    // Tops and trousers replace a dress.

                    if (

                        slot === "top"

                        || slot === "bottom"

                    ) {

                        delete outfit.outfit;

                    }

                    // Equip new item.

                    outfit[slot] = entry.uid;

                    toast(

                        "You are wearing your "

                        + item.name.toLowerCase()

                        + "!"

                    );

                }

                // Save and refresh all avatars.

                saveGame();

                refreshHeader();

                renderWardrobe();

            };

        });

    // Reset outfit button.

    const resetButton =

        document.createElement("button");

    resetButton.type = "button";

    resetButton.className = "btn btn-secondary";

    resetButton.textContent = "↩ Reset outfit";

    resetButton.style.marginTop = "15px";

    resetButton.style.width = "100%";

    resetButton.onclick = () => {

        if (!classActive) return;

        player.character.outfit = {};

        saveGame();

        refreshHeader();

        renderWardrobe();

        toast(

            "Your original outfit is back!"

        );

    };

    // Open fashion shop button.

    const shopButton =

        document.createElement("button");

    shopButton.type = "button";

    shopButton.className = "btn btn-primary";

    shopButton.textContent = "🛍️ Fashion Shop";

    shopButton.style.marginTop = "15px";

    shopButton.style.width = "100%";

    shopButton.onclick = () => {

        shopCategory = "fashion";

        openView("shop");

    };

    if (fashion.length) {

        $("wardrobeItems")

            .appendChild(resetButton);

    }

    $("wardrobeItems")

        .appendChild(shopButton);

}


// ==================================================
// END OF PART 3
// ==================================================

// ==================================================
// MY HOME ADVENTURE – GAME ENGINE
// PART 4 – ACHIEVEMENTS, PROFILE, SUMMARY AND CONTROLS
// ==================================================


// ==================================================
// ACHIEVEMENTS
// ==================================================

function checkAchievements() {

    if (!player) return;

    const stats = getStats();

    player.unlockedAchievements =
        player.unlockedAchievements || [];

    achievements.forEach(achievement => {

        const value = Number(
            stats[achievement.metric] || 0
        );

        if (

            !player.unlockedAchievements.includes(
                achievement.id
            )

            && value >= achievement.target

        ) {

            player.unlockedAchievements.push(
                achievement.id
            );

            toast(

                achievement.icon
                + " "
                + achievement.name,

                "reward"

            );

        }

    });

}

function achievementIcons() {

    return achievements.filter(achievement =>

        player.unlockedAchievements.includes(
            achievement.id
        )

    ).map(achievement => `

        <span

            title="${escape(achievement.name)}"

            style="
                display:inline-block;
                font-size:35px;
                margin:5px;
            ">

            ${achievement.icon}

        </span>

    `).join("") || "No achievements yet.";

}

function renderAchievements() {

    const count =
        player.unlockedAchievements.length;

    const percentage = achievements.length

        ? Math.round(

            count / achievements.length * 100

        )

        : 0;

    html(

        "achievementProgress",

        `

            <h2>

                ${count} / ${achievements.length}
                achievements

            </h2>

            <div style="
                width:100%;
                height:14px;
                background:#E2E9DF;
                border-radius:20px;
                overflow:hidden;
                margin-top:12px;
            ">

                <div style="
                    width:${percentage}%;
                    height:100%;
                    background:#397D65;
                    border-radius:20px;
                    transition:width .3s;
                "></div>

            </div>

            <p style="margin-top:8px;">

                ${percentage}% unlocked

            </p>

        `

    );

    html(

        "achievementList",

        achievements.map(achievement => {

            const unlocked =

                player.unlockedAchievements.includes(

                    achievement.id

                );

            return `

                <div class="achievement-card ${

                    unlocked

                        ? "unlocked"

                        : "locked"

                }">

                    <div class="achievement-icon"

                        style="

                            filter:${

                                unlocked

                                    ? "none"

                                    : "grayscale(1)"

                            };

                            opacity:${

                                unlocked

                                    ? "1"

                                    : ".45"

                            };

                        ">

                        ${achievement.icon}

                    </div>

                    <h3>

                        ${escape(achievement.name)}

                    </h3>

                    <p>

                        ${escape(achievement.description)}

                    </p>

                    <strong>

                        ${unlocked

                            ? "✓ Unlocked"

                            : "🔒 Locked"}

                    </strong>

                </div>

            `;

        }).join("")

    );

}


// ==================================================
// PLAYER PROFILE – STATISTICS
// ==================================================

function profileStats() {

    const stats = getStats();

    return [

        statCard(

            "Correct answers",

            player.correct

        ),

        statCard(

            "Incorrect answers",

            player.incorrect

        ),

        statCard(

            "Story accuracy",

            stats.accuracy + "%"

        ),

        statCard(

            "Have got",

            stats.havegotAccuracy + "%"

        ),

        statCard(

            "This / That",

            stats.demonstrativesAccuracy + "%"

        ),

        statCard(

            "Coins earned",

            player.earnedCoins

        ),

        statCard(

            "Coins spent",

            player.spentCoins

        ),

        statCard(

            "Coins left",

            player.coins

        ),

        statCard(

            "Pets",

            stats.pets

        ),

        statCard(

            "Collectibles",

            stats.collections

        ),

        statCard(

            "Furniture",

            stats.furniture

        ),

        statCard(

            "Best streak",

            player.bestStreak

        ),

        statCard(

            "Secret keys",

            player.keys + "/5"

        ),

        statCard(

            "Missions",

            player.completedMissions.length + "/6"

        ),

        statCard(

            "Achievements",

            player.unlockedAchievements.length

        )

    ].join("");

}


// ==================================================
// PLAYER PROFILE
// ==================================================

function renderProfile() {

    if (!player) return;

    html(

        "profileAvatar",

        avatarSVG(player.character)

    );

    text(

        "profilePlayerName",

        player.name

    );

    text(

        "profileTitle",

        getTitle().icon + " " + getTitle().name

    );

    text(

        "profileDescription",

        player.characterDescription

    );

    html(

        "profileHouse",

        houseSVG()

    );

    html(

        "profileStatistics",

        profileStats()

    );

    html(

        "profileAchievements",

        achievementIcons()

    );

}


// ==================================================
// CURRENT OUTFIT DESCRIPTION
// ==================================================

function currentOutfitDescription() {

    const outfit = player.character.outfit || {};

    const equipped = Object.values(outfit)

        .map(id =>

            player.inventory.find(

                entry => entry.uid === id

            )

        )

        .filter(Boolean);

    const sentences = [];

    equipped.forEach(entry => {

        const item = getItemById(entry.itemId);

        if (!item) return;

        const name = item.name.toLowerCase();

        const colour = entry.colour

            ? colourName(colours, entry.colour)

            : "";

        const description = [

            colour,

            name

        ].filter(Boolean).join(" ");

        const pluralNames = [

            "jeans",

            "trousers",

            "shorts",

            "trainers",

            "boots",

            "sandals",

            "shoes",

            "glasses",

            "sunglasses",

            "headphones"

        ];

        const plural = pluralNames.some(word =>

            name.includes(word)

        );

        if (plural) {

            sentences.push(

                `I'm wearing ${description}.`

            );

        } else {

            const article =

                /^[aeiou]/i.test(description)

                    ? "an"

                    : "a";

            sentences.push(

                `I'm wearing ${article} ${description}.`

            );

        }

    });

    return sentences.join("\n");

}


// ==================================================
// FINAL SUMMARY
// ==================================================

function renderSummary() {

    if (!player) return;

    const stats = getStats();

    html(

        "summaryAvatar",

        avatarSVG(player.character)

    );

    text(

        "summaryPlayerName",

        player.name

    );

    text(

        "summaryPlayerTitle",

        getTitle().icon + " " + getTitle().name

    );

    text(

        "summaryCharacterDescription",

        [

            player.characterDescription,

            currentOutfitDescription()

        ].filter(Boolean).join("\n\n")

    );

    html(

        "summaryHouse",

        houseSVG()

    );

    html(

        "summaryRooms",

        roomCards()

    );

    // PETS

    html(

        "summaryPets",

        player.inventory.filter(entry =>

            getItemById(entry.itemId)?.category

                === "pets"

        ).map(entry => {

            const item = getItemById(entry.itemId);

            if (!item) return "";

            return `

                <div class="pet-card">

                    <div class="pet-icon">

                        ${item.icon}

                    </div>

                    <strong>

                        ${escape(

                            entry.name || item.name

                        )}

                    </strong>

                    <p>

                        ${escape(item.name)}

                    </p>

                </div>

            `;

        }).join("")

        || "I haven't got any pets."

    );

    // COLLECTIONS

    html(

        "summaryCollections",

        player.inventory.filter(entry =>

            getItemById(entry.itemId)?.category

                === "collections"

        ).map(entry => {

            const item = getItemById(entry.itemId);

            if (!item) return "";

            return `

                <div class="collectible-card

                    ${escape(item.rarity)}">

                    <div class="collectible-icon">

                        ${item.icon}

                    </div>

                    <strong>

                        ${escape(item.name)}

                    </strong>

                    <span class="rarity

                        rarity-${escape(item.rarity)}">

                        ${escape(item.rarity)}

                    </span>

                </div>

            `;

        }).join("")

        || "I haven't got any collectibles."

    );

    // ACHIEVEMENTS

    html(

        "summaryAchievements",

        achievementIcons()

    );

    // STATISTICS

    html(

        "summaryStatistics",

        profileStats()

    );

    // PERSONAL SPEAKING CHALLENGE

    const pet = player.inventory.find(entry =>

        getItemById(entry.itemId)?.category

            === "pets"

    );

    const houseName =

        getHouseById(player.house.type)?.name

        || "house";

    const bedroomItems = player.inventory.filter(

        entry => entry.room === "bedroom"

    );

    const bedroomFurniture = bedroomItems

        .map(entry => getItemById(entry.itemId))

        .filter(Boolean)

        .slice(0, 5)

        .map(item => item.name.toLowerCase())

        .join(", ");

    html(

        "personalSpeakingPrompts",

        `

            <h3>

                Your personal speaking challenge

            </h3>

            <div style="
                line-height:1.9;
                padding:10px 0;
            ">

                <p>

                    <strong>

                        1. My character

                    </strong>

                </p>

                <p>

                    Describe your hair, eyes and clothes.

                </p>

                <p>

                    <em>

                        I've got ...

                        I'm wearing ...

                    </em>

                </p>

                <p>

                    <strong>

                        2. My house

                    </strong>

                </p>

                <p>

                    Describe your ${escape(houseName)}.

                </p>

                <p>

                    <em>

                        I've got a house.

                        My house is ...

                    </em>

                </p>

                <p>

                    <strong>

                        3. My bedroom

                    </strong>

                </p>

                <p>

                    What have you got in your bedroom?

                </p>

                ${bedroomFurniture ? `

                    <p>

                        Your vocabulary:

                        ${escape(bedroomFurniture)}

                    </p>

                ` : ""}

                <p>

                    <strong>

                        4. My pets

                    </strong>

                </p>

                <p>

                    How many pets have you got?

                </p>

                <p>

                    You've got ${stats.pets || 0} pets.

                </p>

                ${pet ? `

                    <p>

                        Describe your

                        ${escape(

                            getItemById(pet.itemId)

                                ?.name.toLowerCase()

                            || "pet"

                        )}

                        using HAS GOT.

                    </p>

                    <p>

                        <em>

                            It has got ...

                            It hasn't got ...

                        </em>

                    </p>

                ` : ""}

                <p>

                    <strong>

                        5. My collection

                    </strong>

                </p>

                <p>

                    Show your collection.

                    Use THIS, THAT, THESE and THOSE.

                </p>

                <p>

                    <em>

                        This is ...

                        These are ...

                        That is ...

                        Those are ...

                    </em>

                </p>

                <p>

                    <strong>

                        6. My favourite thing

                    </strong>

                </p>

                <p>

                    What is your favourite thing

                    in your house?

                </p>

                <p>

                    <strong>

                        7. My adventure

                    </strong>

                </p>

                <p>

                    How many coins and keys

                    have you got?

                </p>

            </div>

        `

    );

    $("speakingText").value =

        player.speakingText || "";

    text(

        "summaryStatus",

        player.submitted

            ? "✓ Previously submitted"

            : ""

    );

    showScreen("summaryScreen");

}


// ==================================================
// SUBMIT FINAL SUMMARY
// ==================================================

async function submitSummary() {

    if (!player || !classActive) return;

    const value = $("speakingText")
        .value.trim();

    const sentences = value.split(/[.!?]+/)

        .filter(sentence =>

            sentence.trim().length > 2

        );

    if (sentences.length < 3) {

        text(

            "summaryStatus",

            "Write at least three sentences first."

        );

        return;

    }

    player.speakingText = value;

    const previousSubmitted = player.submitted;

    player.submitted = true;

    $("submitSummaryBtn").disabled = true;

    text(

        "summaryStatus",

        "Submitting your world..."

    );

    try {

        const saved = await saveGame();

        if (!saved) {

            throw new Error(

                "Submission failed. Please try again."

            );

        }

        text(

            "summaryStatus",

            "✓ Your world has been submitted to your teacher!"

        );

        toast(

            "Your world is ready for the class village!",

            "reward"

        );

    } catch (error) {

        player.submitted = previousSubmitted;

        saveLocal();

        text(

            "summaryStatus",

            error.message

        );

    } finally {

        $("submitSummaryBtn").disabled = false;

    }

}


// ==================================================
// CLASS VOTING
// ==================================================

function renderVoting() {

    text(

        "votingInformation",

        "Class voting will be opened by your teacher."

    );

    // Voting remains disabled until secure
    // public profiles and database rules
    // are implemented.

    hide("votingNavBtn");

}


// ==================================================
// HOUSE EDITOR
// ==================================================

function renderHouseEditor() {

    if (!player) return;

    html(

        "editHousePreview",

        houseSVG()

    );

    colourPicker(

        "editHouseWallOptions",

        colours,

        player.house.wall,

        value => {

            if (!classActive) return;

            player.house.wall = value;

            renderHouseEditor();

            scheduleSave();

        }

    );

    colourPicker(

        "editHouseRoofOptions",

        colours,

        player.house.roof,

        value => {

            if (!classActive) return;

            player.house.roof = value;

            renderHouseEditor();

            scheduleSave();

        }

    );

}


// ==================================================
// EVENT LISTENERS – LOGIN
// ==================================================

click(

    "joinGameBtn",

    () => joinGame()

);

click(

    "continueGameBtn",

    () => joinGame(true)

);

$("classCode")?.addEventListener(

    "keydown",

    event => {

        if (event.key === "Enter") {

            event.preventDefault();

            $("playerName")?.focus();

        }

    }

);

$("playerName")?.addEventListener(

    "keydown",

    event => {

        if (event.key === "Enter") {

            event.preventDefault();

            if (!$("joinGameBtn").disabled) {

                joinGame();

            }

        }

    }

);


// ==================================================
// EVENT LISTENERS – CHARACTER
// ==================================================

click(

    "randomCharacterBtn",

    () => {

        if (player && classActive) {

            randomCharacter();

        }

    }

);

click(

    "confirmCharacterBtn",

    () => {

        if (player && classActive) {

            confirmCharacter();

        }

    }

);

$("characterGender")?.addEventListener(

    "change",

    event => {

        if (!player || !classActive) return;

        player.character.gender =

            event.target.value;

        renderCharacterCreator();

        scheduleSave();

    }

);

$("characterDescription")?.addEventListener(

    "input",

    event => {

        if (!player || !classActive) return;

        player.characterDescription =

            event.target.value;

        scheduleSave();

    }

);


// ==================================================
// EVENT LISTENERS – HOUSE AND STORY
// ==================================================

click(

    "confirmHouseBtn",

    () => {

        if (!player || !classActive) return;

        player.stage = "story";

        saveGame();

        showScreen("storyScreen");

    }

);

click(

    "beginStoryBtn",

    () => {

        if (!player || !classActive) return;

        player.stage = "game";

        saveGame();

        openDashboard("home");

    }

);


// ==================================================
// EVENT LISTENERS – NAVIGATION
// ==================================================

document.querySelectorAll(".nav-button")

    .forEach(button => {

        button.onclick = () => {

            if (!player || !classActive) return;

            openView(

                button.dataset.view

            );

        };

    });

click(

    "saveGameBtn",

    () => saveGame(true)

);


// ==================================================
// EVENT LISTENERS – QUESTIONS
// ==================================================

click(

    "checkAnswerBtn",

    checkAnswer

);

click(

    "nextQuestionBtn",

    nextQuestion

);

click(

    "resetWordsBtn",

    () => {

        if (

            answerChecked

            || !player?.challenge

        ) return;

        selectedWords = [];

        player.challenge.selectedWords = [];

        renderWordOrder();

    }

);

$("writtenAnswer")?.addEventListener(

    "input",

    event => {

        if (

            !player?.challenge

            || answerChecked

        ) return;

        player.challenge.draftAnswer =

            event.target.value;

    }

);

$("writtenAnswer")?.addEventListener(

    "keydown",

    event => {

        if (

            event.key === "Enter"

            && !answerChecked

        ) {

            event.preventDefault();

            checkAnswer();

        }

    }

);

click(

    "pauseChallengeBtn",

    () => {

        if (!player) return;

        saveGame();

        openDashboard("missions");

    }

);

click(

    "freePlayBtn",

    () => startMission(0, true)

);


// ==================================================
// EVENT LISTENERS – REWARDS
// ==================================================

click(

    "rewardShopBtn",

    () => openDashboard("shop")

);

click(

    "rewardHomeBtn",

    () => openDashboard("home")

);

click(

    "openTreasureBtn",

    openTreasure

);

click(

    "treasureSummaryBtn",

    renderSummary

);


// ==================================================
// EVENT LISTENERS – SHOP
// ==================================================

$("shopSearch")?.addEventListener(

    "input",

    () => {

        if (player) renderShop();

    }

);

$("shopSort")?.addEventListener(

    "change",

    () => {

        if (player) renderShop();

    }

);

click(

    "confirmPurchaseBtn",

    confirmPurchase

);

click(

    "adoptMoreBtn",

    () => {

        if (!player || !classActive) return;

        shopCategory = "pets";

        openView("shop");

    }

);


// ==================================================
// EVENT LISTENERS – HOUSE CUSTOMISATION
// ==================================================

click(

    "editHouseBtn",

    () => {

        if (!player || !classActive) return;

        renderHouseEditor();

        if (!$("houseEditModal").open) {

            $("houseEditModal").showModal();

        }

    }

);

click(

    "saveHouseChangesBtn",

    () => {

        if (!player) return;

        $("houseEditModal").close();

        saveGame();

        renderHome();

        toast("Your house has been saved!");

    }

);


// ==================================================
// TAP TO MOVE FURNITURE
// ==================================================

$("roomEditorCanvas")?.addEventListener(

    "click",

    event => {

        if (

            !player

            || !selectedRoomItem

            || !classActive

        ) return;

        if (

            event.target.closest("[data-placement]")

        ) return;

        const entry = player.inventory.find(

            item => item.uid === selectedRoomItem

        );

        if (!entry) return;

        const scene = $("roomEditorCanvas")

            .querySelector("[data-room-scene]");

        if (!scene) return;

        const rect = scene.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        entry.x = clamp(

            (

                event.clientX

                - rect.left

            ) / rect.width * 100,

            5,

            95

        );

        entry.y = clamp(

            (

                event.clientY

                - rect.top

            ) / rect.height * 100,

            5,

            95

        );

        renderRoomEditor();

        scheduleSave();

    }

);

click(

    "saveRoomBtn",

    () => {

        if (!player) return;

        $("roomModal").close();

        selectedRoomItem = null;

        saveGame();

        renderHome();

        toast("Your room has been saved!");

    }

);


// ==================================================
// EVENT LISTENERS – SUMMARY
// ==================================================

click(

    "showSummaryBtn",

    renderSummary

);

click(

    "submitSummaryBtn",

    submitSummary

);

click(

    "printSummaryBtn",

    () => window.print()

);

$("speakingText")?.addEventListener(

    "input",

    event => {

        if (!player || !classActive) return;

        player.speakingText =

            event.target.value;

        scheduleSave();

    }

);

click(

    "returnToGameBtn",

    () => {

        if (!player) return;

        player.speakingText =

            $("speakingText").value;

        saveGame();

        openDashboard("home");

    }

);


// ==================================================
// GENERAL MODAL CONTROLS
// ==================================================

document.querySelectorAll("[data-close]")

    .forEach(button => {

        button.onclick = () => {

            const modalId = button.dataset.close;

            const modal = $(modalId);

            if (modal?.open) {

                modal.close();

            }

            if (!player) return;

            if (modalId === "roomModal") {

                selectedRoomItem = null;

                saveGame();

                renderHome();

            }

            if (modalId === "houseEditModal") {

                saveGame();

                renderHome();

            }

            if (modalId === "purchaseModal") {

                purchaseItem = null;

            }

        };

    });

$("roomModal")?.addEventListener(

    "cancel",

    () => {

        if (!player) return;

        selectedRoomItem = null;

        saveGame();

        renderHome();

    }

);

$("houseEditModal")?.addEventListener(

    "cancel",

    () => {

        if (!player) return;

        saveGame();

        renderHome();

    }

);


// ==================================================
// ONLINE / OFFLINE STATUS
// ==================================================

window.addEventListener(

    "online",

    () => {

        text(

            "connectionStatus",

            "● Online"

        );

        if ($("connectionStatus")) {

            $("connectionStatus").className =

                "online";

        }

        if (player && classActive) {

            saveGame();

        }

    }

);

window.addEventListener(

    "offline",

    () => {

        text(

            "connectionStatus",

            "● Offline"

        );

        if ($("connectionStatus")) {

            $("connectionStatus").className =

                "offline";

        }

        if (player) {

            saveLocal();

        }

    }

);


// ==================================================
// SAVE BEFORE LEAVING THE PAGE
// ==================================================

window.addEventListener(

    "beforeunload",

    () => {

        if (player) {

            saveLocal();

        }

    }

);

document.addEventListener(

    "visibilitychange",

    () => {

        if (

            document.visibilityState === "hidden"

            && player

            && currentUser

        ) {

            saveLocal();

            if (classActive) {

                saveGame();

            }

        }

    }

);


// ==================================================
// START THE GAME
// ==================================================

hide("votingNavBtn");


// ==================================================
// MY HOME ADVENTURE
// PERMANENT STUDENT ACCOUNTS
// ==================================================

import {

    createUserWithEmailAndPassword,

    signInWithEmailAndPassword,

    signOut,

    setPersistence,

    browserSessionPersistence,

    EmailAuthProvider,

    linkWithCredential

} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {

    getDocFromServer

} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// ==================================================
// ACCOUNT SETTINGS
// ==================================================

const ACCOUNT_TEACHER_UID =
    "lpcTAUARUogHnhbiv39uaHUw8dM2";

let accountBusy = false;


// ==================================================
// CREATE INTERNAL ACCOUNT IDENTIFIER
// ==================================================

function normalizeNickname(name) {

    return name

        .trim()

        .normalize("NFKC")

        .toLowerCase()

        .replace(/\s+/g, " ");

}

async function studentAccountEmail(code, name) {

    const identifier =

        code.toUpperCase()

        + ":"

        + normalizeNickname(name);

    const bytes = new TextEncoder().encode(

        identifier

    );

    const hash = await crypto.subtle.digest(

        "SHA-256",

        bytes

    );

    const hex = Array.from(

        new Uint8Array(hash),

        byte => byte.toString(16).padStart(2, "0")

    ).join("");

    return "student-" + hex.slice(0, 48)

        + "@myhomeadventure.invalid";

}


// ==================================================
// ACCOUNT FORM VALIDATION
// ==================================================

function readAccountForm() {

    const code = $("classCode")

        .value.trim().toUpperCase();

    const name = $("playerName")

        .value.trim();

    const password = $("playerPassword").value;

    if (!/^[A-Z0-9-]{3,20}$/.test(code)) {

        throw new Error(

            "Enter a valid class code."

        );

    }

    if (name.length < 1 || name.length > 30) {

        throw new Error(

            "Enter your nickname."

        );

    }

    if (password.length < 8) {

        throw new Error(

            "Your password must have at least 8 characters."

        );

    }

    if (password.length > 64) {

        throw new Error(

            "Your password is too long."

        );

    }

    return {

        code,

        name,

        password

    };

}


// ==================================================
// ACCOUNT BUTTONS
// ==================================================

function setAccountBusy(value) {

    accountBusy = value;

    [

        "joinGameBtn",

        "continueGameBtn",

        "secureExistingAccountBtn",

        "studentLogoutBtn"

    ].forEach(id => {

        if ($(id)) {

            $(id).disabled = value;

        }

    });

}


// ==================================================
// FRIENDLY LOGIN ERROR MESSAGES
// ==================================================

function accountError(error) {

    const messages = {

        "auth/email-already-in-use":

            "This nickname is already registered. Use Continue my adventure or choose another nickname.",

        "auth/invalid-credential":

            "Incorrect nickname, class code or password.",

        "auth/user-not-found":

            "No matching account found.",

        "auth/wrong-password":

            "Incorrect password.",

        "auth/weak-password":

            "Choose a stronger password.",

        "auth/too-many-requests":

            "Too many attempts. Try again later.",

        "auth/network-request-failed":

            "Connection failed. Check your internet connection.",

        "auth/operation-not-allowed":

            "Password accounts are not enabled in Firebase.",

        "auth/credential-already-in-use":

            "This nickname already belongs to another account.",

        "permission-denied":

            "Access denied. Check the class code and contact your teacher."

    };

    return messages[error.code]

        || error.message

        || "Something went wrong.";

}


// ==================================================
// PASSWORD AND PRIVACY
// ==================================================

function clearPassword() {

    $("playerPassword").value = "";

    $("playerPassword").type = "password";

    if ($("togglePasswordBtn")) {

        $("togglePasswordBtn").textContent = "👁️";

        $("togglePasswordBtn").setAttribute(

            "aria-label",

            "Show password"

        );

    }

}

function removeLocalPlayerCopy(userId, classCode) {

    if (!userId || !classCode) return;

    try {

        localStorage.removeItem(

            `mha-${classCode}-${userId}`

        );

    } catch (error) {

        console.warn(error);

    }

}


// ==================================================
// LOCAL SAVE – SHARED TABLET PROTECTION
// ==================================================

const previousSaveLocal = saveLocal;

saveLocal = function() {

    if (!player || !currentUser) return;

    // Legacy anonymous accounts keep their existing
    // local backup until account migration.

    if (currentUser.isAnonymous) {

        previousSaveLocal();

        return;

    }

    // Permanent accounts save their progress in Firebase.
    // Do not store personal game data on shared tablets.

    removeLocalPlayerCopy(

        currentUser.uid,

        player.classCode

    );

    try {

        localStorage.setItem(

            "mha-last-class",

            player.classCode

        );

    } catch (error) {

        console.warn(error);

    }

};


// ==================================================
// RESET ACTIVE GAME SESSION
// ==================================================

function resetAccountSession() {

    clearTimeout(saveTimer);

    if (classUnsubscribe) {

        classUnsubscribe();

        classUnsubscribe = null;

    }

    player = null;

    currentUser = null;

    currentClass = null;

    classActive = false;

    currentView = "home";

    editingRoom = null;

    selectedRoomItem = null;

    purchaseItem = null;

    currentQuestion = null;

    answerChecked = false;

}


// ==================================================
// LOAD A PLAYER FROM FIREBASE
// ==================================================

async function loadStudentAdventure(

    code,

    name,

    createNew = false

) {

    currentUser = auth.currentUser;

    if (!currentUser) {

        throw new Error(

            "You are not signed in."

        );

    }

    if (currentUser.uid === ACCOUNT_TEACHER_UID) {

        throw new Error(

            "Please use a separate browser for the teacher account."

        );

    }

    const classSnapshot = await getDocFromServer(

        doc(db, "classes", code)

    );

    if (!classSnapshot.exists()) {

        throw new Error("Class not found.");

    }

    currentClass = classSnapshot.data();

    if (currentClass.active !== true) {

        throw new Error(

            "Your teacher has closed this class."

        );

    }

    const reference = doc(

        db,

        "classes",

        code,

        "players",

        currentUser.uid

    );

    const existing = await getDocFromServer(reference);

    classActive = true;

    if (existing.exists()) {

        player = restorePlayer(existing.data());

    } else {

        if (!createNew) {

            throw new Error(

                "No saved adventure found in this class."

            );

        }

        player = createPlayer(name, code);

        const saved = await saveGame();

        if (!saved) {

            throw new Error(

                "Your adventure could not be saved."

            );

        }

    }

    watchClass();

    clearPassword();

    show("studentLogoutBtn");

    hide("secureExistingAccountBtn");

    text("connectionStatus", "● Connected");

    toast(

        "Welcome, " + player.name + "!"

    );

    if (player.stage === "character") {

        $("characterDescription").value =

            player.characterDescription || "";

        renderCharacterCreator();

        showScreen("characterScreen");

    } else if (player.stage === "house") {

        renderHouseSelection();

        showScreen("houseSelectionScreen");

    } else if (player.stage === "story") {

        showScreen("storyScreen");

    } else {

        openDashboard("home");

    }

}


// ==================================================
// REGISTER OR LOG IN
// ==================================================

joinGame = async function(resume = false) {

    if (accountBusy) return;

    text("loginError", "");

    setAccountBusy(true);

    let signedInForAttempt = false;

    try {

        const {

            code,

            name,

            password

        } = readAccountForm();

        const email = await studentAccountEmail(

            code,

            name

        );

        const existingUser = auth.currentUser;

        if (

            existingUser

            && existingUser.uid === ACCOUNT_TEACHER_UID

        ) {

            throw new Error(

                "The teacher is signed in. Use a separate browser."

            );

        }

        // Preserve existing anonymous adventures.

        if (existingUser?.isAnonymous) {

            const existing = await getDocFromServer(

                doc(

                    db,

                    "classes",

                    code,

                    "players",

                    existingUser.uid

                )

            );

            if (existing.exists()) {

                show("secureExistingAccountBtn");

                throw new Error(

                    "You have an existing adventure. Use Secure my existing adventure to keep your progress."

                );

            }

            if (!confirm(

                "Leave the old guest account and continue? Any adventure in another class must be secured first."

            )) {

                return;

            }

            await signOut(auth);

        } else if (existingUser) {

            await signOut(auth);

        }

        // Keep the new account only for this browser session.

        await setPersistence(

            auth,

            browserSessionPersistence

        );

        if (resume) {

            await signInWithEmailAndPassword(

                auth,

                email,

                password

            );

        } else {

            await createUserWithEmailAndPassword(

                auth,

                email,

                password

            );

        }

        signedInForAttempt = true;

        // Registration can create the first adventure.
        // Login normally loads the existing adventure.

        await loadStudentAdventure(

            code,

            name,

            !resume

        );

    } catch (error) {

        console.error(error);

        if (signedInForAttempt) {

            await saveQueue.catch(() => {});

            resetAccountSession();

            await signOut(auth).catch(console.error);

        }

        clearPassword();

        text(

            "loginError",

            accountError(error)

        );

    } finally {

        setAccountBusy(false);

    }

};


// ==================================================
// MIGRATE ANONYMOUS ACCOUNT
// ==================================================

async function secureExistingAdventure() {

    if (accountBusy) return;

    setAccountBusy(true);

    text("loginError", "");

    try {

        const user = auth.currentUser;

        if (!user || !user.isAnonymous) {

            throw new Error(

                "No existing guest account found."

            );

        }

        const {

            code,

            name,

            password

        } = readAccountForm();

        const classSnapshot = await getDocFromServer(

            doc(db, "classes", code)

        );

        if (

            !classSnapshot.exists()

            || classSnapshot.data().active !== true

        ) {

            throw new Error(

                "Class not found or closed."

            );

        }

        const reference = doc(

            db,

            "classes",

            code,

            "players",

            user.uid

        );

        const existing = await getDocFromServer(

            reference

        );

        if (!existing.exists()) {

            throw new Error(

                "No existing adventure found in this class."

            );

        }

        if (

            normalizeNickname(name)

            !== normalizeNickname(existing.data().name)

        ) {

            throw new Error(

                "Enter the nickname of your original adventure."

            );

        }

        const email = await studentAccountEmail(

            code,

            name

        );

        const credential =

            EmailAuthProvider.credential(

                email,

                password

            );

        const oldUid = user.uid;

        const result = await linkWithCredential(

            user,

            credential

        );

        currentUser = result.user;

        if (currentUser.uid !== oldUid) {

            throw new Error(

                "Account identity could not be preserved."

            );

        }

        await currentUser.getIdToken(true);

        await setPersistence(

            auth,

            browserSessionPersistence

        );

        await loadStudentAdventure(

            code,

            name,

            false

        );

        removeLocalPlayerCopy(

            oldUid,

            code

        );

        toast(

            "Your adventure is now protected by your password!"

        );

    } catch (error) {

        console.error(error);

        clearPassword();

        text(

            "loginError",

            accountError(error)

        );

    } finally {

        setAccountBusy(false);

    }

}


// ==================================================
// STUDENT LOGOUT
// ==================================================

async function logoutStudent() {

    if (accountBusy) return;

    if (!confirm(

        "Save your adventure and log out?"

    )) {

        return;

    }

    setAccountBusy(true);

    try {

        clearTimeout(saveTimer);

        // Temporarily block interaction with the game
        // while the final save is being completed.

        const previousPointerEvents =

            document.body.style.pointerEvents;

        document.body.style.pointerEvents = "none";

        try {

            if (player && classActive) {

                const saved = await saveGame();

                if (!saved) {

                    throw new Error(

                        "Your game could not be saved. Check your connection before logging out."

                    );

                }

            } else if (player) {

                if (!confirm(

                    "The class is closed. Unsaved changes cannot be saved. Log out anyway?"

                )) {

                    return;

                }

            }

            await saveQueue;

            clearTimeout(saveTimer);

            if (player && currentUser) {

                removeLocalPlayerCopy(

                    currentUser.uid,

                    player.classCode

                );

            }

            resetAccountSession();

            await signOut(auth);

            clearPassword();

            $("playerName").value = "";

            // Reload to remove the previous student's
            // information from the visible interface.

            window.location.reload();

        } finally {

            document.body.style.pointerEvents =

                previousPointerEvents;

        }

    } catch (error) {

        console.error(error);

        alert(accountError(error));

    } finally {

        setAccountBusy(false);

    }

}


// ==================================================
// NEW INITIALIZATION
// ==================================================

initialize = async function() {

    try {

        const user = await new Promise(

            (resolve, reject) => {

                const unsubscribe = onAuthStateChanged(

                    auth,

                    user => {

                        unsubscribe();

                        resolve(user);

                    },

                    reject

                );

            }

        );

        currentUser = user;

        const lastClass = localStorage.getItem(

            "mha-last-class"

        );

        if (lastClass) {

            $("classCode").value = lastClass;

        }

        if (

            user

            && user.uid === ACCOUNT_TEACHER_UID

        ) {

            text(

                "loginError",

                "The teacher is signed in. Open the student game in a separate browser."

            );

        } else if (user?.isAnonymous) {

            show("secureExistingAccountBtn");

            if (lastClass) {

                try {

                    const snapshot =

                        await getDocFromServer(

                            doc(

                                db,

                                "classes",

                                lastClass,

                                "players",

                                user.uid

                            )

                        );

                    if (snapshot.exists()) {

                        $("playerName").value =

                            snapshot.data().name || "";

                    }

                } catch (error) {

                    console.warn(error);

                }

            }

        } else if (user) {

            // Refreshing the page returns to the login form
            // instead of exposing an old game session.

            await signOut(auth);

            currentUser = null;

        }

        text(

            "connectionStatus",

            "● Ready"

        );

        show("continueGameBtn");

        hide("studentLogoutBtn");

    } catch (error) {

        console.error(error);

        text(

            "connectionStatus",

            "Connection problem"

        );

        text(

            "loginError",

            accountError(error)

        );

    } finally {

        hide("loadingScreen");

        showScreen("welcomeScreen");

    }

};


// ==================================================
// NEW ACCOUNT EVENT LISTENERS
// ==================================================

click(

    "secureExistingAccountBtn",

    secureExistingAdventure

);

click(

    "studentLogoutBtn",

    logoutStudent

);


// Enter in nickname field moves to password,
// instead of accidentally registering an account.

$("playerName")?.addEventListener(

    "keydown",

    event => {

        if (event.key === "Enter") {

            event.preventDefault();

            event.stopImmediatePropagation();

            $("playerPassword").focus();

        }

    },

    true

);


// Enter in password field attempts login.
// New registration requires the explicit button.

$("playerPassword")?.addEventListener(

    "keydown",

    event => {

        if (event.key === "Enter") {

            event.preventDefault();

            joinGame(true);

        }

    }

);


// ==================================================
// START THE UPDATED GAME
// ==================================================

hide("votingNavBtn");

initialize();


// ==================================================
// END OF STUDENT ACCOUNT SYSTEM
// ==================================================


// ==================================================
// END OF PART 4
// END OF MY HOME ADVENTURE – GAME ENGINE
// ==================================================
