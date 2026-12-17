// ==========================================
// SKILLS & MAGIC DATABASE / MODULE
// ==========================================
const SkillDataBase = {
    //Wanderer//
    heavySlash : {
        name: "Heavy Slash",
        mpCost: 10,
        type: "physical",
        powerMultiplier: 1.5,
    },
    firebolt : {
        name: "Firebolt",
        mpCost: 12,
        type: "magical",
        powerMultiplier: 1.4,
    },

    //Knight//
    magnumBreak: {
        name: "Magnum Break",
        mpCost: 15,
        type: "physical",
        powerMultiplier: 1.8,
    },
    fortify: {
        name: "Fortify",
        mpCost: 10,
        type: "support",
        healAmount: 2,
    },

    //Monk//
    tripplePunch: {
        name: "Triple Punch",
        mpCost: 8,
        type: "physical",
        powerMultiplier: 1.3 * 3, //3 hits//
    },
    prayer: {
        name: "Prayer",
        mpCost: 12,
        type: "support",
        healAmount: 2,
    },

    //Hunter//
    doubleShot: {
        name: "Double Shot",
        mpCost: 10,
        type: "physical",
        powerMultiplier: 1.2 * 2, //2 hits//
    },
    focusStrike: {
        name: "Focus Strike",
        mpCost: 8,
        type: "physical",
        powerMultiplier: 1.2,
        scaleStat: "dex" //increases damage by dex stat//
    },

   //assassin//
    lethalStrike: {
        name: "Lethal Strike",
        mpCost: 12,
        type: "physical",
        powerMultiplier: 2.0,
        scaleStat: "luk" //damage scales with luck stat//
    },
    shadowStep: {
        name: "Shadow Step",
        mpCost: 10,
        type: "support",
        dodgeMultiplier: 5,
    },

    //mage//
    manaBolt: {
        name: "Mana Bolt",
        mpCost: 10,
        type: "magical",
        powerMultiplier: 1.5,
        scaleStat: "maxMp" //damage scales with maxMp//
    },
    stormGust: {
        name: "Storm Gust",
        mpCost: 15,
        type: "magical",
        powerMultiplier: 3,
        scaleStat: "int" //damage scales with intelligence stat//
    }
};

function getSkill(skillKey) {
    return SkillDataBase[skillKey] ? {...SkillDataBase[skillKey]} : null;
}