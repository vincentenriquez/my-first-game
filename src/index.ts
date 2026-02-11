import { Application, Assets, Sprite, Graphics, Text, groupD8 } from 'pixi.js';

(async () => {
  // --- Create the application using v8 init() ---
  const app = new Application();
  await app.init({
    background: '#10bb35', // green
    resizeTo: window
  });
  document.body.appendChild(app.canvas);

  // --- Load bunny texture ---
  const texture = await Assets.load('https://pixijs.com/assets/bunny.png');

  // --- Create player bunny ---
  const bunny = Sprite.from(texture);
  bunny.anchor.set(0.5);
  bunny.x = app.canvas.width / 4;
  bunny.y = app.canvas.height / 2;
  bunny.scale.set(2);
  app.stage.addChild(bunny);

  // --- Create a reusable coin texture (gold circle) ---
  const coinG = new Graphics();
  coinG.beginFill(0xffd700);
  coinG.lineStyle(2, 0xcc9a00);
  coinG.drawCircle(0, 0, 12);
  coinG.endFill();
  const coinTexture = app.renderer.generateTexture(coinG);

  // --- Bunny physics ---
  let velocityY = 0;
  const gravity = 0.5;
  const jumpStrength = -10;

  // Spacebar input with single-jump guard
  let spaceHeld = false;
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !spaceHeld) {
      e.preventDefault();
      spaceHeld = true;
      velocityY = jumpStrength;
    }
    if (e.key === 'ArrowDown') {
      velocityY = -jumpStrength;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') spaceHeld = false;
  });

  // Pointer support (tap anywhere to jump)
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || e.pointerType === 'touch' || e.pointerType === 'pen') {
      velocityY = jumpStrength;
    }
  });

  // --- Enemies ---
  const enemies: Sprite[] = [];
  let enemySpeed = 4;

  function spawnEnemy() {
    const enemy = Sprite.from(texture);
    enemy.tint = 0xff0000; // red enemies
    enemy.anchor.set(0.5);
    enemy.x = app.canvas.width + 50;
    enemy.y = 60 + Math.random() * (app.canvas.height - 60 * 2);
    enemy.scale.set(2);
    app.stage.addChild(enemy);
    enemies.push(enemy);
  }

  spawnEnemy(); // first enemy immediately
  const spawnInterval = setInterval(spawnEnemy, 1500); // spawn every 1.5s

  // --- Coins (collectibles) ---
  const coins: Sprite[] = [];
  let coinSpeed = 3;

  function spawnCoin() {
    const coin = new Sprite(coinTexture);
    coin.anchor.set(0.5);
    coin.x = app.canvas.width + 30;
    // spawn within screen but keep a small margin from top/bottom
    const margin = 30;
    coin.y = margin + Math.random() * (app.canvas.height - margin * 2);
    coin.scale.set(1);
    app.stage.addChild(coin);
    coins.push(coin);
  }

  spawnCoin();
  const coinInterval = setInterval(spawnCoin, 1200); // spawn every 1.2s

  let invincible = false;

  // --- Score display ---
  let score = 0;
  const scoreStyle = {
    fontFamily: 'Arial',
    fontSize: 28,
    fill: 0xffffff,
    stroke: 0x000000,
    strokeThickness: 4
  };
  const scoreText = new Text(`Score: ${score}`, scoreStyle);
  scoreText.x = 16;
  scoreText.y = 16;
  app.stage.addChild(scoreText);

  // --- Small floating popups for coin feedback ---
  type Popup = { text: Text; life: number };
  const popups: Popup[] = [];

  // --- Game state ---
  let gameEnded = false;
  let gameTime = 0;

  let heath = 3

  function hit() {
    if (invincible) return;
    invincible = true;
    bunny.alpha = 0.5;
    heath -= 1;

    if (heath <= 0) {
        endGame();
        return;
    }

    setTimeout(() => {
        invincible = false;
        bunny.alpha = 1;
    }, 1000);
  }

  function endGame() {
    if (gameEnded) return;
    gameEnded = true;
    app.ticker.stop();
    clearInterval(spawnInterval);
    clearInterval(coinInterval);
    alert('Game Over!');
    window.location.reload();
  }

  app.ticker.add(() => {
    bunny.rotation += 0.1;
  })

  let enemySpawnTimer = 0;
  let enemySpawnInterval = 1500;
  let coinSpawnTimer = 0;
  let coinSpawnInterval = 1200;

  // --- Game loop ---
  app.ticker.add((ticker) => {
    const delta = ticker.deltaTime;

    if (gameEnded) return;

    gameTime += delta;
    enemySpeed = 4 + gameTime * 0.02;
    coinSpeed = 3 + gameTime * 0.01;

    enemySpawnTimer += delta * 16.67;
    enemySpawnInterval = Math.max(500, 1500 - gameTime * 5);
    if (enemySpawnTimer >= enemySpawnInterval) {
        spawnEnemy();
        enemySpawnTimer = 0;
    }

    coinSpawnTimer += delta * 16.67;
    coinSpawnInterval = Math.max(400, 1200 - gameTime * 3);
    if (coinSpawnTimer >= coinSpawnInterval) {
        spawnCoin();
        coinSpawnTimer = 0;
    }

    // Bunny gravity movement
    velocityY += gravity * delta;
    bunny.y += velocityY * delta;

    // Prevent leaving top of screen
    if (bunny.y < bunny.height / 2) {
      bunny.y = bunny.height / 2;
      velocityY = 0;
    }

    const groundY = app.canvas.height - 5;

    // If bunny hits the ground or bottom, end the game
    if (bunny.y > groundY) {
      endGame();
      return;
    }

    // Move enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const enemy = enemies[i];
      enemy.x -= enemySpeed * delta;

      // Remove enemies offscreen
      if (enemy.x < -enemy.width) {
        app.stage.removeChild(enemy);
        enemies.splice(i, 1);
        continue;
      }

      // Collision detection with bunny
      const dx = bunny.x - enemy.x;
      const dy = bunny.y - enemy.y;
      const radius = (bunny.width + enemy.width) / 2;
      if (dx * dx + dy * dy < radius * radius) {
        hit();
        velocityY = -5
        return;
      }
    }

    const coinPool: Sprite[] = [];

    // Move coins and check collection
    for (let i = coins.length - 1; i >= 0; i--) {
        const coin = coins[i];
        coin.x -= coinSpeed * delta;

        // Remove coins offscreen
        if (coin.x < -coin.width) {
            app.stage.removeChild(coin);
            coins.splice(i, 1);
            coinPool.push(coin);
            continue;
        }

        // Collision detection with bunny (collect)
        const dx = bunny.x - coin.x;
        const dy = bunny.y - coin.y;
        const radius = (bunny.width + coin.width) / 2;

        if (dx * dx + dy * dy < radius * radius) {
            // collect coin
            score += 2;
            scoreText.text = `Score: ${score}`;

            // popup
            const popupStyle = {
            fontFamily: 'Arial',
            fontSize: 20,
            fill: 0xffff99,
            stroke: 0x333333,
            strokeThickness: 3
            };

            const popup = new Text('+1', popupStyle);
            popup.anchor.set(0.5);
            popup.x = coin.x;
            popup.y = coin.y;

            app.stage.addChild(popup);
            popups.push({ text: popup, life: 40 });

            // return coin to pool
            app.stage.removeChild(coin);
            coins.splice(i, 1);
            coinPool.push(coin);

            continue;
        }
    }

    // Update popups (float up and fade)
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.life -= delta;
      p.text.y -= 0.6 * delta;
      p.text.alpha = Math.max(0, p.life / 40);
      if (p.life <= 0) {
        app.stage.removeChild(p.text);
        popups.splice(i, 1);
      }
    }
  });
})();