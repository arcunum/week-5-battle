// ==========================================
// ENEMY PARTY & BATTLE STATE
// ==========================================
const waveOrder = ["rat", "Goblin", "Faust"];
let waveIndex = 0;
let currentEnemy = createEnemy(waveOrder[waveIndex]);

function areAllEnemiesDefeated() {
    return !currentEnemy || currentEnemy.hp <= 0;
}
// ==========================================
// Sound Effects
// ==========================================
const sfxFiles = {
    slash: "audio/slash.mp3",
    heavySlash: "audio/heavySlash.m4a",
    magic: "audio/magic.mp3",
    dodge: "audio/dodge.mp3",
    hit: "audio/hit.mp3"
};

const sfxPool = {};
for (const [key, path] of Object.entries(sfxFiles)) {
    const audio = new Audio(path);
    audio.preload = "auto";
    audio.volume = 0.6;
    sfxPool[key] = audio;
}

function playSfx(key, volumeOverride = null) {
    const baseAudio = sfxPool[key];
    if (!baseAudio) return;

    const clip = baseAudio.cloneNode();
    clip.volume = volumeOverride !== null ? volumeOverride : baseAudio.volume;

    clip.play().catch(() => {});
}

// ==========================================
// PARTY STATE & RECRUITMENT
// ==========================================
const PARTY_SLOT_POSITIONS = [
    { x: 40,  y: 360 }, // Slot 1
    { x: 430, y: 360 }, // Slot 2
    { x: 820, y: 360 }  // Slot 3
];

let partyHeroes = [
    createHero("Wanderer", "wanderer")
];

partyHeroes.forEach((hero, index) => {
    const slot = PARTY_SLOT_POSITIONS[index] || PARTY_SLOT_POSITIONS[0];
    hero.x = slot.x;
    hero.y = slot.y;
    StatEngine.updateDerivedStats(hero);
    hero.hp = hero.maxHp;
    hero.mp = hero.maxMp;
});

function addHeroToParty(heroName, jobKey) {
    if (partyHeroes.length >= 3) {
        console.log("Party is full (max 3).");
        return false;
    }

    const key = (jobKey || "wanderer").toLowerCase();
    if (!jobDataBase[key]) {
        console.log(`Unknown job: ${jobKey}`);
        return false;
    }

    if (partyHeroes.some(h => h.jobKey === key)) {
        console.log(`${jobDataBase[key].name} is already in the party.`);
        return false;
    }

    const slot = PARTY_SLOT_POSITIONS[partyHeroes.length];
    const newHero = createHero(heroName, key);
    newHero.x = slot.x;
    newHero.y = slot.y;

    StatEngine.updateDerivedStats(newHero);
    newHero.hp = newHero.maxHp;
    newHero.mp = newHero.maxMp;
    partyHeroes.push(newHero);

    console.log(`${newHero.name} (${newHero.jobKey}) has joined the party!`);
    return true;
}

// Auto-recruit job passed from the town handoff URL (?recruit=knight, etc.)
const handoffParams = new URLSearchParams(window.location.search);
const handoffJob = (handoffParams.get("recruit") || "").toLowerCase();

if (handoffJob && jobDataBase[handoffJob] && handoffJob !== "wanderer") {
    const jobInfo = getJobData(handoffJob);
    addHeroToParty(jobInfo.name, handoffJob);
}

// ==========================================
// CANVAS & GAME SETUP
// ==========================================

//linking the canvas element from our HTML file//
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const templeBg = new Image();
templeBg.src = "image/temple.jpeg";

const campBg = new Image();
campBg.src = "image/camp.jpeg";

const churchBg = new Image();
churchBg.src = "image/church.jpeg"

//fixed resolution for canvas
    canvas.width = 1280;
    canvas.height = 720;

    //linking the HTML command menu//
const commandMenu = document.getElementById("command-menu");

//tracking current state/turn //
let currentTurn = "PLAYER_TURN";
let activeHeroIndex = 0;
let gameCleared = false; // track if the player has cleared all waves of enemies

//declaring stage transition time//
let isStageTransition = false;
let stageTransitionTimer = null;
let stageAnnouncement = "";

function advanceWaveIfDefeated() {
    if (!currentEnemy || currentEnemy.hp > 0 || isStageTransition) return false;

    const expGain = currentEnemy.expReward || 25;
    partyHeroes.forEach(hero => {

        if (hero.hp > 0) {
            StatEngine.gainExp(hero, expGain);
        }
    });

    const nextIndex = waveIndex + 1;
    if (nextIndex < waveOrder.length) {
        const nextEnemyName = waveOrder[nextIndex];
        waveIndex = nextIndex;
        currentEnemy = null;
        isStageTransition = true;
        stageAnnouncement = nextEnemyName === "Faust"
        ? `Stage ${waveIndex + 1}: Boss - ${nextEnemyName}`
        : `Stage ${waveIndex + 1}: ${nextEnemyName}`;

        clearTimeout(stageTransitionTimer);
        stageTransitionTimer = setTimeout(() => {
            currentEnemy = createEnemy(nextEnemyName);
            isStageTransition = false;
            stageAnnouncement = "";

              if (!currentEnemy) {
            console.error(`Failed to create enemy for stage: ${nextEnemyName}`);
            return true;
            }

            activeHeroIndex = 0;
            currentTurn = "PLAYER_TURN";
            console.log(`Stage ${waveIndex + 1} started: ${currentEnemy.name}!`);
        }, 1400);

            return true;
    } else {
        currentEnemy = null;
        isStageTransition = false;
        gameCleared = true;
        currentTurn = "Victory";
        commandMenu.classList.add("hidden");
        console.log("Boss Defeated!");
        return true;
        }
    }

// ==========================================
// TURN MANAGEMENT & UI POSITIONING
// ==========================================
//function for showing or hiding menu during combat//

function updateTurnState(){
    const allHeroesDefeated = partyHeroes.every(h => h.hp <= 0);

    //if enemy is defeated, do not allow player turns anymore//
    if (isStageTransition || areAllEnemiesDefeated() || allHeroesDefeated) {
        commandMenu.classList.add("hidden");
        return;
    }

    if (currentTurn === "PLAYER_TURN") {
        commandMenu.classList.remove("hidden");

        const leftPercentages = ["6.2%", "37.5%", "68.7%"];

        commandMenu.style.left = leftPercentages[activeHeroIndex] || "6.2%";
        commandMenu.style.bottom = `105px`;
    }else{
        commandMenu.classList.add("hidden");
    }
}
// this function will switch turns between party members and enemies//
function nextTurn(){
    if (advanceWaveIfDefeated()) return;

    activeHeroIndex++;

    if (activeHeroIndex >= partyHeroes.length) {
        activeHeroIndex = 0;
        currentTurn = "ENEMY_TURN";
        commandMenu.classList.add("hidden");
        console.log("Party turn ended. Enemy is taking action...");

//creating a turn duration to pass the turn to next party member//
        setTimeout(() => {

            if (currentEnemy && currentEnemy.hp > 0 && !gameCleared) {
                const targetHero = partyHeroes.find(h => h.hp > 0);

                if (targetHero) {
                    let enemyDamage = Math.floor(Math.random() * 6) + currentEnemy.stats.str - Math.floor(targetHero.stats.vit * 0.2);
                    enemyDamage = Math.max(3, enemyDamage); // minimum damage of 3//

                    targetHero.hp -= enemyDamage;
                    if (targetHero.hp < 0) targetHero.hp = 0;

                    playSfx("hit");

                    console.log(`${currentEnemy.name} attacks ${targetHero.name} for ${enemyDamage} damage! ${targetHero.name} Remaining HP: ${targetHero.hp}`);
                }
            
        }
    

    const allHeroesDefeated = partyHeroes.every(h => h.hp <= 0);
    if (allHeroesDefeated) {
        currentTurn = "GAME_OVER";
        commandMenu.classList.add("hidden");
        console.log("All heroes have been defeated! Game Over!");
        return;
    }

            currentTurn = "PLAYER_TURN";
            activeHeroIndex = 0;
            console.log ("Enemy turn finished. Back to Player Turn!");
        }, 1400);

    }
}

// ==========================================
// COMBAT BUTTONS (1: FIGHT, 2: SKILL, 3: MAGIC)
// ==========================================
const fightButton = document.querySelector("#command-menu button:nth-child(1)");
const skillButton = document.querySelector("#command-menu button:nth-child(2)");
const magicButton = document.querySelector("#command-menu button:nth-child(3)");

fightButton.addEventListener("click", () => {
    const attacker = partyHeroes[activeHeroIndex];
    if (!attacker || attacker.hp <= 0 || !currentEnemy || currentEnemy.hp <= 0) return;

    playSfx("slash");

    if (attacker.attackAnim) {
        attacker.attackAnim.active = true;
        attacker.attackAnim.currentFrame = 0;
        attacker.attackAnim.tickCount = 0;
    }

    const hitChance = StatEngine.getHitChance(attacker, currentEnemy);
    if (Math.random() * 100 > hitChance) {
        console.log(`Miss! ${attacker.name}'s attack missed ${currentEnemy.name}!`);

        playSfx("dodge");

        nextTurn();
        return;
    }

    const atkPower = attacker.totalAtk || attacker.stats.str;
    let minDamage = Math.max(2, Math.floor((attacker.stats.dex * 0.8) - (currentEnemy.stats.vit * 0.3)));
    let maxDamage = Math.max(minDamage + 3, Math.floor((atkPower * 1.6) - (currentEnemy.stats.vit * 0.3)));
    let damage = Math.floor(Math.random() * (maxDamage - minDamage + 1)) + minDamage;

    if (Math.random() * 100 < StatEngine.getCritChance(attacker)) {
        damage = Math.floor(damage * 1.5);
        console.log("CRITICAL HIT!");
    }

    currentEnemy.hp = Math.max(0, currentEnemy.hp - damage);
    
    console.log(`${attacker.name} deals ${damage} damage to ${currentEnemy.name}!`);
    nextTurn();
});

//Stat Multiplier Rules//
function getStatScaleMultiplier(attacker, move) {
    if (!move.scaleStat) return 1;

    if (move.scaleStat ==="maxMp") {
        return Math.max(1, (attacker.maxMp || 50) / 50);
    }

    const StatVal = attacker.stats[move.scaleStat] ?? 10;
    return Math.max(1, StatVal / 10);
}

// Uses active hero's fixed class skill//
skillButton.addEventListener("click", () => {
    const attacker = partyHeroes[activeHeroIndex];
    if (!attacker || attacker.hp <= 0 || !currentEnemy || currentEnemy.hp <= 0) return;

    const skillKey = getJobData(attacker.jobKey).skill;
    const skill = getSkill(skillKey);
    if (!skill) return;

    if (attacker.mp < skill.mpCost) {
        console.log(`Not enough MP for ${skill.name}!`);
        return;
    }

    attacker.mp -= skill.mpCost;

    playSfx("heavySlash");
    
    const hitChance = StatEngine.getHitChance(attacker, currentEnemy);
    if (Math.random() * 100 > hitChance) {
        console.log(`Miss! ${attacker.name}'s ${skill.name} missed!`);

        playSfx("dodge");
        nextTurn();
        return;
    }

    const atkPower = attacker.totalAtk || attacker.stats.str;
    const baseDamage = (atkPower * 1.4) - (currentEnemy.stats.vit * 0.2);
    const scaleMult = getStatScaleMultiplier(attacker, skill);
    const damage = Math.max(6, Math.floor(baseDamage * skill.powerMultiplier * scaleMult));

    currentEnemy.hp = Math.max(0, currentEnemy.hp - damage);
    console.log(`${attacker.name} uses ${skill.name} for ${damage} damage!`);
    nextTurn();
});

// Uses active hero's fixed class magic move//
magicButton.addEventListener("click", () => {
    const attacker = partyHeroes[activeHeroIndex];
    if (!attacker || attacker.hp <= 0) return;

    const magicKey = getJobData(attacker.jobKey).magic;
    const spell = getSkill(magicKey);
    if (!spell) return;

    if (attacker.mp < spell.mpCost) {
        console.log(`Not enough MP for ${spell.name}!`);
        return;
    }

    attacker.mp -= spell.mpCost;

    playSfx("magic");

    if (spell.category === "support" || spell.category === "heal") {
        const healAmt = (spell.healAmount || 35) + Math.floor(attacker.stats.int * 1.5);
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmt);
        console.log(`${attacker.name} casts ${spell.name} and restores ${healAmt} HP!`);
        nextTurn();
        return;
    }

   if (!currentEnemy || currentEnemy.hp <= 0) return;
    const magicBase = Math.max(4, (attacker.stats.int * 1.1) - (currentEnemy.stats.vit * 0.25));
    const scaleMult = Math.min(2, getStatScaleMultiplier(attacker, spell));
    const damage = Math.max(6, Math.floor(magicBase * Math.min(spell.powerMultiplier || 1, 1.5) * scaleMult));

    currentEnemy.hp = Math.max(0, currentEnemy.hp - damage);
    console.log(`${attacker.name} casts ${spell.name} for ${damage} damage!`);
    nextTurn();
});

// ==========================================
// CORE GAME LOOP (RENDER ENGINE)
// ==========================================
function gameLoop() {
    updateTurnState();

    ctx.fillStyle = "#111116";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (
        waveIndex === 0 &&
        templeBg.complete &&
        templeBg.naturalWidth > 0
    ) {
        ctx.drawImage(templeBg, 0, 0, canvas.width, 580);
    } else if (
        waveIndex === 1 &&
        campBg.complete &&
        campBg.naturalWidth > 0
    ) {
        ctx.drawImage(campBg, 0, 0, canvas.width, 580);
    } else if (
        waveIndex === 2 &&
        churchBg.complete &&
        churchBg.naturalWidth > 0
    ) {
        ctx.drawImage(churchBg, 0, 0, canvas.width, 580);
    } else {
    // Single arena floor guide lines
    ctx.strokeStyle = "#2d2d3b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(640, 324);
    ctx.lineTo(256, 720);
    ctx.moveTo(640, 324);
    ctx.lineTo(1024, 720);
    ctx.stroke();
    }

    // Wave indicator at top-left//
    // ctx.fillStyle = "#f0f0f5";
    // ctx.font = "bold 18px sans-serif";
    // ctx.textAlign = "left";
    // const waveLabel = Math.min(waveIndex + 1, waveOrder.length);
    // ctx.fillText(`Arena Wave: ${waveLabel} / ${waveOrder.length}`, 28, 36);

    //stage announcement banner//
    if (isStageTransition && stageAnnouncement) {
        ctx.fillStyle = "rgba(17, 17, 22, 0.88)";
        ctx.fillRect(320, 175, 640, 80);

        ctx.strokeStyle = "#ffcc00"
        ctx.lineWidth = 2;
        ctx.strokeRect(320, 175, 640, 80);

        ctx.fillStyle = "#ffcc00";
        ctx.font = "bold 26px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(stageAnnouncement, canvas.width / 2, 224);
    }

    //centering enemy on canvas//
    if (currentEnemy && currentEnemy.hp > 0) {
        const drawX = currentEnemy.x - currentEnemy.width / 2;
        const hasSprite =
        currentEnemy.sprite &&
        currentEnemy.sprite.complete &&
        currentEnemy.sprite.naturalWidth > 0;

        if (hasSprite) {
            ctx.drawImage(
                currentEnemy.sprite,
                drawX,
                currentEnemy.y,
                currentEnemy.width,
                currentEnemy.height
            );
        } else {
            ctx.fillStyle = currentEnemy.color;
            ctx.fillRect(drawX, currentEnemy.y, currentEnemy.width, currentEnemy.height);
        }

        const hpBarWidth = currentEnemy.width;
        const hpBarHeight = 10;
        const barX = drawX;
        const barY = currentEnemy.y - 22;
        const nameY = barY - 10;

        ctx.font = "bold 18px sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#0b0b10"
        ctx.strokeText(currentEnemy.name, currentEnemy.x, nameY);


        ctx.fillStyle = currentEnemy.isBoss ? "#ff7070" : "#ffffff";
        ctx.fillText(currentEnemy.name, currentEnemy.x, nameY);

    // HP Bar underneath enemy name//
        ctx.fillStyle = "#20202a";
        ctx.fillRect(barX, barY, hpBarWidth, hpBarHeight);

        const hpRatio = Math.max(0, currentEnemy.hp / currentEnemy.maxHp);
        ctx.fillStyle = "#e74c3c";
        ctx.fillRect(barX, barY, hpBarWidth * hpRatio, hpBarHeight);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, hpBarWidth, hpBarHeight);
    }

    //Draws single active enemy//
    // if (currentEnemy && currentEnemy.hp > 0) {
    //     ctx.fillStyle = currentEnemy.color;
    //     ctx.fillRect(currentEnemy.x, currentEnemy.y, currentEnemy.width, currentEnemy.height);

    //     ctx.strokeStyle = "#ff6b6b";
    //     ctx.lineWidth = 3;
    //     ctx.strokeRect(currentEnemy.x, currentEnemy.y, currentEnemy.width, currentEnemy.height);

    //     ctx.fillStyle = "#ff6b6b";
    //     ctx.font = "bold 16px sans-serif";
    //     ctx.textAlign = "center";
    //     ctx.fillText(currentEnemy.name, currentEnemy.x + currentEnemy.width / 2, currentEnemy.y - 12);

    //     const hpBarWidth = currentEnemy.width;
    //     const hpBarHeight = 8;
    //     const barX = currentEnemy.x;
    //     const barY = currentEnemy.y - 30;

    //     ctx.fillStyle = "#20202a";
    //     ctx.fillRect(barX, barY, hpBarWidth, hpBarHeight);

    //     const hpRatio = Math.max(0, currentEnemy.hp / currentEnemy.maxHp);
    //     ctx.fillStyle = "#e74c3c";
    //     ctx.fillRect(barX, barY, hpBarWidth * hpRatio, hpBarHeight);

    //     ctx.strokeStyle = "#ffffff";
    //     ctx.lineWidth = 1;
    //     ctx.strokeRect(barX, barY, hpBarWidth, hpBarHeight);
    // }

    if (gameCleared) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ffcc00";
        ctx.font = "bold 48px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("VICTORY!", canvas.width / 2, canvas.height / 2);
    }

    if (partyHeroes.every(h => h.hp <= 0)) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ff4c4c";
        ctx.font = "bold 48px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
    }

    // Hero sprite boxes on canvas//
    partyHeroes.forEach(hero => {
        const hasSprite = 
        hero.sprite &&
        hero.sprite.complete &&
        hero.sprite.naturalWidth > 0;

        const anim = hero.attackAnim;
        const hasAttackSheet =
            anim &&
            anim.active &&
            hero.attackSheet &&
            hero.attackSheet.complete &&
            hero.attackSheet.naturalWidth > 0;

        if (hasAttackSheet) {
            const frameWidth = hero.attackSheet.naturalWidth / anim.totalFrames;
            const frameHeight = hero.attackSheet.naturalHeight;
            const sx = anim.currentFrame * frameWidth;
            const drawW = hero.width * (anim.scaleW ?? 1);
            const drawH = hero.height * (anim.scaleH ?? 1);
            const drawX = hero.x + (anim.offsetX ?? 0);
            const drawY = hero.y + (anim.offsetY ?? 0);

            ctx.drawImage(
                hero.attackSheet,
                sx,
                0,
                frameWidth,
                frameHeight,
                drawX,
                drawY,
                drawW,
                drawH
            );

            anim.tickCount++;
            if (anim.tickCount >= anim.ticksPerFrame) {
                anim.tickCount = 0;
                anim.currentFrame++;
                if (anim.currentFrame >= anim.totalFrames) {
                    anim.currentFrame = 0;
                    anim.active = false;
                }
            }
        }else if (hasSprite) {
            ctx.drawImage(hero.sprite, hero.x, hero.y, hero.width, hero.height);
    
        } else {
        ctx.fillStyle = hero.color;
        ctx.fillRect(hero.x, hero.y, hero.width, hero.height);
     
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.strokeRect(hero.x, hero.y, hero.width, hero.height);

        ctx.fillStyle = "#16161c";
        ctx.fillRect(hero.x + (hero.width * 0.2), hero.y, hero.width * 0.6, hero.height * 0.25);
    }
    //floating name above hero//
        // ctx.fillStyle = "#f0f0f5";
        // ctx.font = "14px sans-serif";
        // ctx.textAlign = "center";
        // ctx.fillText(hero.name, hero.x + hero.width / 2, hero.y - 10);
    });

    // Bottom HUD bar//
    ctx.fillStyle = "#16161c";
    ctx.fillRect(0, 580, canvas.width, 140);

    ctx.strokeStyle = "#7b7b85";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 580);
    ctx.lineTo(canvas.width, 580);
    ctx.stroke();

    // Party status cards (up to 3 heroes)//
    const cardWidth = 360;
    const cardHeight = 115;
    const startX = 60;
    const spacing = 40;

    partyHeroes.forEach((hero, index) => {
        const cx = startX + index * (cardWidth + spacing);
        const cy = 600;

        ctx.fillStyle = "#20202a";
        ctx.fillRect(cx, cy, cardWidth, cardHeight);

        if (index === activeHeroIndex && currentTurn === "PLAYER_TURN") {
            ctx.strokeStyle = "#ffcc00";
            ctx.lineWidth = 3;
        } else {
            ctx.strokeStyle = "#3d3d4d";
            ctx.lineWidth = 2;
        }
        ctx.strokeRect(cx, cy, cardWidth, cardHeight);

        ctx.fillStyle = "#ffcc00";
        ctx.font = "bold 18px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`${hero.name} (${hero.job}) LVL ${hero.level}`, cx + 18, cy + 26);

        const barX = cx + 18;
        const barWidth = cardWidth - 36;
        const barHeight = 16;


    //Hp Bar//
        
        const hpRatio =  hero.hp > 0 ? Math.max(0, Math.min(1, hero.hp / hero.maxHp)) : 0;
        const hpLabelY = cy +44;
        const hpBarY = cy + 49;

        
        ctx.fillStyle = "#f0f0f5";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`HP: ${hero.hp} / ${hero.maxHp}`, barX, hpLabelY);

        ctx.fillStyle = "#121218"
        ctx.fillRect(barX, hpBarY, barWidth, barHeight);

        ctx.fillStyle = "#1b6d37";
        ctx.fillRect(barX, hpBarY, barWidth * hpRatio, barHeight);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, hpBarY, barWidth, barHeight);

        //MP Bar//
        const mpRatio = hero.maxMp > 0 ? Math.max(0, Math.min(1, hero.mp / hero.maxMp)) : 0;
        const mpLabelY = cy + 77;
        const mpBarY = cy + 82;

        ctx.fillStyle = "#f0f0f5";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText(`MP: ${hero.mp} / ${hero.maxMp}`, barX, mpLabelY);

        ctx.fillStyle = "#121218";
        ctx.fillRect(barX, mpBarY, barWidth, barHeight);

        ctx.fillStyle = "#3498db";
        ctx.fillRect(barX, mpBarY, barWidth * mpRatio, barHeight);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, mpBarY, barWidth, barHeight);

    });

    requestAnimationFrame(gameLoop);
}

updateTurnState();
gameLoop();