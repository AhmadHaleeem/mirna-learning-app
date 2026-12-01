const MathWorldsData = {
    4: {
        id: 4,
        title: "عالم الفراشات السحري",
        icon: "🦋",
        themeColor: "#55efc4", // Green/Mint
        bgGradient: "linear-gradient(135deg, #fff, #b8e994)",
        equations: [
            { q: "4 × 2", a: 8 }, { q: "4 × 3", a: 12 }, { q: "4 × 4", a: 16 },
            { q: "4 × 5", a: 20 }, { q: "4 × 6", a: 24 }, { q: "4 × 7", a: 28 },
            { q: "4 × 8", a: 32 }, { q: "4 × 9", a: 36 }, { q: "4 × 10", a: 40 }
        ]
    },
    6: {
        id: 6,
        title: "عالم النحل السداسي",
        icon: "🐝",
        themeColor: "#fdcb6e", // Gold/Yellow
        bgGradient: "linear-gradient(135deg, #fff, #ffeaa7)",
        discovery: {
            itemIcon: "🐝",
            groupIcon: "🍯",
            groupName: "خلايا عسل",
            itemName: "نحلات",
            equation: { multiplier: 6, multiplicand: 3 } // e.g. 6 bees in 3 honeycombs = 18
        },
        equations: [
            { q: "6 × 2", a: 12 }, { q: "6 × 3", a: 18 }, { q: "6 × 4", a: 24 },
            { q: "6 × 5", a: 30 }, { q: "6 × 6", a: 36 }, { q: "6 × 7", a: 42 },
            { q: "6 × 8", a: 48 }, { q: "6 × 9", a: 54 }, { q: "6 × 10", a: 60 }
        ]
    },
    7: {
        id: 7,
        title: "عالم ألوان الطيف السبعة",
        icon: "🌈",
        themeColor: "#be2edd", // Purple/Rainbow
        bgGradient: "linear-gradient(135deg, #fff, #ffb8b8, #e056fd)",
        discovery: {
            itemIcon: "⭐",
            groupIcon: "☁️",
            groupName: "سُحب",
            itemName: "نجوم",
            equation: { multiplier: 7, multiplicand: 4 } // 7 stars in 4 clouds = 28
        },
        equations: [
            { q: "7 × 2", a: 14 }, { q: "7 × 3", a: 21 }, { q: "7 × 4", a: 28 },
            { q: "7 × 5", a: 35 }, { q: "7 × 6", a: 42 }, { q: "7 × 7", a: 49 },
            { q: "7 × 8", a: 56 }, { q: "7 × 9", a: 63 }, { q: "7 × 10", a: 70 }
        ]
    },
    8: {
        id: 8,
        title: "عالم الأخطبوط المائي",
        icon: "🐙",
        themeColor: "#00cec9", // Aqua
        bgGradient: "linear-gradient(135deg, #fff, #81ecec)",
        discovery: {
            itemIcon: "🐚",
            groupIcon: "🐙",
            groupName: "أخطبوطات",
            itemName: "أصداف",
            equation: { multiplier: 8, multiplicand: 3 } // 8 shells on 3 octopuses = 24
        },
        equations: [
            { q: "8 × 2", a: 16 }, { q: "8 × 3", a: 24 }, { q: "8 × 4", a: 32 },
            { q: "8 × 5", a: 40 }, { q: "8 × 6", a: 48 }, { q: "8 × 7", a: 56 },
            { q: "8 × 8", a: 64 }, { q: "8 × 9", a: 72 }, { q: "8 × 10", a: 80 }
        ]
    }
};
