// ==========================================
// BASE CHARACTER MODEL
// ==========================================

const jobSprites = {
    wanderer: { idle: "image/wanderer.png", attack: "image/wanderer_attack.png" },
    knight:   { idle: "image/knight.png",   attack: "image/knight_attack.png" },
    monk:     { idle: "image/monk.png",     attack: "image/monk_attack.png" },
    hunter:   { idle: "image/hunter.png",   attack: "image/hunter_attack.png" },
    assassin: { idle: "image/assassin.png", attack: "image/assassin_attack.png" },
    mage:     { idle: "image/mage.png",     attack: "image/mage_attack.png" }
};

function createHero(name, initialJob = "Wanderer") {
    const key = (initialJob || "wanderer").toLowerCase();
    const jobInfo = getJobData(key);
    const spritePaths = jobSprites[key] || jobSprites.wanderer;

    const idleSprite = new Image();
    idleSprite.src = spritePaths.idle;

    const attackSprite = new Image();
    attackSprite.src = spritePaths.attack;

    return {
        name: name,
        jobKey: key,
        job: jobInfo.name,
        sprite: idleSprite,
        attackSheet: attackSprite,
        attackAnim: {
            active: false,
            totalFrames: 4,
            currentFrame: 0,
            tickCount: 0,
            ticksPerFrame: 25,
            offsetX: 0,
            offsetY: 0,
            scaleW: 1.2,
            scaleH: 1.2
        },
        
        level: 1,
        maxLevel: 5, //level cap is 5//
        exp: 0,
        equippedWeapon: { ...jobInfo.defaultWeapon },
        stats: {
            str: 9, //this stat will represent Physical Damage//
            vit: 8, //this stat will represent Max HP & Defense//
            int: 7, //this stat will represent Magic Damage & Max MP//
            agi: 7, //this stat will represent Turn initiative speed and Evasion//
            dex: 8, //this stat will represent Accuracy & Hit rate//
            luk: 9  //this stat will represent Critical hit chance & Lucky Dodge//
        },

        hp: 160,
        maxHp: 160,
        mp: 70,
        maxMp: 70,
        x: 40,
        y: 230,
        width: 430,
        height: 350,
        color: "#4cd137",
    };
}