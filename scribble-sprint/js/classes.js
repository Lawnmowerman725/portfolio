"use strict";

// Most classes are self-explanitory, but i'll explain some special things
class Player extends PIXI.AnimatedSprite {
    constructor(myTextures, x = 70, y = 100) {
        super(myTextures);
        this.anchor.set(.5, 1);
        this.scale.set(1);
        this.x = x;
        this.y = y;
        this.scale.x = 1;
        this.animationSpeed = 1 / 7;
        this.play();
    }
}

class Laser extends PIXI.AnimatedSprite {
    constructor(myTextures, direction, x, y) {
        super(myTextures);
        this.anchor.set(0.5, 0.5);
        this.rotation = direction;
        this.x = x;
        this.y = y;
        this.speed = 5;
        this.isAlive = true;
        this.animationSpeed = 1 / 4;
        this.play();
    }

    moveLaser(dT) { // Will move in the same direction of its parent
        this.x += this.speed * Math.cos(-this.rotation + Math.PI / 2) * dT;
        this.y -= this.speed * Math.sin(-this.rotation + Math.PI / 2) * dT;
    }
}

class LaserGun extends PIXI.AnimatedSprite {
    constructor(myTextures, direction, x, y) {
        super(myTextures);
        this.anchor.set(0.5, 0.3);
        this.rotation = direction;
        this.x = x;
        this.y = y;
        this.speed = 2;
        this.fireTimer = 100 + Math.random() * 100;
        this.animationSpeed = 1 / 6;
        this.play();
    }

    // Will decrease the timer, and returns true once the timer is up
    tryToFire(dT) {
        this.fireTimer -= dT;
        if (this.fireTimer < 0) {
            this.fireTimer = 100 + Math.random() * 100;
            return true;
        }
        return false;
    }

    // Creates a laser at its current position and rotation
    createLaser(textures) {
        return new Laser(textures, this.rotation, this.x, this.y);
    }
}

// Two types of platforms in one class: user created and game created
class PlayerPlatform extends PIXI.AnimatedSprite {
    constructor(textureArray, defined = false, x = 0, y = 0, width = 50, height = 50) { // Game created platforms use all params, user ones ignore everything past defined
        super(textureArray);
        this.anchor.set(0.5, 0.5);
        this.scale.set(1);
        if (!defined) { // if made by the user, go to mouse
            let myMouse = app.renderer.plugins.interaction.mouse.global;
            this.x = myMouse.x;
            this.y = myMouse.y;
        } else { // for platforms created by the game
            this.x = x + width / 2;
            this.y = y + height / 2;
        }
        this.width = width;
        this.height = height;
        this.animationSpeed = 0.5;
        this.loop = false;
        this.play();
    }
}
