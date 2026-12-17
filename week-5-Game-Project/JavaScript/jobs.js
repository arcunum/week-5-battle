const jobDataBase = {
    wanderer: {
        name: "Wanderer",
        role: "Starter",
        defaultWeapon: {name: "Worn Blade", atkBonus: 5},
        statGrowth: {
            str: 3,
            vit: 2,
            int: 2,
            agi: 2,
            dex: 2,
            luk: 2
        },
        skill: "heavySlash",
        magic: "firebolt"
             },
    knight: {
        name: "Knight",
        role: "Tank",
        defaultWeapon: {name: "Great Sword", atkBonus: 8},
        statGrowth: {
            str: 3,
            vit: 3,
            int: 1,
            agi: 1,
            dex: 2,
            luk: 1
        },
        skill: "magnumBreak",
        magic: "fortify"
            },
    monk: {
        name: "Monk",
        role: "Support",
        defaultWeapon: {name: "Knuckle Dusters", atkBonus: 7},
        statGrowth: {
            str: 2,
            vit: 1,
            int: 2,
            agi: 3,
            dex: 2,
            luk: 1
        },
        skill: "triplePunch",
        magic: "prayer"
            },
    hunter: {
        name: "Hunter",
        role: "Sniper",
        defaultWeapon: {name: "Composite Bow", atkBonus: 6},
        statGrowth: {
            str: 1,
            vit: 1,
            int: 1,
            agi: 2,
            dex: 4,
            luk: 2
        },
        skill: "doubleShot",
        magic: "focusStrike"
            },
    assassin: {
        name: "Assassin",
        role: "Burst Damage",
        defaultWeapon: {name: "Daggers", atkBonus: 9},
        statGrowth: {
            str: 1,
            vit: 1,
            int: 2,
            agi: 3,
            dex: 2,
            luk: 2
        },
        skill: "lethalStrike",
        magic: "shadowStep"
            },
    mage: {
        name: "Mage",
        role: "Caster",
        defaultWeapon: {name: "Staff", atkBonus: 2},
        statGrowth: {
            str: 1,
            vit: 1,
            int: 5,
            agi: 1,
            dex: 2,
            luk: 1
        },
        skill: "manaBolt",
        magic: "stormGust"
            }
    };

    function getJob(jobKey) {
        const key = (jobKey || "wanderer").toLowerCase();
        return jobDataBase[key] || jobDataBase.wanderer;
    }

    function getJobData(jobKey) {
        return getJob(jobKey);
    }
