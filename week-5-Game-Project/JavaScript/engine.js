// ==========================================
// STAT ENGINE & Auto Leveling Max level is 5

const EXP_TO_NEXT_LEVEL = {
    1: 40,
    2: 80,
    3: 130,
    4: 200,
    5: 300
}

const StatEngine = {
    updateDerivedStats(character) {
        const weaponAtk = character.equippedWeapon ? (character.equippedWeapon.atkBonus || 0) : 0;
        character.totalAtk = character.stats.str + weaponAtk;

        character.maxHp = 80 + (character.stats.vit * 12);
        if (character.hp > character.maxHp) character.hp = character.maxHp;

        character.maxMp = 20 + (character.stats.int * 5);
        if (character.mp > character.maxMp) character.mp = character.maxMp;
    },

        gainExp(character,amount) {
            if(!character || character.level >= character.maxLevel) return;

            character.exp += amount;
            while (character.level < character.maxLevel && character.exp >= EXP_TO_NEXT_LEVEL[character.level]) {
                character.exp -= EXP_TO_NEXT_LEVEL[character.level];
                this.levelUp(character);
            }
        },
        
        levelUp(character) {
            character.level++;
            const growth = getJobData(character.jobKey).statGrowth;

            Object.keys(growth).forEach(stat => {
                if (character.stats[stat] !== undefined) {
                    character.stats[stat] += growth[stat];
                }
            });

            this.updateDerivedStats(character);
            character.hp = character.maxHp;
            character.mp = character.maxMp;
            console.log(`${character.name} leveled up to LVL ${character.level}!`);
        },

        getHitChance(attacker, defender) {
            const baseAcc = 85;
            return baseAcc + (attacker.stats.dex * 1.5) - (defender.stats.agi * 1.0);
        },

        getCritChance(character) {
            return 5 + (character.stats.luk * 1.5);
        }
            
    };
