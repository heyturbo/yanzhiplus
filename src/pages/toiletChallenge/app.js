(() => {
    // 游戏状态
    const gameState = {
        health: 100,
        maxHealth: 100,
        rage: 0,
        killCount: 0,
        coins: 0,
        level: 1,
        attackPower: 1,
        tools: {
            brush: { count: Infinity, power: 10, cooldown: 0, currentCooldown: 0 },
            bleach: { count: 3, power: 30, cooldown: 5, currentCooldown: 0 },
            plunger: { count: 1, power: 50, cooldown: 10, currentCooldown: 0 },
            bomb: { count: 0, power: 100, cooldown: 20, currentCooldown: 0 }
        },
        enemies: [],
        enemyTypes: [
            { id: 'poop', emoji: '💩', health: 50, damage: 5, speed: 1, coinReward: 10, spawnWeight: 100 },
            { id: 'paper', emoji: '🧻', health: 30, damage: 3, speed: 1.5, coinReward: 5, spawnWeight: 80 },
            { id: 'stink', emoji: '🦨', health: 70, damage: 8, speed: 0.7, coinReward: 15, spawnWeight: 60 },
            { id: 'fly', emoji: '🪰', health: 20, damage: 2, speed: 2, coinReward: 8, spawnWeight: 70 },
            { id: 'germ', emoji: '🦠', health: 40, damage: 6, speed: 1.2, coinReward: 12, spawnWeight: 50 }
        ],
        bosses: [
            { id: 'kingPoop', name: '粪王', emoji: '👑💩', health: 300, damage: 15, coinReward: 100 },
            { id: 'megaStink', name: '臭气王', emoji: '☣️🦨', health: 400, damage: 20, coinReward: 150 },
            { id: 'toiletDemon', name: '马桶恶魔', emoji: '👹🚽', health: 500, damage: 25, coinReward: 200 }
        ],
        currentBossIndex: -1,
        bossActive: false,
        spawnRate: 3000,
        attackInterval: null,
        spawnInterval: null,
        lastAttackTime: 0,
        combo: 0,
        maxCombo: 0,
        gameOver: false,
        achievements: {
            firstKill: false,
            level5: false,
            kills100: false,
            maxRage: false,
            defeatBoss: false
        },
        specialAttack: {
            active: false,
            duration: 5000,
            multiplier: 3
        }
    };

    // DOM 元素
    const elements = {
        rageBar: document.getElementById('rage-bar'),
        healthBar: document.getElementById('health-bar'),
        killCountDisplay: document.getElementById('kill-count'),
        coinsDisplay: document.getElementById('coins'),
        levelDisplay: document.getElementById('level'),
        toilet: document.getElementById('toilet'),
        toiletBowl: document.getElementById('toilet-bowl'),
        toiletSeat: document.getElementById('toilet-seat'),
        water: document.getElementById('water'),
        bubbles: document.getElementById('bubbles'),
        splash: document.getElementById('splash'),
        battleArea: document.getElementById('battle-area'),
        brushTool: document.getElementById('brush-tool'),
        bleachTool: document.getElementById('bleach-tool'),
        plungerTool: document.getElementById('plunger-tool'),
        bombTool: document.getElementById('bomb-tool'),
        brushCount: document.getElementById('brush-count'),
        bleachCount: document.getElementById('bleach-count'),
        plungerCount: document.getElementById('plunger-count'),
        bombCount: document.getElementById('bomb-count'),
        bleachCooldown: document.getElementById('bleach-cooldown'),
        plungerCooldown: document.getElementById('plunger-cooldown'),
        bombCooldown: document.getElementById('bomb-cooldown'),
        shopButton: document.getElementById('shop-button'),
        modal: document.getElementById('modal'),
        closeModal: document.getElementById('close-modal'),
        shopItems: document.querySelectorAll('.shop-item'),
        shopCoins: document.getElementById('shop-coins'),
        notification: document.getElementById('notification'),
        startScreen: document.getElementById('start-screen'),
        startButton: document.getElementById('start-button'),
        gameOver: document.getElementById('game-over'),
        finalKillCount: document.getElementById('final-kill-count'),
        restartButton: document.getElementById('restart-button'),
        achievement: document.getElementById('achievement'),
        achievementText: document.getElementById('achievement-text'),
        levelUp: document.getElementById('level-up'),
        levelUpButton: document.getElementById('level-up-button'),
        tutorial: document.getElementById('tutorial'),
        tutorialTitle: document.getElementById('tutorial-title'),
        tutorialText: document.getElementById('tutorial-text'),
        tutorialNext: document.getElementById('tutorial-next'),
        tutorialSteps: document.querySelectorAll('.step'),
        specialAttack: document.getElementById('special-attack'),
        bossContainer: document.getElementById('boss-container'),
        boss: document.getElementById('boss'),
        bossHealth: document.getElementById('boss-health'),
        bossName: document.getElementById('boss-name'),
        comboText: document.getElementById('combo-text')
    };

    // 游戏循环
    let comboTimeout;
    let gameLoop;
    let cooldownLoop;

    // 初始化游戏
    function initGame() {
        // 重置游戏状态
        gameState.health = 100;
        gameState.maxHealth = 100;
        gameState.rage = 0;
        gameState.killCount = 0;
        gameState.coins = 0;
        gameState.level = 1;
        gameState.attackPower = 1;
        gameState.tools.brush.power = 10;
        gameState.tools.bleach.count = 3;
        gameState.tools.plunger.count = 1;
        gameState.tools.bomb.count = 0;
        gameState.tools.bleach.currentCooldown = 0;
        gameState.tools.plunger.currentCooldown = 0;
        gameState.tools.bomb.currentCooldown = 0;
        gameState.enemies = [];
        gameState.currentBossIndex = -1;
        gameState.bossActive = false;
        gameState.spawnRate = 3000;
        gameState.combo = 0;
        gameState.maxCombo = 0;
        gameState.gameOver = false;
        gameState.specialAttack.active = false;

        // 清除所有敌人
        clearEnemies();

        // 停止之前的定时器
        if (gameState.attackInterval) clearInterval(gameState.attackInterval);
        if (gameState.spawnInterval) clearInterval(gameState.spawnInterval);
        if (cooldownLoop) clearInterval(cooldownLoop);

        // 更新显示
        updateDisplays();

        // 隐藏游戏结束屏幕
        elements.gameOver.classList.remove('show');

        // 开始游戏循环
        startGameLoop();
    }

    // 开始游戏循环
    function startGameLoop() {
        // 敌人攻击定时器
        gameState.attackInterval = setInterval(() => {
            if (gameState.gameOver) return;

            gameState.enemies.forEach(enemy => {
                if (Math.random() < 0.3) {
                    takeDamage(enemy.damage);
                }
            });

            // Boss攻击
            if (gameState.bossActive) {
                const boss = gameState.bosses[gameState.currentBossIndex];
                if (Math.random() < 0.5) {
                    takeDamage(boss.damage);
                }
            }
        }, 2000);

        // 敌人生成定时器
        gameState.spawnInterval = setInterval(() => {
            if (gameState.gameOver || gameState.bossActive) return;

            spawnEnemy();

            // 根据等级增加生成速度
            if (gameState.spawnRate > 1000) {
                gameState.spawnRate = 3000 - (gameState.level * 200);
                if (gameState.spawnRate < 1000) gameState.spawnRate = 1000;
            }

            // 更新生成频率
            clearInterval(gameState.spawnInterval);
            gameState.spawnInterval = setInterval(() => {
                if (gameState.gameOver || gameState.bossActive) return;
                spawnEnemy();
            }, gameState.spawnRate);

            // 检查是否应该生成Boss
            if (gameState.killCount > 0 && gameState.killCount % 20 === 0 && !gameState.bossActive && gameState.currentBossIndex < gameState.bosses.length - 1) {
                setTimeout(() => {
                    spawnBoss();
                }, 3000);
            }
        }, gameState.spawnRate);

        // 冷却时间计时器
        cooldownLoop = setInterval(() => {
            for (const tool in gameState.tools) {
                if (gameState.tools[tool].currentCooldown > 0) {
                    gameState.tools[tool].currentCooldown -= 0.1;
                    if (gameState.tools[tool].currentCooldown <= 0) {
                        gameState.tools[tool].currentCooldown = 0;
                        const cooldownEl = document.getElementById(`${tool}-cooldown`);
                        if (cooldownEl) cooldownEl.style.transform = 'rotate(0deg)';
                    } else {
                        updateCooldownDisplay(tool);
                    }
                }
            }
        }, 100);
    }

    // 更新显示
    function updateDisplays() {
        // 更新怒气条和生命条
        elements.rageBar.style.width = `${gameState.rage}%`;
        elements.healthBar.style.width = `${(gameState.health / gameState.maxHealth) * 100}%`;

        // 更新击杀数、金币和等级显示
        elements.killCountDisplay.textContent = gameState.killCount;
        elements.coinsDisplay.textContent = gameState.coins;
        elements.levelDisplay.textContent = gameState.level;

        // 更新道具数量显示
        elements.bleachCount.textContent = gameState.tools.bleach.count;
        elements.plungerCount.textContent = gameState.tools.plunger.count;
        elements.bombCount.textContent = gameState.tools.bomb.count;

        // 更新商店中的金币显示
        elements.shopCoins.textContent = gameState.coins;

        // 检查道具冷却时间
        for (const tool in gameState.tools) {
            if (gameState.tools[tool].currentCooldown > 0) {
                updateCooldownDisplay(tool);
            }
        }

        // 检查道具是否可用
        elements.bleachTool.classList.toggle('tool-disabled', gameState.tools.bleach.count <= 0 || gameState.tools.bleach.currentCooldown > 0);
        elements.plungerTool.classList.toggle('tool-disabled', gameState.tools.plunger.count <= 0 || gameState.tools.plunger.currentCooldown > 0);
        elements.bombTool.classList.toggle('tool-disabled', gameState.tools.bomb.count <= 0 || gameState.tools.bomb.currentCooldown > 0);
    }

    // 更新冷却显示
    function updateCooldownDisplay(tool) {
        const cooldownEl = document.getElementById(`${tool}-cooldown`);
        if (!cooldownEl) return;

        const cooldownPercentage = (gameState.tools[tool].currentCooldown / gameState.tools[tool].cooldown) * 100;
        const rotation = 360 * (cooldownPercentage / 100);
        cooldownEl.style.transform = `rotate(${rotation}deg)`;
        cooldownEl.style.clipPath = `polygon(50% 50%, 50% 0%, ${rotation <= 180 ? '100% 0%' : '100% 0%, 100% 100%'}, ${rotation <= 270 ? (rotation <= 180 ? '100% 100%, 0% 100%, 0% 0%, 50% 0%' : '0% 100%, 0% 0%, 50% 0%') : '0% 0%, 50% 0%'})`;
    }

    // 生成敌人
    function spawnEnemy() {
        if (gameState.gameOver) return;

        // 选择敌人类型
        const enemyType = selectRandomEnemy();

        // 创建敌人元素
        const enemyEl = document.createElement('div');
        enemyEl.className = 'enemy';
        enemyEl.textContent = enemyType.emoji;
        enemyEl.style.filter = `brightness(${Math.random() * 0.5 + 0.5})`;

        // 随机位置
        const battleRect = elements.battleArea.getBoundingClientRect();
        const x = Math.random() * (battleRect.width - 50);
        const y = Math.random() * (battleRect.height - 50);
        enemyEl.style.left = `${x}px`;
        enemyEl.style.top = `${y}px`;

        // 添加生命条
        const healthBarEl = document.createElement('div');
        healthBarEl.className = 'enemy-health';
        const healthEl = document.createElement('div');
        healthEl.className = 'enemy-health-bar';
        healthBarEl.appendChild(healthEl);
        enemyEl.appendChild(healthBarEl);

        // 添加到战场
        elements.battleArea.appendChild(enemyEl);

        // 创建敌人对象
        const enemy = {
            type: enemyType,
            element: enemyEl,
            healthBar: healthEl,
            health: enemyType.health * (1 + (gameState.level - 1) * 0.2),
            maxHealth: enemyType.health * (1 + (gameState.level - 1) * 0.2),
            x: x,
            y: y,
            targetX: x,
            targetY: y,
            speedModifier: enemyType.speed,
            moving: false,
            lastMoveTime: 0
        };

        gameState.enemies.push(enemy);

        // 添加点击事件
        enemyEl.addEventListener('click', () => {
            attackEnemy(enemy);
        });

        // 启动移动
        startEnemyMovement(enemy);
    }

    // 选择随机敌人类型
    function selectRandomEnemy() {
        const totalWeight = gameState.enemyTypes.reduce((sum, type) => sum + type.spawnWeight, 0);
        let random = Math.random() * totalWeight;

        for (const enemyType of gameState.enemyTypes) {
            if (random < enemyType.spawnWeight) {
                return enemyType;
            }
            random -= enemyType.spawnWeight;
        }

        return gameState.enemyTypes[0]; // 默认返回第一种敌人
    }

    // 开始敌人移动
    function startEnemyMovement(enemy) {
        const moveInterval = setInterval(() => {
            if (gameState.gameOver || !enemy.element || !enemy.element.parentNode) {
                clearInterval(moveInterval);
                return;
            }

            // 每隔一段时间更新目标位置
            if (!enemy.moving || Date.now() - enemy.lastMoveTime > 3000) {
                const battleRect = elements.battleArea.getBoundingClientRect();
                enemy.targetX = Math.random() * (battleRect.width - 50);
                enemy.targetY = Math.random() * (battleRect.height - 150) + 50;
                enemy.moving = true;
                enemy.lastMoveTime = Date.now();
            }

            // 向目标移动
            const dx = enemy.targetX - enemy.x;
            const dy = enemy.targetY - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 1) {
                enemy.x += (dx / distance) * 2 * enemy.speedModifier;
                enemy.y += (dy / distance) * 2 * enemy.speedModifier;
                enemy.element.style.left = `${enemy.x}px`;
                enemy.element.style.top = `${enemy.y}px`;
            } else {
                enemy.moving = false;
            }
        }, 50);
    }

    // 生成Boss
    function spawnBoss() {
        if (gameState.gameOver || gameState.bossActive) return;

        gameState.bossActive = true;
        gameState.currentBossIndex++;

        if (gameState.currentBossIndex >= gameState.bosses.length) {
            gameState.currentBossIndex = gameState.bosses.length - 1;
        }

        const boss = gameState.bosses[gameState.currentBossIndex];

        // 显示Boss
        elements.bossContainer.style.display = 'flex';
        elements.boss.textContent = boss.emoji;
        elements.bossName.textContent = boss.name;
        elements.bossHealth.style.width = '100%';

        // 设置Boss数据
        boss.currentHealth = boss.health * (1 + (gameState.level - 1) * 0.3);
        boss.maxHealth = boss.health * (1 + (gameState.level - 1) * 0.3);

        // 显示Boss提示
        showNotification(`Boss出现: ${boss.name}！准备战斗！`);

        // 清除普通敌人
        clearEnemies();
    }

    // 攻击敌人
    function attackEnemy(enemy, power = null, isAreaAttack = false) {
        if (gameState.gameOver || !enemy || !enemy.element || !enemy.element.parentNode) return;

        // 计算伤害
        const basePower = power || gameState.tools.brush.power;
        let damage = basePower * gameState.attackPower;

        // 怒气状态加成
        if (gameState.specialAttack.active) {
            damage *= gameState.specialAttack.multiplier;
        }

        // 应用伤害
        enemy.health -= damage;

        // 更新敌人生命条
        enemy.healthBar.style.width = `${(enemy.health / enemy.maxHealth) * 100}%`;

        // 显示伤害数字
        showDamageText(enemy.element, damage);

        // 增加怒气值
        increaseRage(2);

        // 更新连击数
        if (!isAreaAttack) {
            gameState.combo++;
            if (gameState.combo > gameState.maxCombo) {
                gameState.maxCombo = gameState.combo;
            }

            if (gameState.combo > 1) {
                showComboText();
            }

            // 连击倒计时
            clearTimeout(comboTimeout);
            comboTimeout = setTimeout(() => {
                gameState.combo = 0;
                elements.comboText.classList.remove('show');
            }, 2000);
        }

        // 检查敌人是否死亡
        if (enemy.health <= 0) {
            killEnemy(enemy);
        } else {
            // 敌人受击动画
            enemy.element.style.transform = 'scale(0.8)';
            setTimeout(() => {
                if (enemy.element && enemy.element.parentNode) {
                    enemy.element.style.transform = 'scale(1)';
                }
            }, 100);
        }
    }

    // 攻击Boss
    function attackBoss(power = null) {
        if (gameState.gameOver || !gameState.bossActive) return;

        const boss = gameState.bosses[gameState.currentBossIndex];

        // 计算伤害
        const basePower = power || gameState.tools.brush.power;
        let damage = basePower * gameState.attackPower;

        // 怒气状态加成
        if (gameState.specialAttack.active) {
            damage *= gameState.specialAttack.multiplier;
        }

        // 应用伤害
        boss.currentHealth -= damage;

        // 更新Boss生命条
        elements.bossHealth.style.width = `${(boss.currentHealth / boss.maxHealth) * 100}%`;

        // 显示伤害数字
        showDamageText(elements.boss, damage);

        // 增加怒气值
        increaseRage(3);

        // Boss受击动画
        elements.boss.style.transform = 'scale(0.9)';
        setTimeout(() => {
            elements.boss.style.transform = 'scale(1)';
        }, 100);

        // 检查Boss是否死亡
        if (boss.currentHealth <= 0) {
            killBoss();
        }
    }

    // 击杀敌人
    function killEnemy(enemy) {
        if (!enemy || !enemy.element) return;

        // 添加击杀效果
        const explosion = document.createElement('div');
        explosion.className = 'explosion';
        explosion.textContent = '💥';
        explosion.style.left = enemy.element.style.left;
        explosion.style.top = enemy.element.style.top;
        elements.battleArea.appendChild(explosion);

        setTimeout(() => {
            if (explosion.parentNode) {
                explosion.parentNode.removeChild(explosion);
            }
        }, 500);

        // 增加击杀计数和金币
        gameState.killCount++;
        const coinReward = enemy.type.coinReward * (1 + Math.floor(gameState.combo / 5) * 0.2);
        gameState.coins += coinReward;

        // 显示金币获取
        showCoinText(enemy.element, coinReward);

        // 移除敌人
        gameState.enemies = gameState.enemies.filter(e => e !== enemy);
        if (enemy.element.parentNode) {
            enemy.element.parentNode.removeChild(enemy.element);
        }

        // 增加怒气值
        increaseRage(5);

        // 检查升级条件
        checkLevelUp();

        // 检查成就
        checkAchievements();

        // 更新显示
        updateDisplays();
    }

    // 击杀Boss
    function killBoss() {
        if (!gameState.bossActive) return;

        const boss = gameState.bosses[gameState.currentBossIndex];

        // 添加击杀效果
        const explosion = document.createElement('div');
        explosion.className = 'explosion';
        explosion.textContent = '💥';
        explosion.style.fontSize = '5rem';
        elements.boss.appendChild(explosion);

        setTimeout(() => {
            if (explosion.parentNode) {
                explosion.parentNode.removeChild(explosion);
            }
        }, 500);

        // 增加击杀计数和金币
        gameState.killCount++;
        gameState.coins += boss.coinReward;

        // 显示金币获取
        showCoinText(elements.boss, boss.coinReward);

        // 隐藏Boss
        elements.bossContainer.style.display = 'none';
        gameState.bossActive = false;

        // 增加怒气值 (满)
        gameState.rage = 100;

        // 成就：击败Boss
        if (!gameState.achievements.defeatBoss) {
            gameState.achievements.defeatBoss = true;
            showAchievement('成就解锁: Boss猎人!');
            gameState.coins += 100;
        }

        // 更新显示
        updateDisplays();

        // 显示胜利提示
        showNotification(`恭喜击败 ${boss.name}!`);
    }

    // 清除所有敌人
    function clearEnemies() {
        gameState.enemies.forEach(enemy => {
            if (enemy.element && enemy.element.parentNode) {
                enemy.element.parentNode.removeChild(enemy.element);
            }
        });

        gameState.enemies = [];
    }

    // 显示伤害数字
    function showDamageText(element, damage) {
        const damageText = document.createElement('div');
        damageText.className = 'damage-text';
        damageText.textContent = `-${Math.round(damage)}`;

        // 随机位置偏移
        const x = parseInt(element.style.left || '0') + Math.random() * 30 - 15;
        const y = parseInt(element.style.top || '0') - 10;

        damageText.style.left = `${x}px`;
        damageText.style.top = `${y}px`;
        elements.battleArea.appendChild(damageText);

        setTimeout(() => {
            if (damageText.parentNode) {
                damageText.parentNode.removeChild(damageText);
            }
        }, 1000);
    }

    // 显示金币数字
    function showCoinText(element, coins) {
        const coinText = document.createElement('div');
        coinText.className = 'coin-text';
        coinText.textContent = `+${Math.round(coins)} 💰`;

        // 随机位置偏移
        const x = parseInt(element.style.left || '0') + Math.random() * 30 - 15;
        const y = parseInt(element.style.top || '0') - 30;

        coinText.style.left = `${x}px`;
        coinText.style.top = `${y}px`;
        elements.battleArea.appendChild(coinText);

        setTimeout(() => {
            if (coinText.parentNode) {
                coinText.parentNode.removeChild(coinText);
            }
        }, 1000);
    }

    // 显示连击文本
    function showComboText() {
        elements.comboText.textContent = `${gameState.combo} 连击!`;
        elements.comboText.classList.add('show');

        // 根据连击数变化样式
        if (gameState.combo >= 10) {
            elements.comboText.style.color = '#ff5722';
            elements.comboText.style.fontSize = '2.5rem';
            elements.comboText.style.textShadow = '0 0 15px #f44336, 0 0 30px #e91e63';
        } else if (gameState.combo >= 5) {
            elements.comboText.style.color = '#ff9800';
            elements.comboText.style.fontSize = '2.2rem';
            elements.comboText.style.textShadow = '0 0 10px #ff9800, 0 0 20px #ff5722';
        } else {
            elements.comboText.style.color = '#ffeb3b';
            elements.comboText.style.fontSize = '2rem';
            elements.comboText.style.textShadow = '0 0 10px #fdd835, 0 0 20px #f57f17';
        }
    }

    // 受到伤害
    function takeDamage(amount) {
        if (gameState.gameOver) return;

        gameState.health -= amount;

        // 震动马桶
        elements.toilet.style.transform = 'translateX(-5px)';
        setTimeout(() => {
            elements.toilet.style.transform = 'translateX(5px)';
            setTimeout(() => {
                elements.toilet.style.transform = 'translateX(0)';
            }, 100);
        }, 100);

        // 增加怒气值
        increaseRage(amount);

        // 更新显示
        updateDisplays();

        // 检查游戏结束
        if (gameState.health <= 0) {
            endGame();
        }
    }

    // 增加怒气值
    function increaseRage(amount) {
        gameState.rage = Math.min(100, gameState.rage + amount);

        // 更新怒气条
        elements.rageBar.style.width = `${gameState.rage}%`;

        // 当怒气满时，允许特殊攻击
        if (gameState.rage >= 100 && !gameState.specialAttack.active) {
            // 添加闪烁动画
            elements.rageBar.style.animation = 'pulse 0.5s infinite alternate';

            // 成就：达到最大怒气
            if (!gameState.achievements.maxRage) {
                gameState.achievements.maxRage = true;
                showAchievement('成就解锁: 完全愤怒!');
                gameState.coins += 50;
                updateDisplays();
            }
        }
    }

    // 激活特殊攻击
    function activateSpecialAttack() {
        if (gameState.gameOver || gameState.rage < 100 || gameState.specialAttack.active) return;

        gameState.specialAttack.active = true;
        gameState.rage = 0;

        // 更新显示
        elements.rageBar.style.width = '0%';
        elements.rageBar.style.animation = 'none';

        // 显示特效
        elements.specialAttack.style.display = 'flex';
        setTimeout(() => {
            elements.specialAttack.style.display = 'none';
        }, 1000);

        // 添加全屏攻击
        gameState.enemies.forEach(enemy => {
            attackEnemy(enemy, gameState.tools.brush.power * 2, true);
        });

        // 如果Boss存在，攻击Boss
        if (gameState.bossActive) {
            attackBoss(gameState.tools.brush.power * 3);
        }

        // 特殊效果持续时间
        setTimeout(() => {
            gameState.specialAttack.active = false;
        }, gameState.specialAttack.duration);

        // 显示通知
        showNotification('！伤害大幅增加！');
    }

    // 检查升级条件
    function checkLevelUp() {
        if (gameState.killCount >= gameState.level * 10) {
            levelUp();
        }
    }

    // 升级
    function levelUp() {
        gameState.level++;
        gameState.coins += 100;
        gameState.rage = 100;
        gameState.maxHealth += gameState.maxHealth * 0.2;
        gameState.health = gameState.maxHealth;

        // 显示升级界面
        elements.levelUp.classList.add('show');

        // 更新显示
        updateDisplays();
    }

    // 结束游戏
    function endGame() {
        gameState.gameOver = true;

        // 停止所有定时器
        clearInterval(gameState.attackInterval);
        clearInterval(gameState.spawnInterval);
        clearInterval(cooldownLoop);

        // 设置最终得分
        elements.finalKillCount.textContent = gameState.killCount;

        // 显示游戏结束屏幕
        elements.gameOver.classList.add('show');
    }

    // 检查成就
    function checkAchievements() {
        if (!gameState.achievements.firstKill && gameState.killCount >= 1) {
            gameState.achievements.firstKill = true;
            showAchievement('成就解锁: 首次胜利!');
            gameState.coins += 10;
        }

        if (!gameState.achievements.level5 && gameState.level >= 5) {
            gameState.achievements.level5 = true;
            showAchievement('成就解锁: 冲水大师!');
            gameState.coins += 100;
        }

        if (!gameState.achievements.kills100 && gameState.killCount >= 100) {
            gameState.achievements.kills100 = true;
            showAchievement('成就解锁: 百人斩!');
            gameState.coins += 200;
        }
    }

    // 显示成就
    function showAchievement(text) {
        elements.achievementText.textContent = text;
        elements.achievement.classList.add('show');

        setTimeout(() => {
            elements.achievement.classList.remove('show');
        }, 3000);
    }

    // 显示通知
    function showNotification(message) {
        elements.notification.textContent = message;
        elements.notification.style.opacity = '1';

        setTimeout(() => {
            elements.notification.style.opacity = '0';
        }, 3000);
    }

    // 事件监听器
    function setupEventListeners() {
        // 马桶点击事件
        elements.toilet.addEventListener('click', () => {
            if (gameState.gameOver) return;

            // 如果有Boss，攻击Boss
            if (gameState.bossActive) {
                attackBoss();
            } else {
                // 马桶冲水动画
                elements.toiletSeat.style.transform = 'rotate(-5deg)';
                elements.water.style.filter = 'url(#water-turbulence) brightness(1.2)';
                elements.bubbles.style.opacity = '1';

                setTimeout(() => {
                    elements.toiletSeat.style.transform = 'rotate(0deg)';
                    elements.water.style.filter = 'url(#water-turbulence)';
                    elements.bubbles.style.opacity = '0';
                }, 500);
            }
        });

        // 刷子道具点击事件
        elements.brushTool.addEventListener('click', () => {
            if (gameState.gameOver) return;

            // 攻击所有敌人
            gameState.enemies.forEach(enemy => {
                attackEnemy(enemy, gameState.tools.brush.power, true);
            });

            // 如果有Boss，攻击Boss
            if (gameState.bossActive) {
                attackBoss(gameState.tools.brush.power);
            }

            // 显示特效
            const splash = elements.splash;
            splash.style.left = '50%';
            splash.style.top = '50%';
            splash.style.transform = 'translate(-50%, -50%)';
            splash.classList.add('splash-animation');
            setTimeout(() => {
                splash.classList.remove('splash-animation');
            }, 500);
        });

        // 漂白剂道具点击事件
        elements.bleachTool.addEventListener('click', () => {
            if (gameState.gameOver || gameState.tools.bleach.count <= 0 || gameState.tools.bleach.currentCooldown > 0) return;

            gameState.tools.bleach.count--;
            gameState.tools.bleach.currentCooldown = gameState.tools.bleach.cooldown;

            // 攻击所有敌人
            gameState.enemies.forEach(enemy => {
                attackEnemy(enemy, gameState.tools.bleach.power, true);
            });

            // 如果有Boss，攻击Boss
            if (gameState.bossActive) {
                attackBoss(gameState.tools.bleach.power);
            }

            // 显示特效
            for (let i = 0; i < 5; i++) {
                const splash = document.createElement('div');
                splash.className = 'explosion';
                splash.textContent = '💦';
                splash.style.left = `${Math.random() * 80 + 10}%`;
                splash.style.top = `${Math.random() * 80 + 10}%`;
                elements.battleArea.appendChild(splash);

                setTimeout(() => {
                    if (splash.parentNode) {
                        splash.parentNode.removeChild(splash);
                    }
                }, 1000);
            }

            // 更新显示
            updateDisplays();
            showNotification('强力漂白剂攻击所有敌人!');
        });

        // 马桶塞道具点击事件
        elements.plungerTool.addEventListener('click', () => {
            if (gameState.gameOver || gameState.tools.plunger.count <= 0 || gameState.tools.plunger.currentCooldown > 0) return;

            gameState.tools.plunger.count--;
            gameState.tools.plunger.currentCooldown = gameState.tools.plunger.cooldown;

            // 如果有Boss，攻击Boss
            if (gameState.bossActive) {
                attackBoss(gameState.tools.plunger.power * 2);
                showNotification('冲击马桶塞对Boss造成大量伤害!');
            } else if (gameState.enemies.length > 0) {
                // 攻击最强的敌人
                const strongestEnemy = gameState.enemies.reduce((prev, current) => {
                    return (prev.health > current.health) ? prev : current;
                });

                attackEnemy(strongestEnemy, gameState.tools.plunger.power * 3);
                showNotification('冲击马桶塞对最强敌人造成大量伤害!');
            }

            // 显示特效
            const splash = document.createElement('div');
            splash.className = 'explosion';
            splash.textContent = '💥';

            if (gameState.bossActive) {
                splash.style.left = '50%';
                splash.style.top = '50%';
                splash.style.fontSize = '4rem';
            } else if (gameState.enemies.length > 0) {
                const enemy = gameState.enemies[0];
                splash.style.left = enemy.element.style.left;
                splash.style.top = enemy.element.style.top;
            }

            elements.battleArea.appendChild(splash);

            setTimeout(() => {
                if (splash.parentNode) {
                    splash.parentNode.removeChild(splash);
                }
            }, 1000);

            // 更新显示
            updateDisplays();
        });

        // 炸弹道具点击事件
        elements.bombTool.addEventListener('click', () => {
            if (gameState.gameOver || gameState.tools.bomb.count <= 0 || gameState.tools.bomb.currentCooldown > 0) return;

            gameState.tools.bomb.count--;
            gameState.tools.bomb.currentCooldown = gameState.tools.bomb.cooldown;

            // 攻击所有敌人
            gameState.enemies.forEach(enemy => {
                attackEnemy(enemy, gameState.tools.bomb.power, true);
            });

            // 如果有Boss，攻击Boss
            if (gameState.bossActive) {
                attackBoss(gameState.tools.bomb.power * 1.5);
            }

            // 显示特效
            const explosion = document.createElement('div');
            explosion.className = 'explosion';
            explosion.textContent = '💣';
            explosion.style.left = '50%';
            explosion.style.top = '50%';
            explosion.style.fontSize = '5rem';
            explosion.style.transform = 'translate(-50%, -50%)';
            elements.battleArea.appendChild(explosion);

            setTimeout(() => {
                if (explosion.parentNode) {
                    explosion.parentNode.removeChild(explosion);
                }

                // 添加多个爆炸效果
                for (let i = 0; i < 8; i++) {
                    const subExplosion = document.createElement('div');
                    subExplosion.className = 'explosion';
                    subExplosion.textContent = '💥';
                    subExplosion.style.left = `${Math.random() * 80 + 10}%`;
                    subExplosion.style.top = `${Math.random() * 80 + 10}%`;
                    elements.battleArea.appendChild(subExplosion);

                    setTimeout(() => {
                        if (subExplosion.parentNode) {
                            subExplosion.parentNode.removeChild(subExplosion);
                        }
                    }, 1000);
                }
            }, 500);

            // 更新显示
            updateDisplays();
            showNotification('马桶炸弹爆炸，对所有敌人造成巨大伤害!');
        });

        // 怒气条点击事件（激活特殊攻击）
        elements.rageBar.addEventListener('click', () => {
            if (gameState.rage >= 100) {
                activateSpecialAttack();
            }
        });

        // 商店按钮点击事件
        elements.shopButton.addEventListener('click', () => {
            elements.modal.classList.add('show');
        });

        // 关闭商店按钮点击事件
        elements.closeModal.addEventListener('click', () => {
            elements.modal.classList.remove('show');
        });

        // 商店物品点击事件
        elements.shopItems.forEach(item => {
            item.addEventListener('click', () => {
                const itemType = item.getAttribute('data-item');
                let price = 0;

                switch (itemType) {
                    case 'bleach':
                        price = 50;
                        if (gameState.coins >= price) {
                            gameState.coins -= price;
                            gameState.tools.bleach.count++;
                            showNotification('购买了强力漂白剂!');
                        } else {
                            showNotification('金币不足!');
                        }
                        break;

                    case 'plunger':
                        price = 80;
                        if (gameState.coins >= price) {
                            gameState.coins -= price;
                            gameState.tools.plunger.count++;
                            showNotification('购买了冲击马桶塞!');
                        } else {
                            showNotification('金币不足!');
                        }
                        break;

                    case 'bomb':
                        price = 150;
                        if (gameState.coins >= price) {
                            gameState.coins -= price;
                            gameState.tools.bomb.count++;
                            showNotification('购买了马桶炸弹!');
                        } else {
                            showNotification('金币不足!');
                        }
                        break;

                    case 'health':
                        price = 100;
                        if (gameState.coins >= price) {
                            gameState.coins -= price;
                            gameState.health = Math.min(gameState.maxHealth, gameState.health + gameState.maxHealth * 0.5);
                            showNotification('恢复了生命值!');
                        } else {
                            showNotification('金币不足!');
                        }
                        break;

                    case 'rage-boost':
                        price = 80;
                        if (gameState.coins >= price) {
                            gameState.coins -= price;
                            gameState.rage = Math.min(100, gameState.rage + 50);
                            showNotification('怒气值大幅提升!');
                        } else {
                            showNotification('金币不足!');
                        }
                        break;

                    case 'power-up':
                        price = 120;
                        if (gameState.coins >= price) {
                            gameState.coins -= price;
                            gameState.attackPower *= 1.2;
                            showNotification('攻击力永久提升20%!');
                        } else {
                            showNotification('金币不足!');
                        }
                        break;
                }

                updateDisplays();
            });
        });

        // 开始按钮点击事件
        elements.startButton.addEventListener('click', () => {
            elements.startScreen.style.display = 'none';
            showTutorial();
        });

        // 重新开始按钮点击事件
        elements.restartButton.addEventListener('click', () => {
            initGame();
        });

        // 升级确认按钮点击事件
        elements.levelUpButton.addEventListener('click', () => {
            elements.levelUp.classList.remove('show');
        });

        // 教程下一步按钮点击事件
        elements.tutorialNext.addEventListener('click', () => {
            advanceTutorial();
        });
    }

    // 显示教程
    let tutorialStep = 0;
    const tutorialData = [
        {
            title: "欢迎来到马桶复仇之战!",
            text: "作为一名被囚禁的马桶清洁工，你受够了日复一日的清理。现在，是时候反击那些肮脏的排泄物怪物，夺回你的自由！"
        },
        {
            title: "基本操作",
            text: "点击敌人进行攻击，使用底部的工具栏中的特殊武器进行强力攻击。购买更多工具和升级来增强你的力量。"
        },
        {
            title: "怒气系统",
            text: "当你受到伤害或击杀敌人时，会增加怒气值。怒气值满后点击怒气条可以释放【终极冲刷】，对所有敌人造成巨大伤害！"
        },
        {
            title: "危险的Boss",
            text: "每击败20个敌人会触发Boss战。Boss更强大，但击败它们会获得丰厚的奖励。准备好开始你的复仇之路了吗？"
        }
    ];

    function showTutorial() {
        tutorialStep = 0;
        updateTutorialContent();
        elements.tutorial.style.display = 'flex';
    }

    function advanceTutorial() {
        tutorialStep++;
        if (tutorialStep >= tutorialData.length) {
            elements.tutorial.style.display = 'none';
            initGame();
            return;
        }

        updateTutorialContent();
    }

    function updateTutorialContent() {
        elements.tutorialTitle.textContent = tutorialData[tutorialStep].title;
        elements.tutorialText.textContent = tutorialData[tutorialStep].text;

        // 更新进度指示器
        elements.tutorialSteps.forEach((step, index) => {
            if (index === tutorialStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }

    // 初始化游戏
    function init() {
        setupEventListeners();
        // 游戏开始时显示开始屏幕
        elements.startScreen.style.display = 'flex';
    }

    // 加载后启动游戏
    window.addEventListener('load', init);
})();
