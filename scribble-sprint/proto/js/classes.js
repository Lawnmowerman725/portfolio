class Player extends PIXI.Sprite {
    constructor(x = 70, y = 100) {
        super(playerTextures);
        this.anchor.set(.5, 1);
        this.scale.set(1);
        this.x = x;
        this.y = y;
        this.animationSpeed = 1/7;
        this.play();
        console.log("i am here");
    }
}

class RectPlatform extends PIXI.Sprite {    
    constructor(x = 0, y = 0, width = 50, height = 50) {
        super(app.loader.resources["images/example-platform.png"].texture);
        this.anchor.set(0, 0);
        this.scale.set(1);
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }
}

class PlayerPlatform extends PIXI.Sprite {    
    constructor(width = 50, height = 50) {
        super(app.loader.resources["images/user-platform.png"].texture);
        this.anchor.set(0.5, 0.5);
        this.scale.set(1);
        let myMouse = app.renderer.plugins.interaction.mouse.global;
        this.x = myMouse.x;
        this.y = myMouse.y;
        this.width = width;
        this.height = height;
    }
}

class Circle extends PIXI.Graphics{
    constructor(radius, color=0xFF0000, x=0, y=0){
        super();
        this.beginFill(color);
        this.drawCircle(0,0,radius);
        this.endFill();
        this.x=x;
        this.y=y;
        this.radius=radius;

        this.fwd=getRandomUnitVector();
        this.speed=50;
        this.isAlive=true;
    }

    move(dt=1/60){
        this.x += this.fwd.x * this.speed * dt;
        this.y += this.fwd.y * this.speed * dt;
    }

    reflectX(){
        this.fwd.x *= -1;
    }

    reflectY(){
        this.fwd.y *= -1;
    }
}

class Bullet extends PIXI.Graphics{
    constructor(color=0xFFFFFF, x=0, y=0){
        super();
        this.beginFill(color);
        this.drawRect(-2,-3, 4, 6);
        this.endFill();
        this.x=x;
        this.y=y;

        this.fwd = {x:0, y:-1};
        this.speed = 400;
        this.isAlive = true;
        Object.seal(this);
    }

    move(dt=1/60){
        this.x += this.fwd.x * this.speed * dt;
        this.y += this.fwd.y * this.speed * dt;
    }
}