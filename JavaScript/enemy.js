const faustSprite = new Image();
faustSprite.src = "image/Faust.png";

const ratSprite = new Image();
ratSprite.src = "image/rat.png";

const goblinSprite = new Image();
goblinSprite.src = "image/goblin.png"; 

// ==========================================
// ENEMY FACTORY
// ==========================================
function createEnemy(enemyType) {
    const centerX = 640;

    if (enemyType === "rat") {
        return {
            name: "rat",
            isBoss: false,
            expReward: 30,
            sprite: ratSprite,
            x: centerX,
            y: 210,
            width: 230,
            height: 220,
            color: "#8b0000",
            hp: 65,
            maxHp: 65,
            stats: {
                str: 13,
                vit: 9,
                agi: 11,
                dex: 10,
                int: 2,
                luk: 2
            }
        };
    } else if (enemyType === "Goblin") {
        return {
            name: "Goblin",
            isBoss: false,
            expReward: 50,
            sprite: goblinSprite,
            x: centerX,
            y: 210,
            width: 210,
            height: 200,
            color: "#008000",
            hp: 100,
            maxHp: 100,
            stats: {
                str: 17,
                vit: 10,
                agi: 9,
                dex: 13,
                int: 3,
                luk: 4
            }
        };
    } else if (enemyType === "Boss" || enemyType === "Faust") {
        return {
            name: "Faust",
            isBoss: true,
            expReward: 200,
            sprite: faustSprite,
            x: centerX,
            y: 180,
            width: 310,
            height: 300,
            color: "#4b4343",
            hp: 200,
            maxHp: 200,
            stats: {
                str: 20,
                vit: 17,
                agi: 14,
                dex: 18,
                int: 13,
                luk: 8
            }
        };
    }
}