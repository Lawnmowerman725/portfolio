"use strict";
const app = new PIXI.Application({
    width: 800,
    height: 450,
    backgroundColor: 0xDDDDDD
});
document.body.appendChild(app.view);

// constants
const sceneWidth = app.view.width;
const sceneHeight = app.view.height;

// pre-load the images
app.loader.
    add([
        "images/ink-tank.png",
        "images/reset-normal.png",
        "images/reset-hover.png",
        "images/ink-platform.png",
        "images/background1.jpg",
        "images/background2.jpg",
        "images/background3.jpg",
        "images/background4.jpg",
        "images/level-complete.png",
        "images/laser-gun.png",
        "images/bolt.png",
        "images/given-platform.png"
    ]);
app.loader.onComplete.add(setup);
app.loader.load();

// aliases
let stage;

// game variables
let gameScene;
let background;
let player, inkTank, remainingInk, levelFlag;
const inkPos = 10;

let userPlatforms = [];
let stagePlatforms = [];
let stageWeapons = [];
let lasers = [];

let playerTextures;
let platformTextures;
let laserTextures;
let laserGunTextures;
let flagTextures;
let basicPlatform;

let ink = 10;
let maxInk = 10;
let levelNum = 0;
let paused = true;
let ableToMakePlatform = true;
let levelComplete = false;

let deltaX = 0;
let deltaY = 0;
let onGround = false;
let rightPressed = false;
let leftPressed = false;
const horiSpeed = 4;
let vertSpeed = 0;
const playerSize = 40;
const halfSize = 20;
let previousAnimationIndex = 0;

let deathSound;
let jumpSound;
let laserSound;
let completeSound;
let platformSound;


let levels = [];

function setup() {
    stage = app.stage;

    // Create the main scene
    gameScene = new PIXI.Container();
    stage.addChild(gameScene);

    // Load sprite sheets
    playerTextures = loadPlayerSpriteSheet();
    platformTextures = loadSpriteSheet("images/ink-platform.png", 200, 200, 8);
    laserTextures = loadSpriteSheet("images/bolt.png", 13, 39, 3);
    laserGunTextures = loadSpriteSheet("images/laser-gun.png", 50, 50, 4);
    flagTextures = loadSpriteSheet("images/flag.png", 64, 64, 4);

    // Key events
    document.addEventListener('keypress', keysPressed);
    document.addEventListener('keyup', keysUp);

    // Load Sounds    
    deathSound = new Howl({
        src: ['sounds/death-sfx.wav']
    });
    jumpSound = new Howl({
        src: ['sounds/jump-sfx.wav']
    });
    laserSound = new Howl({
        src: ['sounds/laser-sfx.wav']
    });
    completeSound = new Howl({
        src: ['sounds/level-complete-sfx.wav']
    });
    platformSound = new Howl({
        src: ['sounds/platform-sfx.wav']
    });

    // Initialize Levels

    // Level 1
    levels.push({
        playerStart: {
            x: 100,
            y: 350,
            onGround: true,
            spriteIndex: 0
        },
        flagStart: {
            x: 700,
            y: 100
        },
        givenPlatforms: [
            new PlayerPlatform(platformTextures, true, 0, sceneHeight-100, sceneWidth, 100),
            new PlayerPlatform(platformTextures, true, sceneWidth-200, 100, 200, 50),
        ],
        givenObstacles: [

        ],
        backgroundPath: "images/background1.jpg",
        inkMax: 2
    })

    // Level 2
    levels.push({
        playerStart: {
            x: 100,
            y: 350,
            onGround: true,
            spriteIndex: 0
        },
        flagStart: {
            x: 750,
            y: 350
        },
        givenPlatforms: [
            new PlayerPlatform(platformTextures, true, 0, sceneHeight-100, sceneWidth-350, 100),
            new PlayerPlatform(platformTextures, true, sceneWidth-200, -50, 200, 300),
            new PlayerPlatform(platformTextures, true, 300, 100, 150, 300),
            new PlayerPlatform(platformTextures, true, sceneWidth-200, 350, 200, 100)
        ],
        givenObstacles: [

        ],
        backgroundPath: "images/background2.jpg",
        inkMax: 3
    })

    // Level 3
    levels.push({
        playerStart: {
            x: 62,
            y: 350,
            onGround: true,
            spriteIndex: 0
        },
        flagStart: {
            x: 100,
            y: 100
        },
        givenPlatforms: [
            new PlayerPlatform(platformTextures, true, 0, 400, sceneWidth, 50),
            new PlayerPlatform(platformTextures, true, -50, 150, sceneWidth-200, 20),
            new PlayerPlatform(platformTextures, true, sceneWidth-100, 0, 100, 50),
            new PlayerPlatform(platformTextures, true, sceneWidth-125, 300, 125, 150),
            new PlayerPlatform(platformTextures, true, 0, 350, 125, 100),
            new PlayerPlatform(platformTextures, true, 0, 100, 175, 70)
        ],
        givenObstacles: [
            new LaserGun(laserGunTextures, Math.PI/2, 206, 125),
            new LaserGun(laserGunTextures, Math.PI/-2, 640, sceneHeight-75),
            new LaserGun(laserGunTextures, 3*Math.PI/-4, 680, 70),
            
        ],
        backgroundPath: "images/background3.jpg",
        inkMax: 2
    })

    // Level 4
    levels.push({
        playerStart: {
            x: 75,
            y: 200,
            onGround: true,
            spriteIndex: 0
        },
        flagStart: {
            x: 750,
            y: 250
        },
        givenPlatforms: [
            new PlayerPlatform(platformTextures, true, 0, 200, 150, 250),
            new PlayerPlatform(platformTextures, true, 250, -200, 550, 250),
            new PlayerPlatform(platformTextures, true, sceneWidth-100, 250, 100, 50)
        ],
        givenObstacles: [
            new LaserGun(laserGunTextures, 0, 200, sceneHeight-35),
            new LaserGun(laserGunTextures, 0, 300, sceneHeight-35),
            new LaserGun(laserGunTextures, 0, 400, sceneHeight-35),
            new LaserGun(laserGunTextures, 0, 500, sceneHeight-35),
            new LaserGun(laserGunTextures, 0, 600, sceneHeight-35),
            new LaserGun(laserGunTextures, Math.PI, 300, 85),
            new LaserGun(laserGunTextures, Math.PI, 400, 85),
            new LaserGun(laserGunTextures, Math.PI, 500, 85),
            new LaserGun(laserGunTextures, Math.PI, 600, 85),
        ],
        backgroundPath: "images/background4.jpg",
        inkMax: 5
    })
    

    // Start update loop
    app.ticker.add(gameLoop);

    // Load level 1
    loadLevel(levelNum);

    // Start listening for click events on the canvas
    app.view.onclick = clickEvent;
}

// Used when loading a new level, clears the pixi container and load it with the level's objects
function loadLevel(levelIndex) {
    paused = true;

    // Grab the level in question
    let level = levels[levelIndex]

    // Clear current container
    stagePlatforms = [];
    lasers = [];
    stageWeapons = [];
    gameScene.removeChildren();

    // Set the background image
    background = new PIXI.Sprite(app.loader.resources[level.backgroundPath].texture);
    gameScene.addChild(background);

    // Create player
    player = new Player(playerTextures[level.playerStart.spriteIndex]);
    player.x = level.playerStart.x;
    player.y = level.playerStart.y;
    onGround = level.playerStart.onGround;
    gameScene.addChild(player);

    // Create flag
    levelFlag = new PIXI.AnimatedSprite(flagTextures);
    levelFlag.animationSpeed = 1 / 7;
    levelFlag.anchor.set(0.5, 1)
    levelFlag.x = level.flagStart.x;
    levelFlag.y = level.flagStart.y;
    levelFlag.play();
    gameScene.addChild(levelFlag);

    // Create level platforms
    level.givenPlatforms.forEach(platform => {
        gameScene.addChild(platform);
    })
    stagePlatforms = level.givenPlatforms;

    // Create level obstacles
    level.givenObstacles.forEach(weapon => {
        gameScene.addChild(weapon);
    })
    stageWeapons = level.givenObstacles;

    // Clear button and Ink Meter
    maxInk = level.inkMax;
    ink = level.inkMax;
    createHud();

    // Get dat shit off da screen
    clearInk();
}

// Change the ink meter to the correct display
function updateRemainingInk() {
    if (remainingInk != null) {
        remainingInk.clear();
        let inkHeight = 102 * (ink / maxInk);
        remainingInk.beginFill(0x111111);
        remainingInk.drawRect(inkPos + 3, inkPos + 15 + (102 - inkHeight), 20, inkHeight);
    }
}

// What happens when someone clicks on the canvas
function clickEvent() {
    // Clicking to move to the next level
    if (levelComplete) {
        if (levelNum >= levels.length - 1) return; // If final level do nothing

        // Increase level number and load the next level
        levelComplete = false;
        levelNum++;
        loadLevel(levelNum);
        return;
    }

    // Making da platforms
    if (ink > 0 && ableToMakePlatform) {
        changeInkBy(-1);
        let plat = new PlayerPlatform(platformTextures);
        userPlatforms.push(plat);
        gameScene.addChild(plat);
        platformSound.play()
    }
}

// Remove all player made platforms and recharge the ink meter
function clearInk() {
    if (levelComplete) return;
    userPlatforms.forEach(p => gameScene.removeChild(p));
    userPlatforms = [];
    ink = maxInk;
    changeInkBy(0);

    // Move player back to start
    death();
}

// Moving the player back to start, also re-initializes level
function death(playSound = false) {
    // Reset player
    player.x = levels[levelNum].playerStart.x;
    player.y = levels[levelNum].playerStart.y;
    player.scale.x = 1;
    setPlayerAnimation(levels[levelNum].playerStart.spriteIndex);
    player.vertSpeed = 0;
    player.horiSpeed = 0;
    paused = true;

    // Reset turrets, get rit of lasers
    stageWeapons.forEach(weapon => {
        weapon.fireTimer = 90 + Math.floor(Math.random() * 60);
    });
    lasers.forEach(laser => {
        gameScene.removeChild(laser)
    })
    lasers = [];

    // Play death sound if meant to
    if (playSound) deathSound.play();

}

// Create the ink tank and clear button
function createHud() {

    let buttonStyle = new PIXI.TextStyle({
        fill: 0xFF0000,
        fontSize: 48,
        fontFamily: "Futura"
    });

    changeInkBy(0);

    let clearButton = new PIXI.Sprite(app.loader.resources["images/reset-normal.png"].texture);
    clearButton.style = buttonStyle;
    clearButton.x = sceneWidth - 100;
    clearButton.y = sceneHeight - 70;
    clearButton.interactive = true;
    clearButton.buttonMode = true;
    clearButton.on("pointerup", clearInk);
    clearButton.on('pointerover', hoverClear);
    clearButton.on('pointerout', offHover);
    gameScene.addChild(clearButton);

    // Ink Tank
    remainingInk = new PIXI.Graphics();
    updateRemainingInk();
    gameScene.addChild(remainingInk);

    inkTank = new PIXI.Sprite(app.loader.resources["images/ink-tank.png"].texture);
    inkTank.x = inkPos;
    inkTank.y = inkPos;
    inkTank.width = 26;
    inkTank.height = 120;
    gameScene.addChild(inkTank);
}

// Style for hovering over the clear button
function hoverClear() {
    this.alpha = 0.7;
    this.texture = app.loader.resources["images/reset-hover.png"].texture;
    ableToMakePlatform = false;
}

function offHover() {
    this.alpha = 1.0;
    this.texture = app.loader.resources["images/reset-normal.png"].texture;
    ableToMakePlatform = true;
}

// Changes the remaining ink and updates the meter's display
function changeInkBy(value) {
    ink += value;
    updateRemainingInk();
}

// When releasing a key
function keysUp(e) {
    if (e.code === "KeyD") {
        rightPressed = false;
    }
    if (e.code === "KeyA") {
        leftPressed = false;
    }
    if (e.code === 'KeyW' && vertSpeed < 0) { // this is what allows the user to change jump height by releasing the jump butt
        vertSpeed = 0;
    }
}

// When keys are pressed down
function keysPressed(e) {
    if (paused) vertSpeed = 0; // reset the verticle speed
    if (levelComplete) return;
    paused = false; // start the level if at the frozen state

    // Jumping
    if (e.code === 'KeyW' && onGround) {
        vertSpeed -= 5;
        jumpSound.play();
        onGround = false;
    }

    // Walkin 'ere
    if (e.code === 'KeyA') {
        leftPressed = true;
    }

    if (e.code === 'KeyD') {
        rightPressed = true;
    }

}


// Do things based on keys pressed bozo
function getInput(dT) {
    if (leftPressed) { // move left
        deltaX = -horiSpeed * dT;
        player.scale.x = -1;
    }
    else if (rightPressed) { // move right
        deltaX = horiSpeed * dT;
        player.scale.x = 1;
    }
    else { // dont move
        deltaX = 0;
    }
    vertSpeed += 0.19 * dT; // build downward speed
}

function movePlayer() { // move player and also check for fall deaths and flag touch
    if (player != null) {
        player.x += deltaX;
        player.y += vertSpeed;

        // Side borders
        if (player.x < 20) {
            player.x = 20;
        }
        if (player.x > sceneWidth - halfSize) {
            player.x = sceneWidth - halfSize;
        }

        // Touch dat flag yo
        if (levelFlag != null && levelFlag.containsPoint(new PIXI.Point(player.x, player.y))) {
            levelComplete = true;
            completeSound.play();
            paused = true;

            // Show the funny text
            let completeLabel = new PIXI.Sprite(app.loader.resources["images/level-complete.png"].texture);
            completeLabel.anchor.set(0.5, 0.5);
            completeLabel.x = sceneWidth / 2;
            completeLabel.y = sceneHeight / 2;
            gameScene.addChild(completeLabel);
        }

        // Fall down
        if (player.y > sceneHeight + playerSize) {
            death(true);
        }
    }
}

// Big big boy
// Checks collisions for created platforms and level platforms
function collisions() {
    if (player == null) return;
    let smallestMove = vertSpeed; // Used to move as close to a platform w/o touching it

    // VERTICAL COLLISIONS
    if (vertSpeed != 0) {
        userPlatforms.forEach(platform => {
            // If moving toward the platform,
            if (Math.abs(platform.y - player.y - vertSpeed) < Math.abs(platform.y - player.y)) {
                for (let movedY = 0; Math.abs(movedY) <= Math.abs(vertSpeed); movedY += Math.sign(vertSpeed)) {

                    // Calculate the corner of the player nearest to the platform
                    let playerNearestCornerX;
                    let playerNearestCornerY;
                    if (player.x > platform.x) {
                        playerNearestCornerX = player.x - halfSize;
                    } else {
                        playerNearestCornerX = player.x + halfSize;
                    }
                    if (player.y - halfSize > platform.y) {
                        playerNearestCornerY = player.y - playerSize;
                    } else {
                        playerNearestCornerY = player.y;
                    }

                    // If this corner is inside the platform,
                    if (platform.containsPoint(new PIXI.Point(playerNearestCornerX, playerNearestCornerY))) {

                        // Set the biggest possible movement to what was possible and gtfo
                        if (Math.abs(smallestMove) > Math.abs(movedY)) {
                            smallestMove = movedY;
                        }
                        onGround = true;
                        break;
                    }
                }
            }
        });

        stagePlatforms.forEach(platform => {
            // If moving toward the platform,
            if (Math.abs(platform.y - player.y - vertSpeed) < Math.abs(platform.y - player.y)) {
                for (let movedY = 0; Math.abs(movedY) <= Math.abs(vertSpeed); movedY += Math.sign(vertSpeed)) {

                    // Calculate the corner of the player nearest to the platform
                    let playerNearestCornerX;
                    let playerNearestCornerY;
                    if (player.x > platform.x) {
                        playerNearestCornerX = player.x - halfSize;
                    } else {
                        playerNearestCornerX = player.x + halfSize;
                    }
                    if (player.y - halfSize > platform.y) {
                        playerNearestCornerY = player.y - playerSize;
                    } else {
                        playerNearestCornerY = player.y;
                    }

                    // If this corner is inside the platform,
                    if (platform.containsPoint(new PIXI.Point(playerNearestCornerX, playerNearestCornerY))) {

                        // Set the biggest possible movement to what was possible and gtfo
                        if (Math.abs(smallestMove) > Math.abs(movedY)) {
                            smallestMove = movedY;
                        }
                        onGround = true;
                        break;
                    }
                }
            }
        });
    }
    
    // Move the biggest move w/o touching platform
    if (smallestMove != vertSpeed) {
        player.y += smallestMove - 1;
        vertSpeed = 0;
        onGround = true;
    }

    // HORIZONTAL COLLISIONS
    smallestMove = deltaX;
    if (deltaX != 0) {
        userPlatforms.forEach(platform => {
            // If moving toward the platform,
            if (Math.abs(platform.x - player.x - deltaX) < Math.abs(platform.x - player.x)) {
                let platformX = platform.x - platform.width / 2;
                let platformY = platform.y - platform.height / 2;
                for (let movedX = 0; Math.abs(movedX) <= Math.abs(deltaX); movedX += Math.sign(deltaX)) {

                    // Calculate the corner of the player nearest to the platform
                    let playerNearestCornerX;
                    let playerNearestCornerY;
                    if (player.x > platform.x) {
                        playerNearestCornerX = player.x - halfSize;
                    } else {
                        playerNearestCornerX = player.x + halfSize;
                    }
                    if (player.y - halfSize > platform.y) {
                        playerNearestCornerY = player.y - playerSize;
                    } else {
                        playerNearestCornerY = player.y;
                    }

                    // If this corner is inside the platform,
                    if (platform.containsPoint(new PIXI.Point(playerNearestCornerX, playerNearestCornerY))) {

                        // Set the biggest possible movement to what was possible and gtfo
                        if (Math.abs(deltaX) > Math.abs(movedX)) {
                            deltaX = movedX;
                        }
                        break;
                    }
                }
            }
        });
        stagePlatforms.forEach(platform => {
            // If moving toward the platform,
            if (Math.abs(platform.x - player.x - deltaX) < Math.abs(platform.x - player.x)) {
                let platformX = platform.x - platform.width / 2;
                let platformY = platform.y - platform.height / 2;
                for (let movedX = 0; Math.abs(movedX) <= Math.abs(deltaX); movedX += Math.sign(deltaX)) {

                    // Calculate the corner of the player nearest to the platform
                    let playerNearestCornerX;
                    let playerNearestCornerY;
                    if (player.x > platform.x) {
                        playerNearestCornerX = player.x - halfSize;
                    } else {
                        playerNearestCornerX = player.x + halfSize;
                    }
                    if (player.y - halfSize > platform.y) {
                        playerNearestCornerY = player.y - playerSize;
                    } else {
                        playerNearestCornerY = player.y;
                    }

                    // If this corner is inside the platform,
                    if (platform.containsPoint(new PIXI.Point(playerNearestCornerX, playerNearestCornerY))) {

                        // Set the biggest possible movement to what was possible and gtfo
                        if (Math.abs(deltaX) > Math.abs(movedX)) {
                            deltaX = movedX;
                        }
                        break;
                    }
                }
            }
        });
    }

    // Move the biggest move w/o touching platform
    if (smallestMove != deltaX) {
        player.x -= 2 * Math.sign(smallestMove);
    }
}

// Set the player's animation based on verticalSpeed
function playerAnimation() {
    if (vertSpeed < 0) {
        setPlayerAnimation(2);
    } else if (vertSpeed > 0.5) {
        setPlayerAnimation(1);
    } else {
        setPlayerAnimation(0);
    }

}

// happens every frame
function gameLoop(dT) {
    if (paused || player == null) return;

    // onGround sucks so much idk why it worked sometimes but now it works all the times
    if (vertSpeed > .5) {
        onGround = false;
    }

    getInput(dT); // Set the anticipated movement based on player input
    collisions(); // Try the anticipated movement, and do what you can without colliding
    playerAnimation(); // Set the animation or whatever
    movePlayer(); // Actually move the player if they did not collide

    // Weapon / Turret action
    stageWeapons.forEach(weapon => {
        if (weapon.tryToFire(dT)) { // Attempt to fire or decrease wait timer
            
            // Create a laser
            let newLaser = weapon.createLaser(laserTextures)
            lasers.push(newLaser);
            gameScene.addChild(newLaser);
            laserSound.play();
        }
    })

    // laser action
    lasers.forEach(laser => {

        // Move in direction
        laser.moveLaser(dT);

        // If out of bounds, flag for deletion
        if (laser.x > sceneWidth + 20 || laser.x < -20 || laser.y > sceneWidth + 20 || laser.y < -20) {
            laser.isAlive = false;
            gameScene.removeChild(laser);
        }

        // If hit a user platform, flag for deletion
        userPlatforms.every(platform => {
            if (platform.containsPoint(new PIXI.Point(laser.x, laser.y))) {
                laser.isAlive = false;
                gameScene.removeChild(laser);
                return false;
            }
            return true;
        })

        // If laser hits the player, defeat player
        if (laser.isAlive && player != null && player.containsPoint(new PIXI.Point(laser.x, laser.y))) {
            death(true);
        }
    })

    // delete flagged lasers
    lasers = lasers.filter(laser => laser.isAlive == true);
}

// Load all of the player's sprites
function loadPlayerSpriteSheet() {
    const width = 40;
    const height = 40;
    let allTextures = [[], [], []];

    // Idle animation
    let spriteSheet = PIXI.BaseTexture.from("images/player-idle.png");
    for (let i = 0; i < 3; i++) {
        let frame = new PIXI.Texture(spriteSheet, new PIXI.Rectangle(i * width, 0, width, height));
        allTextures[0].push(frame);
    }

    // Fall animation
    spriteSheet = PIXI.BaseTexture.from("images/player-fall.png");
    for (let i = 0; i < 4; i++) {
        let frame = new PIXI.Texture(spriteSheet, new PIXI.Rectangle(i * width, 0, width, height));
        allTextures[1].push(frame);
    }

    // Rise animation
    spriteSheet = PIXI.BaseTexture.from("images/player-up.png");
    for (let i = 0; i < 4; i++) {
        let frame = new PIXI.Texture(spriteSheet, new PIXI.Rectangle(i * width, 0, width, height));
        allTextures[2].push(frame);
    }

    return allTextures;
}

// Set the player's animation, 0 is idle, 1 is Fall, 2 is Jump
function setPlayerAnimation(index = 0) {
    if (player != null && previousAnimationIndex != index) {
        player.textures = playerTextures[index];
        switch (index) {
            case 0:
                player.animationSpeed = 1 / 7;
                break;
            case 1:
                player.animationSpeed = 1 / 4;
                break;
            case 2:
                player.animationSpeed = 1 / 4;
                break;
        }
        player.play();
    }
    previousAnimationIndex = index;
}

// Give it a sprite sheet, it returns an array of textures. Perfect for animated sprites and speedy casserole
function loadSpriteSheet(imagePath, width, height, numFrames) {
    let spriteSheet = PIXI.BaseTexture.from(imagePath);
    let textures = [];
    for (let i = 0; i < numFrames; i++) {
        let frame = new PIXI.Texture(spriteSheet, new PIXI.Rectangle(i * width, 0, width, height));
        textures.push(frame);
    }

    return textures;
}