
// ==================================================
// MY HOME ADVENTURE – ITEM DATABASE
// ==================================================

export const shopCategories = [
    { id: "furniture", name: "Furniture Shop", icon: "🛋️" },
    { id: "decorations", name: "Decoration Shop", icon: "🪴" },
    { id: "pets", name: "Pet Rescue Centre", icon: "🐾" },
    { id: "collections", name: "Collector's Shop", icon: "💎" },
    { id: "garden", name: "Garden Centre", icon: "🌳" },
    { id: "fashion", name: "Fashion Shop", icon: "👕" }
];

// ==================================================
// AVAILABLE COLOURS
// ==================================================

export const colours = [
    { name: "White", value: "#FFFFFF" },
    { name: "Black", value: "#34343D" },
    { name: "Grey", value: "#A0A0A0" },
    { name: "Brown", value: "#996633" },
    { name: "Beige", value: "#E8D5B5" },
    { name: "Red", value: "#EF5350" },
    { name: "Orange", value: "#FFA726" },
    { name: "Yellow", value: "#FDD835" },
    { name: "Green", value: "#66BB6A" },
    { name: "Blue", value: "#42A5F5" },
    { name: "Pink", value: "#EC80AE" },
    { name: "Purple", value: "#AB78DC" },
    { name: "Turquoise", value: "#26C6B9" }
];

// ==================================================
// HOUSE TYPES – FREE STARTING HOUSES
// ==================================================

export const houseTypes = [
    {
        id: "modern",
        name: "Modern House",
        icon: "🏠",
        wall: "#EAEAEA",
        roof: "#455A64",
        price: 0
    },
    {
        id: "country",
        name: "Country House",
        icon: "🏡",
        wall: "#F4D8A5",
        roof: "#A64F38",
        price: 0
    },
    {
        id: "forest",
        name: "Forest House",
        icon: "🛖",
        wall: "#B98B61",
        roof: "#416B45",
        price: 0
    },
    {
        id: "family",
        name: "Family House",
        icon: "🏘️",
        wall: "#F1D5DC",
        roof: "#8863A8",
        price: 0
    },
    {
        id: "beach",
        name: "Beach House",
        icon: "🏠",
        wall: "#C1E8F0",
        roof: "#468DB4",
        price: 0
    },
    {
        id: "fairytale",
        name: "Fairy-tale House",
        icon: "🏡",
        wall: "#E8D5F5",
        roof: "#C66A99",
        price: 0
    }
];

// ==================================================
// ROOMS
// ==================================================

export const rooms = [
    {
        id: "bedroom",
        name: "Bedroom",
        icon: "🛏️",
        wall: "#DCD9FA",
        floor: "#C6A27D"
    },
    {
        id: "livingroom",
        name: "Living room",
        icon: "🛋️",
        wall: "#FFE6C7",
        floor: "#B99370"
    },
    {
        id: "kitchen",
        name: "Kitchen",
        icon: "🍳",
        wall: "#D9EFE5",
        floor: "#DDDDDD"
    },
    {
        id: "bathroom",
        name: "Bathroom",
        icon: "🛁",
        wall: "#D4EAF9",
        floor: "#A9CFDF"
    },
    {
        id: "collectionroom",
        name: "Collection room",
        icon: "🏆",
        wall: "#F3DFB3",
        floor: "#BD9874"
    },
    {
        id: "garden",
        name: "Garden",
        icon: "🌳",
        wall: "#CDE9FA",
        floor: "#8EC978"
    },
    {
        id: "attic",
        name: "Secret attic",
        icon: "🔑",
        wall: "#BB9673",
        floor: "#99704D"
    }
];

// ==================================================
// SHOP ITEMS
// ==================================================

export const items = [

    // ==================================================
    // FURNITURE – 35 ITEMS
    // ==================================================

    { id: "f01", category: "furniture", name: "Single bed", icon: "🛏️", price: 80, colourable: true },
    { id: "f02", category: "furniture", name: "Double bed", icon: "🛏️", price: 140, colourable: true },
    { id: "f03", category: "furniture", name: "Luxury bed", icon: "🛏️", price: 220, colourable: true },
    { id: "f04", category: "furniture", name: "Chair", icon: "🪑", price: 30, colourable: true },
    { id: "f05", category: "furniture", name: "Armchair", icon: "🛋️", price: 75, colourable: true },
    { id: "f06", category: "furniture", name: "Small sofa", icon: "🛋️", price: 100, colourable: true },
    { id: "f07", category: "furniture", name: "Luxury sofa", icon: "🛋️", price: 180, colourable: true },
    { id: "f08", category: "furniture", name: "Desk", icon: "🪑", price: 65, colourable: true },
    { id: "f09", category: "furniture", name: "Dining table", icon: "🍽️", price: 90, colourable: true },
    { id: "f10", category: "furniture", name: "Coffee table", icon: "🪵", price: 50, colourable: true },
    { id: "f11", category: "furniture", name: "Wardrobe", icon: "🚪", price: 100, colourable: true },
    { id: "f12", category: "furniture", name: "Large wardrobe", icon: "🚪", price: 160, colourable: true },
    { id: "f13", category: "furniture", name: "Shelf", icon: "📚", price: 35, colourable: true },
    { id: "f14", category: "furniture", name: "Bookcase", icon: "📚", price: 80, colourable: true },
    { id: "f15", category: "furniture", name: "Small lamp", icon: "💡", price: 25, colourable: true },
    { id: "f16", category: "furniture", name: "Floor lamp", icon: "💡", price: 50, colourable: true },
    { id: "f17", category: "furniture", name: "TV", icon: "📺", price: 130, colourable: false },
    { id: "f18", category: "furniture", name: "Big TV", icon: "📺", price: 240, colourable: false },
    { id: "f19", category: "furniture", name: "Laptop", icon: "💻", price: 150, colourable: true },
    { id: "f20", category: "furniture", name: "Computer", icon: "🖥️", price: 220, colourable: false },
    { id: "f21", category: "furniture", name: "Gaming computer", icon: "🖥️", price: 350, colourable: true },
    { id: "f22", category: "furniture", name: "Fridge", icon: "🧊", price: 110, colourable: true },
    { id: "f23", category: "furniture", name: "Cooker", icon: "🍳", price: 100, colourable: true },
    { id: "f24", category: "furniture", name: "Kitchen cupboard", icon: "🗄️", price: 75, colourable: true },
    { id: "f25", category: "furniture", name: "Microwave", icon: "🍲", price: 65, colourable: false },
    { id: "f26", category: "furniture", name: "Bath", icon: "🛁", price: 120, colourable: true },
    { id: "f27", category: "furniture", name: "Shower", icon: "🚿", price: 100, colourable: false },
    { id: "f28", category: "furniture", name: "Toilet", icon: "🚽", price: 60, colourable: false },
    { id: "f29", category: "furniture", name: "Mirror", icon: "🪞", price: 35, colourable: true },
    { id: "f30", category: "furniture", name: "Storage box", icon: "📦", price: 20, colourable: true },
    { id: "f31", category: "furniture", name: "Bedside table", icon: "🗄️", price: 40, colourable: true },
    { id: "f32", category: "furniture", name: "Piano", icon: "🎹", price: 280, colourable: true },
    { id: "f33", category: "furniture", name: "Fireplace", icon: "🔥", price: 140, colourable: false },
    { id: "f34", category: "furniture", name: "Aquarium", icon: "🐠", price: 100, colourable: false },
    { id: "f35", category: "furniture", name: "Washing machine", icon: "🫧", price: 110, colourable: false },

    // ==================================================
    // DECORATIONS – 25 ITEMS
    // ==================================================

    { id: "d01", category: "decorations", name: "Small rug", icon: "🟫", price: 20, colourable: true },
    { id: "d02", category: "decorations", name: "Large rug", icon: "🟫", price: 45, colourable: true },
    { id: "d03", category: "decorations", name: "Round rug", icon: "🔵", price: 35, colourable: true },
    { id: "d04", category: "decorations", name: "Small plant", icon: "🪴", price: 15, colourable: true },
    { id: "d05", category: "decorations", name: "Large plant", icon: "🪴", price: 35, colourable: true },
    { id: "d06", category: "decorations", name: "Cactus", icon: "🌵", price: 25, colourable: false },
    { id: "d07", category: "decorations", name: "Flowers", icon: "💐", price: 20, colourable: true },
    { id: "d08", category: "decorations", name: "Flower vase", icon: "🏺", price: 25, colourable: true },
    { id: "d09", category: "decorations", name: "Animal poster", icon: "🐾", price: 20, colourable: false },
    { id: "d10", category: "decorations", name: "Space poster", icon: "🌌", price: 30, colourable: false },
    { id: "d11", category: "decorations", name: "Football poster", icon: "⚽", price: 25, colourable: false },
    { id: "d12", category: "decorations", name: "Music poster", icon: "🎵", price: 25, colourable: false },
    { id: "d13", category: "decorations", name: "Painting", icon: "🖼️", price: 50, colourable: false },
    { id: "d14", category: "decorations", name: "Clock", icon: "🕐", price: 25, colourable: true },
    { id: "d15", category: "decorations", name: "Curtains", icon: "🪟", price: 40, colourable: true },
    { id: "d16", category: "decorations", name: "Cushion", icon: "🟪", price: 15, colourable: true },
    { id: "d17", category: "decorations", name: "Teddy bear", icon: "🧸", price: 35, colourable: true },
    { id: "d18", category: "decorations", name: "Candle", icon: "🕯️", price: 15, colourable: true },
    { id: "d19", category: "decorations", name: "Fairy lights", icon: "✨", price: 50, colourable: true },
    { id: "d20", category: "decorations", name: "Globe", icon: "🌍", price: 35, colourable: false },
    { id: "d21", category: "decorations", name: "Guitar", icon: "🎸", price: 80, colourable: true },
    { id: "d22", category: "decorations", name: "Basket", icon: "🧺", price: 20, colourable: true },
    { id: "d23", category: "decorations", name: "Books", icon: "📚", price: 25, colourable: false },
    { id: "d24", category: "decorations", name: "Radio", icon: "📻", price: 45, colourable: true },
    { id: "d25", category: "decorations", name: "Disco ball", icon: "🪩", price: 85, colourable: false },

    // ==================================================
    // PETS – 25 ANIMALS
    // ==================================================

    { id: "p01", category: "pets", name: "Dog", icon: "🐕", price: 130, description: "It's got four legs and a tail.", colourable: true },
    { id: "p02", category: "pets", name: "Puppy", icon: "🐶", price: 160, description: "It's a young dog.", colourable: true },
    { id: "p03", category: "pets", name: "Cat", icon: "🐈", price: 100, description: "It's got four legs and whiskers.", colourable: true },
    { id: "p04", category: "pets", name: "Black cat", icon: "🐈‍⬛", price: 120, description: "It's got black fur.", colourable: false },
    { id: "p05", category: "pets", name: "Rabbit", icon: "🐇", price: 70, description: "It's got long ears.", colourable: true },
    { id: "p06", category: "pets", name: "Hamster", icon: "🐹", price: 45, description: "It's small and it's got short legs.", colourable: true },
    { id: "p07", category: "pets", name: "Guinea pig", icon: "🐹", price: 60, description: "It's got short legs and small ears.", colourable: true },
    { id: "p08", category: "pets", name: "Mouse", icon: "🐁", price: 35, description: "It's got small ears and a long tail.", colourable: true },
    { id: "p09", category: "pets", name: "Rat", icon: "🐀", price: 40, description: "It's got a long tail.", colourable: true },
    { id: "p10", category: "pets", name: "Parrot", icon: "🦜", price: 100, description: "It's got colourful wings.", colourable: true },
    { id: "p11", category: "pets", name: "Canary", icon: "🐤", price: 65, description: "It's a small bird. It's got wings.", colourable: true },
    { id: "p12", category: "pets", name: "Goldfish", icon: "🐠", price: 35, description: "It lives in water.", colourable: false },
    { id: "p13", category: "pets", name: "Tropical fish", icon: "🐟", price: 50, description: "It's a colourful fish.", colourable: true },
    { id: "p14", category: "pets", name: "Turtle", icon: "🐢", price: 80, description: "It's got a hard shell.", colourable: false },
    { id: "p15", category: "pets", name: "Snake", icon: "🐍", price: 85, description: "It hasn't got legs.", colourable: true },
    { id: "p16", category: "pets", name: "Frog", icon: "🐸", price: 45, description: "It's got four legs. It can jump.", colourable: true },
    { id: "p17", category: "pets", name: "Iguana", icon: "🦎", price: 110, description: "It's got a long tail and four legs.", colourable: true },
    { id: "p18", category: "pets", name: "Gecko", icon: "🦎", price: 95, description: "It's a small lizard.", colourable: true },
    { id: "p19", category: "pets", name: "Budgie", icon: "🐦", price: 70, description: "It's a small colourful bird.", colourable: true },
    { id: "p20", category: "pets", name: "Duck", icon: "🦆", price: 90, description: "It's got wings and two feet.", colourable: false },
    { id: "p21", category: "pets", name: "Chicken", icon: "🐔", price: 75, description: "It's got two legs and wings.", colourable: true },
    { id: "p22", category: "pets", name: "Mini pig", icon: "🐖", price: 140, description: "It's got a pink nose.", colourable: true },
    { id: "p23", category: "pets", name: "Pony", icon: "🐴", price: 280, description: "It's a small horse.", colourable: true },
    { id: "p24", category: "pets", name: "Snail", icon: "🐌", price: 20, description: "It's got a shell and no legs.", colourable: false },
    { id: "p25", category: "pets", name: "Hermit crab", icon: "🦀", price: 55, description: "It's got claws and carries a shell.", colourable: false },

    // ==================================================
    // COLLECTIONS – 40 ITEMS
    // ==================================================

    { id: "c01", category: "collections", name: "Dinosaur sticker", icon: "🦖", price: 20, rarity: "common" },
    { id: "c02", category: "collections", name: "Star sticker", icon: "⭐", price: 15, rarity: "common" },
    { id: "c03", category: "collections", name: "Rainbow sticker", icon: "🌈", price: 20, rarity: "common" },
    { id: "c04", category: "collections", name: "Football card", icon: "⚽", price: 30, rarity: "common" },
    { id: "c05", category: "collections", name: "Golden football card", icon: "⚽", price: 150, rarity: "epic" },
    { id: "c06", category: "collections", name: "Silver football card", icon: "⚽", price: 75, rarity: "rare" },
    { id: "c07", category: "collections", name: "Ammonite fossil", icon: "🐚", price: 70, rarity: "rare" },
    { id: "c08", category: "collections", name: "Dinosaur tooth", icon: "🦷", price: 130, rarity: "epic" },
    { id: "c09", category: "collections", name: "Dinosaur egg fossil", icon: "🥚", price: 280, rarity: "legendary" },
    { id: "c10", category: "collections", name: "T-Rex figure", icon: "🦖", price: 85, rarity: "rare" },
    { id: "c11", category: "collections", name: "Long-neck dinosaur", icon: "🦕", price: 65, rarity: "rare" },
    { id: "c12", category: "collections", name: "Golden dinosaur", icon: "🦖", price: 250, rarity: "legendary" },
    { id: "c13", category: "collections", name: "Superhero figure", icon: "🦸", price: 70, rarity: "rare" },
    { id: "c14", category: "collections", name: "Supervillain figure", icon: "🦹", price: 80, rarity: "rare" },
    { id: "c15", category: "collections", name: "Robot figure", icon: "🤖", price: 65, rarity: "rare" },
    { id: "c16", category: "collections", name: "Astronaut figure", icon: "🧑‍🚀", price: 85, rarity: "rare" },
    { id: "c17", category: "collections", name: "Dragon figure", icon: "🐉", price: 150, rarity: "epic" },
    { id: "c18", category: "collections", name: "Golden dragon", icon: "🐉", price: 300, rarity: "legendary" },
    { id: "c19", category: "collections", name: "Animal comic", icon: "📕", price: 25, rarity: "common" },
    { id: "c20", category: "collections", name: "Adventure comic", icon: "📘", price: 35, rarity: "common" },
    { id: "c21", category: "collections", name: "Space comic", icon: "📗", price: 45, rarity: "common" },
    { id: "c22", category: "collections", name: "Rare comic", icon: "📙", price: 120, rarity: "epic" },
    { id: "c23", category: "collections", name: "First edition comic", icon: "📖", price: 250, rarity: "legendary" },
    { id: "c24", category: "collections", name: "Animal magazine", icon: "📰", price: 20, rarity: "common" },
    { id: "c25", category: "collections", name: "Science magazine", icon: "📖", price: 30, rarity: "common" },
    { id: "c26", category: "collections", name: "Smile badge", icon: "😊", price: 15, rarity: "common" },
    { id: "c27", category: "collections", name: "Star badge", icon: "🌟", price: 25, rarity: "common" },
    { id: "c28", category: "collections", name: "Golden badge", icon: "🏅", price: 100, rarity: "epic" },
    { id: "c29", category: "collections", name: "Animal key ring", icon: "🔑", price: 20, rarity: "common" },
    { id: "c30", category: "collections", name: "Heart key ring", icon: "❤️", price: 25, rarity: "common" },
    { id: "c31", category: "collections", name: "Crystal key ring", icon: "💎", price: 95, rarity: "rare" },
    { id: "c32", category: "collections", name: "City magnet", icon: "🧲", price: 20, rarity: "common" },
    { id: "c33", category: "collections", name: "Animal magnet", icon: "🧲", price: 25, rarity: "common" },
    { id: "c34", category: "collections", name: "Toy car", icon: "🚗", price: 50, rarity: "common" },
    { id: "c35", category: "collections", name: "Racing car model", icon: "🏎️", price: 100, rarity: "rare" },
    { id: "c36", category: "collections", name: "Model rocket", icon: "🚀", price: 100, rarity: "rare" },
    { id: "c37", category: "collections", name: "Moon rock", icon: "🌑", price: 300, rarity: "legendary" },
    { id: "c38", category: "collections", name: "Purple crystal", icon: "🔮", price: 120, rarity: "epic" },
    { id: "c39", category: "collections", name: "Diamond", icon: "💎", price: 350, rarity: "legendary" },
    { id: "c40", category: "collections", name: "Golden crown", icon: "👑", price: 400, rarity: "legendary" },

    // ==================================================
    // GARDEN – 25 ITEMS
    // ==================================================

    { id: "g01", category: "garden", name: "Small tree", icon: "🌳", price: 35, colourable: false },
    { id: "g02", category: "garden", name: "Big tree", icon: "🌳", price: 70, colourable: false },
    { id: "g03", category: "garden", name: "Pine tree", icon: "🌲", price: 50, colourable: false },
    { id: "g04", category: "garden", name: "Palm tree", icon: "🌴", price: 80, colourable: false },
    { id: "g05", category: "garden", name: "Cherry tree", icon: "🌸", price: 100, colourable: false },
    { id: "g06", category: "garden", name: "Tulips", icon: "🌷", price: 15, colourable: true },
    { id: "g07", category: "garden", name: "Roses", icon: "🌹", price: 25, colourable: true },
    { id: "g08", category: "garden", name: "Sunflowers", icon: "🌻", price: 20, colourable: false },
    { id: "g09", category: "garden", name: "Flower bed", icon: "🌼", price: 35, colourable: true },
    { id: "g10", category: "garden", name: "Bush", icon: "🌿", price: 20, colourable: false },
    { id: "g11", category: "garden", name: "Garden bench", icon: "🪑", price: 45, colourable: true },
    { id: "g12", category: "garden", name: "Fence", icon: "🪵", price: 30, colourable: true },
    { id: "g13", category: "garden", name: "Small pond", icon: "💧", price: 80, colourable: false },
    { id: "g14", category: "garden", name: "Swimming pool", icon: "🏊", price: 280, colourable: false },
    { id: "g15", category: "garden", name: "Fountain", icon: "⛲", price: 150, colourable: false },
    { id: "g16", category: "garden", name: "Dog house", icon: "🏠", price: 50, colourable: true },
    { id: "g17", category: "garden", name: "Rabbit house", icon: "🏠", price: 40, colourable: true },
    { id: "g18", category: "garden", name: "Bird house", icon: "🪺", price: 35, colourable: true },
    { id: "g19", category: "garden", name: "Swing", icon: "🛝", price: 80, colourable: true },
    { id: "g20", category: "garden", name: "Slide", icon: "🛝", price: 90, colourable: true },
    { id: "g21", category: "garden", name: "Tent", icon: "⛺", price: 60, colourable: true },
    { id: "g22", category: "garden", name: "Garden umbrella", icon: "⛱️", price: 55, colourable: true },
    { id: "g23", category: "garden", name: "Garden lights", icon: "🏮", price: 40, colourable: true },
    { id: "g24", category: "garden", name: "Vegetable garden", icon: "🥕", price: 65, colourable: false },
    { id: "g25", category: "garden", name: "Garden statue", icon: "🗿", price: 100, colourable: false },

    // ==================================================
    // FASHION – 30 ITEMS
    // ==================================================

    { id: "a01", category: "fashion", name: "T-shirt", icon: "👕", price: 20, slot: "top", colourable: true },
    { id: "a02", category: "fashion", name: "Shirt", icon: "👔", price: 35, slot: "top", colourable: true },
    { id: "a03", category: "fashion", name: "Hoodie", icon: "👕", price: 45, slot: "top", colourable: true },
    { id: "a04", category: "fashion", name: "Sweater", icon: "🧶", price: 40, slot: "top", colourable: true },
    { id: "a05", category: "fashion", name: "Jacket", icon: "🧥", price: 65, slot: "top", colourable: true },
    { id: "a06", category: "fashion", name: "Coat", icon: "🧥", price: 80, slot: "top", colourable: true },
    { id: "a07", category: "fashion", name: "Dress", icon: "👗", price: 60, slot: "outfit", colourable: true },
    { id: "a08", category: "fashion", name: "Party dress", icon: "👗", price: 100, slot: "outfit", colourable: true },
    { id: "a09", category: "fashion", name: "Jeans", icon: "👖", price: 35, slot: "bottom", colourable: true },
    { id: "a10", category: "fashion", name: "Trousers", icon: "👖", price: 35, slot: "bottom", colourable: true },
    { id: "a11", category: "fashion", name: "Shorts", icon: "🩳", price: 25, slot: "bottom", colourable: true },
    { id: "a12", category: "fashion", name: "Skirt", icon: "👗", price: 30, slot: "bottom", colourable: true },
    { id: "a13", category: "fashion", name: "Trainers", icon: "👟", price: 40, slot: "shoes", colourable: true },
    { id: "a14", category: "fashion", name: "Boots", icon: "🥾", price: 55, slot: "shoes", colourable: true },
    { id: "a15", category: "fashion", name: "Sandals", icon: "🩴", price: 25, slot: "shoes", colourable: true },
    { id: "a16", category: "fashion", name: "Smart shoes", icon: "👞", price: 50, slot: "shoes", colourable: true },
    { id: "a17", category: "fashion", name: "Baseball cap", icon: "🧢", price: 25, slot: "hat", colourable: true },
    { id: "a18", category: "fashion", name: "Winter hat", icon: "🧢", price: 30, slot: "hat", colourable: true },
    { id: "a19", category: "fashion", name: "Cowboy hat", icon: "🤠", price: 55, slot: "hat", colourable: true },
    { id: "a20", category: "fashion", name: "Top hat", icon: "🎩", price: 75, slot: "hat", colourable: true },
    { id: "a21", category: "fashion", name: "Crown", icon: "👑", price: 200, slot: "hat", colourable: false },
    { id: "a22", category: "fashion", name: "Glasses", icon: "👓", price: 25, slot: "glasses", colourable: true },
    { id: "a23", category: "fashion", name: "Sunglasses", icon: "🕶️", price: 40, slot: "glasses", colourable: true },
    { id: "a24", category: "fashion", name: "Scarf", icon: "🧣", price: 25, slot: "neck", colourable: true },
    { id: "a25", category: "fashion", name: "Necklace", icon: "📿", price: 60, slot: "neck", colourable: true },
    { id: "a26", category: "fashion", name: "Backpack", icon: "🎒", price: 35, slot: "bag", colourable: true },
    { id: "a27", category: "fashion", name: "Handbag", icon: "👜", price: 45, slot: "bag", colourable: true },
    { id: "a28", category: "fashion", name: "Watch", icon: "⌚", price: 45, slot: "wrist", colourable: true },
    { id: "a29", category: "fashion", name: "Golden watch", icon: "⌚", price: 150, slot: "wrist", colourable: false },
    { id: "a30", category: "fashion", name: "Headphones", icon: "🎧", price: 65, slot: "headphones", colourable: true }

];

// ==================================================
// CHARACTER CREATOR
// ==================================================

export const characterOptions = {

    skinColours: [
        { name: "Very light", value: "#FFE1C5" },
        { name: "Light", value: "#F5CCA6" },
        { name: "Medium", value: "#D9A478" },
        { name: "Tan", value: "#BC8458" },
        { name: "Dark", value: "#916041" },
        { name: "Very dark", value: "#68442F" }
    ],

    hairColours: [
        { name: "Blond", value: "#E7C35A" },
        { name: "Light brown", value: "#A7794A" },
        { name: "Brown", value: "#70482F" },
        { name: "Dark brown", value: "#493126" },
        { name: "Black", value: "#29252B" },
        { name: "Red", value: "#B84D29" },
        { name: "Pink", value: "#E67BA9" },
        { name: "Blue", value: "#4D86CB" },
        { name: "Purple", value: "#9661CA" },
        { name: "White", value: "#EDEDED" }
    ],

    hairStyles: [
        { id: "short", name: "Short hair" },
        { id: "long", name: "Long hair" },
        { id: "curly", name: "Curly hair" },
        { id: "wavy", name: "Wavy hair" },
        { id: "ponytail", name: "Ponytail" },
        { id: "bun", name: "Hair bun" },
        { id: "spiky", name: "Spiky hair" },
        { id: "braids", name: "Braids" },
        { id: "bald", name: "No hair" }
    ],

    eyeColours: [
        { name: "Blue", value: "#4C9FE0" },
        { name: "Green", value: "#58995B" },
        { name: "Brown", value: "#80532F" },
        { name: "Grey", value: "#8996A4" },
        { name: "Hazel", value: "#A79143" },
        { name: "Dark brown", value: "#493123" }
    ],

    faces: [
        { id: "happy", name: "Happy" },
        { id: "excited", name: "Excited" },
        { id: "friendly", name: "Friendly" },
        { id: "serious", name: "Serious" },
        { id: "surprised", name: "Surprised" }
    ],

    accessories: [
        { id: "none", name: "No accessory", icon: "" },
        { id: "glasses", name: "Glasses", icon: "👓" },
        { id: "freckles", name: "Freckles", icon: "" }
    ]

};

// ==================================================
// COLLECTIBLE RARITIES
// ==================================================

export const rarities = {

    common: {
        name: "Common",
        colour: "#9E9E9E",
        probability: 50,
        icon: "⚪"
    },

    rare: {
        name: "Rare",
        colour: "#2196F3",
        probability: 30,
        icon: "🔵"
    },

    epic: {
        name: "Epic",
        colour: "#9C27B0",
        probability: 15,
        icon: "🟣"
    },

    legendary: {
        name: "Legendary",
        colour: "#E5AC22",
        probability: 5,
        icon: "🟡"
    }

};

// ==================================================
// MYSTERY PACKS
// ==================================================

export const mysteryPacks = [
    {
        id: "basic",
        name: "Mystery Pack",
        icon: "🎁",
        price: 75,
        itemCount: 1,
        description: "One random collectible."
    },
    {
        id: "super",
        name: "Super Mystery Pack",
        icon: "🎁",
        price: 200,
        itemCount: 3,
        description: "Three random collectibles."
    },
    {
        id: "mega",
        name: "Mega Mystery Pack",
        icon: "🎁",
        price: 320,
        itemCount: 5,
        description: "Five random collectibles."
    }
];

// ==================================================
// GAME ACHIEVEMENTS
// ==================================================

export const achievements = [
    {
        id: "firstpurchase",
        name: "First Purchase",
        icon: "🛍️",
        description: "Buy your first item.",
        target: 1,
        metric: "purchases"
    },
    {
        id: "designer",
        name: "Interior Designer",
        icon: "🛋️",
        description: "Buy 15 pieces of furniture.",
        target: 15,
        metric: "furniture"
    },
    {
        id: "decorator",
        name: "Amazing Decorator",
        icon: "🪴",
        description: "Buy 15 decorations.",
        target: 15,
        metric: "decorations"
    },
    {
        id: "firstpet",
        name: "Animal Friend",
        icon: "🐾",
        description: "Adopt your first pet.",
        target: 1,
        metric: "pets"
    },
    {
        id: "animalhero",
        name: "Animal Hero",
        icon: "🐶",
        description: "Adopt 10 animals.",
        target: 10,
        metric: "pets"
    },
    {
        id: "collector",
        name: "Master Collector",
        icon: "💎",
        description: "Collect 20 different items.",
        target: 20,
        metric: "uniqueCollections"
    },
    {
        id: "legendary",
        name: "Legendary Collector",
        icon: "👑",
        description: "Find a legendary collectible.",
        target: 1,
        metric: "legendary"
    },
    {
        id: "gardenmaster",
        name: "Garden Master",
        icon: "🌳",
        description: "Buy 10 garden items.",
        target: 10,
        metric: "garden"
    },
    {
        id: "fashionstar",
        name: "Fashion Star",
        icon: "👕",
        description: "Buy 10 fashion items.",
        target: 10,
        metric: "fashion"
    },
    {
        id: "richplayer",
        name: "Rich Player",
        icon: "💰",
        description: "Save 1,000 coins.",
        target: 1000,
        metric: "coins"
    },
    {
        id: "unstoppable",
        name: "Unstoppable",
        icon: "🔥",
        description: "Give 10 correct answers in a row.",
        target: 10,
        metric: "bestStreak"
    },
    {
        id: "grammar",
        name: "Grammar Genius",
        icon: "🎯",
        description: "Finish the story with at least 95% accuracy.",
        target: 95,
        metric: "finalAccuracy"
    },
    {
        id: "mysterysolver",
        name: "Mystery Solver",
        icon: "🔑",
        description: "Find all five keys.",
        target: 5,
        metric: "keys"
    },
    {
        id: "treasurehunter",
        name: "Treasure Hunter",
        icon: "🏆",
        description: "Open the secret treasure chest.",
        target: 1,
        metric: "treasure"
    }
];

// ==================================================
// MAIN STORY MISSIONS
// ==================================================

export const missions = [
    {
        id: 1,
        name: "My Bedroom",
        icon: "🛏️",
        room: "bedroom",
        description: "Your bedroom is empty. Complete the English challenge and earn coins for your new home!",
        reward: 100,
        key: true
    },
    {
        id: 2,
        name: "The Living Room",
        icon: "🛋️",
        room: "livingroom",
        description: "Look around your living room. Complete the challenge and find the second secret key.",
        reward: 100,
        key: true
    },
    {
        id: 3,
        name: "The Kitchen",
        icon: "🍳",
        room: "kitchen",
        description: "Complete the kitchen challenge and discover another part of the mystery.",
        reward: 100,
        key: true
    },
    {
        id: 4,
        name: "The Collector",
        icon: "💎",
        room: "collectionroom",
        description: "Discover amazing collectibles and find the fourth secret key.",
        reward: 100,
        key: true
    },
    {
        id: 5,
        name: "Pet Rescue",
        icon: "🐾",
        room: "garden",
        description: "Help the animals find a new home and earn the final secret key.",
        reward: 100,
        key: true
    },
    {
        id: 6,
        name: "The Secret Attic",
        icon: "🏆",
        room: "attic",
        description: "You have got five keys! Complete the final challenge and open the treasure chest.",
        reward: 100,
        treasureReward: 500,
        key: false
    }
];

// ==================================================
// TEACHER AWARD CATEGORIES
// ==================================================

export const teacherAwards = [
    {
        id: "grammarChampion",
        name: "Grammar Champion",
        icon: "🏆",
        metric: "accuracy",
        mode: "automatic"
    },
    {
        id: "haveGotMaster",
        name: "Have Got Master",
        icon: "🎯",
        metric: "havegotAccuracy",
        mode: "automatic"
    },
    {
        id: "demonstrativeMaster",
        name: "Demonstrative Master",
        icon: "🔎",
        metric: "demonstrativesAccuracy",
        mode: "automatic"
    },
    {
        id: "unstoppable",
        name: "Unstoppable",
        icon: "🔥",
        metric: "bestStreak",
        mode: "automatic"
    },
    {
        id: "improvement",
        name: "Never Give Up",
        icon: "📈",
        metric: "improvement",
        mode: "automatic"
    },
    {
        id: "millionaire",
        name: "The Millionaire",
        icon: "💰",
        metric: "coins",
        mode: "automatic"
    },
    {
        id: "interiorDesigner",
        name: "Interior Designer",
        icon: "🛋️",
        metric: "furniture",
        mode: "automatic"
    },
    {
        id: "animalHero",
        name: "Animal Hero",
        icon: "🐾",
        metric: "pets",
        mode: "automatic"
    },
    {
        id: "masterCollector",
        name: "Master Collector",
        icon: "💎",
        metric: "collectionValue",
        mode: "automatic"
    },
    {
        id: "natureLover",
        name: "Nature Lover",
        icon: "🌳",
        metric: "garden",
        mode: "automatic"
    },
    {
        id: "fashionStar",
        name: "Fashion Star",
        icon: "👕",
        metric: "fashion",
        mode: "automatic"
    },
    {
        id: "treasureHunter",
        name: "Treasure Hunter",
        icon: "🔑",
        metric: "completionTime",
        mode: "automatic",
        lowestWins: true
    },
    {
        id: "creativeMaster",
        name: "Creative Master",
        icon: "🎨",
        mode: "teacher"
    },
    {
        id: "bestHouse",
        name: "Best Dream House",
        icon: "🏡",
        mode: "voting"
    },
    {
        id: "bestCharacter",
        name: "Best Character",
        icon: "👑",
        mode: "voting"
    },
    {
        id: "englishSpeaker",
        name: "English Speaker",
        icon: "🎤",
        mode: "teacher"
    }
];

// ==================================================
// FINAL PLAYER TITLES
// ==================================================

export const playerTitles = [
    { min: 95, name: "Ultimate Home Champion", icon: "👑" },
    { min: 80, name: "Dream Home Master", icon: "🏆" },
    { min: 60, name: "Home Designer", icon: "🏡" },
    { min: 40, name: "Home Owner", icon: "🏠" },
    { min: 0, name: "Young Adventurer", icon: "🌱" }
];

// ==================================================
// HELPER FUNCTIONS
// ==================================================

export function getItemById(id) {
    return items.find(item => item.id === id);
}

export function getItemsByCategory(category) {
    return items.filter(item => item.category === category);
}

export function getHouseById(id) {
    return houseTypes.find(house => house.id === id);
}

export function getRoomById(id) {
    return rooms.find(room => room.id === id);
}

export function getPlayerTitle(accuracy) {
    return playerTitles.find(title => accuracy >= title.min)
        || playerTitles[playerTitles.length - 1];
}

// ==================================================
// RANDOM COLLECTIBLE
// ==================================================

export function randomCollectible() {

    const roll = Math.random() * 100;

    let rarity;

    if (roll < 50) {
        rarity = "common";
    } else if (roll < 80) {
        rarity = "rare";
    } else if (roll < 95) {
        rarity = "epic";
    } else {
        rarity = "legendary";
    }

    const available = items.filter(
        item => item.category === "collections"
            && item.rarity === rarity
    );

    return available[
        Math.floor(Math.random() * available.length)
    ];
}

// ==================================================
// OPEN MYSTERY PACK
// ==================================================

export function openMysteryPack(packId) {

    const pack = mysteryPacks.find(p => p.id === packId);

    if (!pack) {
        return [];
    }

    const rewards = [];

    for (let i = 0; i < pack.itemCount; i++) {
        const reward = randomCollectible();

        if (reward) {
            rewards.push(reward);
        }
    }

    return rewards;
}

// ==================================================
// INVENTORY STATISTICS
// ==================================================

export function calculateInventoryStats(inventory = []) {

    const stats = {
        purchases: 0,
        furniture: 0,
        decorations: 0,
        pets: 0,
        collections: 0,
        uniqueCollections: 0,
        garden: 0,
        fashion: 0,
        legendary: 0,
        collectionValue: 0,
        totalValue: 0
    };

    const uniqueCollections = new Set();

    inventory.forEach(entry => {

        const item = getItemById(entry.itemId || entry.id);

        if (!item) return;

        stats.purchases++;

        stats.totalValue += item.price;

        if (Object.hasOwn(stats, item.category)) {
            stats[item.category]++;
        }

        if (item.category === "collections") {
            stats.collectionValue += item.price;
            uniqueCollections.add(item.id);
        }

        if (item.rarity === "legendary") {
            stats.legendary++;
        }

    });

    stats.uniqueCollections = uniqueCollections.size;

    return stats;
}
