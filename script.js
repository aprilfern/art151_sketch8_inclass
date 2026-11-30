//SKETCH 8
//COMPLETED BY: April Fernandez
///DATE: 11/16/2026
nn.on("load", () => {


  // KAPLAY SETUP

  kaplay({
buttons: {
      moveUp: {
        keyboard: ["up", "w"],
        gamepad: ["dpad-up"],
      },
      moveDown: {
        keyboard: ["down", "s"],
        gamepad: ["dpad-down"],
      },
      moveLeft: {
        keyboard: ["left", "a"],
        gamepad: ["dpad-left"],
      },
      moveRight: {
        keyboard: ["right", "d"],
        gamepad: ["dpad-right"],
      },
    },
    
    // background color
    
    // background settings
    background: [125, 154, 184],
  });


  // GLOBAL VARIABLES

  const SPEED = 120;
  const JUMP_FORCE = 500;
  const DEADZONE = 0.15;

  let cluckSound;
  let isPlaying = false;
  let bgm;
  let timeLeft = 30;
  let gameScore = 0;
  let spawnSide = "left";


  // SPRITES
  loadSprite("player", "assets/dogWalk.png", {
    sliceX: 4,
    sliceY: 4,
    anims: {
      forward: {
        from: 11,
        to: 14,
        speed: 5,
        loop: true,
      },
      "left": {
        from: 4,
        to: 7,
        speed: 10,
        loop: true,
      },
      "right": {
        from: 8,
        to: 11,
        speed: 10,
        loop: true,
      },
      back: {
        from: 0,
        to: 3,
        speed: 10,
        loop: true,
      },
    },
  });

  loadSprite("playeridle", "assets/dogIdle.png", {
    sliceX: 4,
    sliceY: 4,
    anims: {
      "idle": {
        from: 0,
        to: 15,
        speed: 5,
        loop: true,
      },
    },
  });

  loadSprite("chicken", "assets/chicken.png");
  loadSprite("egg", "assets/Egg_item.png");

  // AUDIO ASSETS
  loadSound("chickenSound", "assets/chickenSound.mp3");
  loadSound("beanVoice", "assets/bean_voice.wav");
  loadSound("collect", "assets/collect.mp3");
  loadMusic("bgm", "assets/scarletmusic.mp3");


  // HELPERS

  function playChicken () {
    if (!isPlaying) {
      isPlaying = true;

      cluckSound = play("chickenSound", {
        volume: 0.05,
      });

      cluckSound.onEnd(() => {
        isPlaying = false;
      });
    }
  }

  function makePlatform (x, y, w, colorValue) {
    add([
      rect(w, 24),
      area(),
      outline(1.5),
      pos(x, y),
      body({
        isStatic: true
      }),
      color(colorValue),
      "platform"
    ]);
  }

  function spawnEgg () {
    add([
      sprite("egg"),
      pos(rand(0, width()), rand(0, height())),
      scale(rand(0.5, 1.5)),
      rotate(rand(0, 180)),
      area(),
      scale(1.2),
      anchor("center"),
      "egg",
    ]);
  }

  function spawnchicken () {
    const fly = add([
      sprite("chicken"),
      pos(
        rand(100, width() - 100),
        rand(100, height() - 100)
      ),
      area(),
      scale(2.5),
      anchor("center"),
      "chicken",
    ]);

    wait(rand(3, 30), () => {
      if (fly.exists()) {
        destroy(fly);
      }
    });
  }

  function spawnChickenWave () {
    const amount = randi(2, 5);

    for (let i = 0; i < amount; i++) {
      spawnchicken();
    }
  }


  
  
  // GAME SCENE SETUP
  
  //LVL 1

  scene("level1", () => {

    setGravity(640);

    let facing = RIGHT;


    const scoreText = add([
      text(gameScore.toString(), {
        size: 24,
      }),
      pos(24, 24),
      color (BLACK),
    ]);

    const timer = add([
      text(timeLeft.toFixed(0)),
      pos(width() - 24, 24),
      anchor("topright"),
      color(BLACK)
    ]);

    const player = add([
      sprite("player"),
      pos(center()),
      anchor("center"),
      area({
        scale: vec2(0.45, 0.35),
        offset: vec2(0, 12),
      }),
      scale(1.2),
      body({
        jumpForce: JUMP_FORCE,
      }),
      doubleJump(),
    ]);

    player.play("forward");
    
    const levelExit = add([
    rect(10,height()),
    pos(width()-10,0),
    area(),
      color(BLUE),
    "levelExit",
]);

    // PLATFORMS

    makePlatform(0, height() - 24, width(), MAGENTA);
    for (let i = 0; i < 7; i++) {

      makePlatform(

        rand(0, width() - 250),

        height() - 150 - (i * 100),

        rand(50, 300),

        rgb(rand(0, 255), 0, rand(0, 255))

      );

    }
    // EGGS

    for (let i = 0; i < 5; i++) {
      spawnEgg();
    }

    loop(5, spawnEgg);

    // CHICKEN SPAWNING

    spawnChickenWave();
    loop(15, spawnChickenWave);

    // CONTROLS

    onButtonDown("moveRight", () => {
      player.move(SPEED, 0);
      facing = RIGHT;
      playChicken();
      player.play("right");
    });

    onButtonDown("moveLeft", () => {
      player.move(-SPEED, 0);
      facing = LEFT;
      playChicken();
      player.play("left")
    });

    onButtonDown("moveUp", () => {
      player.doubleJump();
      player.play('forward')
    });

    onButtonDown("moveDown", () => {
      player.move(0, -SPEED);
      player.play("back")
    });

    // PROJECTILES

    function shoot () {
      add([
        circle(4),
        color(BLACK),
        pos(player.pos),
        anchor("center"),
        area(),
        move(facing, 500),
        offscreen({
          destroy: true
        }),
        "bullet",
      ]);
    }

    onGamepadButtonPress("south", shoot);
    onKeyPress("f", shoot);

    // TIMER & ANALOG MOVEMENT
    onUpdate(() => {

      const moveDir = getGamepadStick("left");

      if (moveDir.len() > DEADZONE) {
        player.move(moveDir.scale(SPEED));
      }

      timeLeft -= dt();

      timer.text = timeLeft.toFixed(1);

      if (timeLeft <= 0) {
        go("win");
      }
    });

    // COLLISION

    player.onCollide("egg", (s) => {

      destroy(s);

      play("collect");

      gameScore++;
      scoreText.text = gameScore.toString();
    });

    player.onCollide("chicken", () => {
      go("lose");
    });

    onCollide("bullet", "chicken", (bullet, fly) => {

      destroy(bullet);
      destroy(fly);

      gameScore += 5;
      scoreText.text = gameScore.toString();
    });
    
    const fade = add([
    rect(width(), height()),
    pos(0, 0),
    color(BLACK),
    opacity(0),
    fixed(),
]);
      player.onCollide("levelExit", () => {

    tween(
        0,
        1,
        0.5,
        (value) => {
            fade.opacity = value;
        },
        easings.linear
    );

    wait(0.5, () => {

        spawnSide = "left";

        go("level2");

    });

});
  });
  

  
  // LVL 2
  scene("level2", () => {
console.log("LEVEL2");
    setGravity(640);

    let facing = RIGHT;
  
    const scoreText = add([
    text(gameScore.toString(), {
        size: 24,
    }),
    pos(24, 24),
      color(BLACK)
]);

const timer = add([
    text(timeLeft.toFixed(1)),
    pos(width() - 24, 24),
    anchor("topright"),
  color(BLACK)
]);

  

    const player = add([
        sprite("playeridle"),
        pos(spawnSide === "left" ? 150
          : width() - 150,
            height() / 2
        ),
        anchor("center"),
        area(),
        body({
            jumpForce: JUMP_FORCE,
        }),
        doubleJump(),
    ]);

    player.play("idle");
    
const returnExit = add([
    rect(10, height()),
    pos(0,0),
    area(),
      color(WHITE),
   // opacity(0),
    "returnExit",
]);
    // Ground
    makePlatform(
        0,
        height() - 24,
        width(),
       GREEN
    );

    // Random platforms
    for (let i = 0; i < 12; i++) {

        makePlatform(
            rand(0, width() - 300),
            rand(100, height() - 100),
            rand(100, 350),
            rgb(0, rand(100, 255), rand(100, 255))
        );

    }

    // Spawn Chicken
    spawnChickenWave();

    loop(20, () => {
        spawnChickenWave();
    });

    // controlls
    onButtonDown("moveRight", () => {
        player.move(SPEED, 0);
        facing = RIGHT;
        playChicken();
    });

    onButtonDown("moveLeft", () => {
        player.move(-SPEED, 0);
        facing = LEFT;
        playChicken();
    });

    onButtonDown("moveUp", () => {
        player.doubleJump();
    });

    function shoot() {
        add([
            circle(4),
            color(WHITE),
            pos(player.pos),
            area(),
            move(facing, 500),
            offscreen({ destroy: true }),
            "bullet",
        ]);
    }

    onGamepadButtonPress("south", shoot);
    onKeyPress("f", shoot);
    //collision
    onCollide("bullet", "chicken", (bullet, fly) => {

    destroy(bullet);
    destroy(fly);

    gameScore += 5;

    scoreText.text = gameScore.toString();

});
    player.onCollide("chicken", () => {
    go("lose");
});
    //egg
    for (let i = 0; i < 5; i++) {
    spawnEgg();
}

loop(5, spawnEgg);
    
    player.onCollide("egg", (s) => {

    destroy(s);

    play("collect");

    gameScore++;

    scoreText.text = gameScore.toString();

});
    //camera
     setCamScale(1.5);
    player.onUpdate(() => {
      camPos(player.pos);
     
    })
    
    //timer + analogue movement
 onUpdate(() => {

    const moveDir = getGamepadStick("left");

    if (moveDir.len() > DEADZONE) {
        player.move(moveDir.scale(SPEED));
    }

    timeLeft -= dt();

    timer.text = timeLeft.toFixed(1);

    scoreText.text = gameScore.toString();

    if (gameScore >= 50) {
        go("win");
    }

});
    player.onCollide("returnExit", () => {

    spawnSide = "right";

    go("level1");

});

});

  // WIN SCENE
  scene("win", (finalScore) => {

    add([
      text(`YOU WIN!\nScore: ${gameScore}`, {
        size: 32,
      }),
      pos(center()),
      anchor("center"),
      color(BLACK),
    ]);

    add([
      text("Press ENTER to play again"),
      pos(center().add(0, 120)),
      anchor("center"),
      color(BLACK),
    ]);
    

    onKeyPress("enter", () => {
      gameScore = 0;
      timeLeft=30;
      go("level1");
    });
  });


  // LOSE SCENE
  scene("lose", () => {

    add([
      text("YOU LOSE", {
        size: 48,
      }), color(BLACK),
      pos(center()),
      anchor("center"),
    ]);

    add([
      text("Press ENTER to try again"),
      pos(center().add(0, 80)),
      anchor("center"),
      color(BLACK),
    ]);

    onKeyPress("enter", () => {
      gameScore = 0;
      timeLeft=30;
      go("level1");
    });
  });


  // START MUSIC AFTER LOAD
  onLoad(() => {
    bgm = play("bgm", {
      loop: true,
      volume: 0.8,
    });
  });

  onKeyPress("space", () => {
    bgm.paused = !bgm.paused;
  });

  // START GAME
  go("level1");
});