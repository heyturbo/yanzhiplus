(() => {
    let chances, totalReward, ticketPrice, retirementAge, freedomGoal, isTurningPointTriggered, turningPointIgnoreCount;
    let ticketCount, upgrades, turningPointChoice, debt, loanTakenCount, credit;
    let costMultipliers = { ticket: 1.0, upgrade: 1.0 };
    let displayedTurningPoints = [];

    const allTurningPoints = [
        { id: 'era_wind', name: '时代东风', desc: '在接下来的5次努力中，你的所有收入都将翻倍。', effect: () => { upgrades.reward.tempMultiplier = 2; upgrades.reward.tempMultiplierTurns = 5; addLog('💨 你抓住了时代的东风！'); } },
        { id: 'home_haven', name: '家的港湾', desc: '你的家庭是你坚实的后盾，他们无条件为你提供了 30,000 元。', effect: () => { totalReward += 30000; addLog('🏡 家人给了你一笔钱，让你倍感温暖。'); } },
        { id: 'comeback', name: '卷土重来', desc: '你总结了过去的经验，风险投资的成本永久恢复到初始状态。', effect: () => { ticketPrice = 1; addLog('🔄 你决定卷土重来，投资成本大大降低！'); } },
        { id: 'elite_edu', name: '精英教育', desc: '你花费巨资进行深造，基础回报等级直接提升5级！', effect: () => { for(let i=0; i<5; i++){ upgrades.reward.baseMultiplier += upgrades.reward.multiplierIncrement; } upgrades.reward.level += 5; addLog('🎓 精英教育让你脱胎换骨！'); } },
        { id: 'diligence', name: '勤能补拙', desc: '你的勤奋感动了上天，立刻获得3次额外的机会。', effect: () => { chances += 3; addLog('💪 你的勤奋获得了回报！'); } },
        { id: 'two_birds', name: '一石二鸟', desc: '你发现了一个绝佳机会，下一次“自我增值”的成本将降低90%。', effect: () => { costMultipliers.upgradeOnce = 0.1; addLog('🎯 你发现了一个一石二鸟的机会！'); } },
        { id: 'credit_leap', name: '信用飞跃', desc: '你的良好记录获得了认可，下一次贷款的利息将降低50%！', effect: () => { credit.interestModifier = 0.5; addLog('🚀 你的信用评级飞跃，获得了更优的贷款条件！'); } },
        { id: 'debt_restructure', name: '债务重组', desc: '一个千载难逢的机会，你当前的债务被立刻免除了30%！', effect: () => { debt = Math.floor(debt * 0.7); addLog('💼 你成功进行了债务重组，压力大减！'); } },
        { id: 'noble_help', name: '贵人相助', desc: '一位神秘的贵人帮你还清了当前50%的债务。若无债务，则直接赠予你15,000元。', effect: () => { if (debt > 0) { debt = Math.floor(debt * 0.5); } else { totalReward += 15000; } addLog('🤝 一位贵人向你伸出了援手。'); } },
        { id: 'financial_innovation', name: '金融创新', desc: '你接触到了新的金融工具，下一次贷款的额度将提升100%！', effect: () => { credit.amountModifier = 2.0; addLog('📈 金融创新让你的融资能力大增！'); } },
        { id: 'inspiration', name: '灵光一闪', desc: '你对人生有了新的感悟，下一次购买Ticket将额外获得2次机会。', effect: () => { upgrades.ticketBonus = 2; addLog('💡 你突然灵光一闪！'); } },
        { id: 'lottery', name: '天降横财', desc: '你中了一张彩票，暴击率永久提升2%。', effect: () => { upgrades.crit.baseChance += 0.02; addLog('🎉 恭喜！你中了大奖！'); } },
    ];

    const initialUpgrades = {
        crit: { level: 1, cost: 10000, baseChance: 0.01, chanceIncrement: 0.005, costMultiplier: 3.5 },
        reward: { level: 1, cost: 8000, baseMultiplier: 1.0, multiplierIncrement: 0.1, costMultiplier: 3 },
        market: { level: 1, cost: 15000, priceReduction: 0.05, costMultiplier: 4 }
    };

    function initCreditSystem() { credit = { level: 0, baseAmount: 50000, baseInterest: 0.2, baseRepaymentRate: 0.3, interestModifier: 1.0, amountModifier: 1.0 }; }

    function resetGame() {
        document.getElementById('settlementModal').style.display = 'none';
        document.getElementById('gameBox').style.display = 'none';
        document.getElementById('log').innerHTML = '';
        document.getElementById('ageModal').style.display = 'flex';
    }

    function startGame(age) {
        retirementAge = age;
        chances = (age - 20) / 10 + 1;
        freedomGoal = 100000 * Math.pow(1.8, (age - 20) / 10);

        totalReward = 0; ticketPrice = 1; ticketCount = 0; debt = 0; loanTakenCount = 0;
        isTurningPointTriggered = false; turningPointChoice = null; turningPointIgnoreCount = 0;
        costMultipliers = { ticket: 1.0, upgrade: 1.0 };
        upgrades = JSON.parse(JSON.stringify(initialUpgrades));
        initCreditSystem();

        document.getElementById('ageModal').style.display = 'none';
        document.getElementById('gameBox').style.display = 'block';
        document.querySelectorAll('.game-box button').forEach(b => b.disabled = false);
        addLog(`你选择了 ${age} 岁退休，人生开始了...`);
        updateUI();
    }

    function updateUI() {
        const netWorth = totalReward - debt;
        document.getElementById('chances').innerText = chances;
        document.getElementById('ticketCount').innerText = ticketCount;
        document.getElementById('ticketBtn').innerText = `风险投资 (${ticketPrice.toLocaleString()} 元)`;
        document.getElementById('totalRewardDisplay').innerText = `${netWorth.toLocaleString()} 元`;
        document.getElementById('totalRewardDisplay').style.color = netWorth < 0 ? '#e53935' : '#333';

        if (debt > 0) { document.getElementById('debtStatus').style.display = 'inline'; document.getElementById('debtAmount').innerText = debt.toLocaleString(); }
        else { document.getElementById('debtStatus').style.display = 'none'; }

        const progress = Math.min((netWorth / freedomGoal) * 100, 100);
        document.getElementById('freedomProgressBar').style.width = `${Math.max(0, progress)}%`;
        document.getElementById('freedomProgressText').innerText = `财富自由: ${progress.toFixed(1)}% (目标: ${freedomGoal.toLocaleString()})`;

        document.getElementById('ticketBtn').disabled = totalReward < ticketPrice;

        ['crit', 'reward', 'market'].forEach(type => {
            const upg = upgrades[type];
            const btn = document.getElementById(`${type}UpgradeBtn`);
            let currentCost = Math.floor(upg.cost * costMultipliers.upgrade);
            if(costMultipliers.upgradeOnce) currentCost = Math.floor(currentCost * costMultipliers.upgradeOnce);
            let name = '';
            if (type === 'crit') name = '提升暴击率';
            else if (type === 'reward') name = '提升基础回报';
            else if (type === 'market') name = '学习金融知识';
            btn.children[0].innerText = `${name} (Lv. ${upg.level})`;
            btn.children[1].innerText = `花费 ${currentCost.toLocaleString()}`;
            btn.disabled = totalReward < currentCost;
        });
    }

    function addLog(html) { const p = document.createElement('p'); p.innerHTML = html; document.getElementById('log').prepend(p); }

    function pressButton() {
        if (chances <= 0) { alert("机会已用完！"); return; }
        if (document.getElementById('turningPointNotifier').style.display === 'block') {
            turningPointIgnoreCount++;
            if (turningPointIgnoreCount >= 3) { document.getElementById('turningPointNotifier').style.display = 'none'; addLog('你犹豫了太久，与一个重要的转折点擦肩而过。'); }
        }
        chances--;
        let reward = Math.floor(((Math.random() < 0.9) ? (Math.random() * 100 + 1) : (Math.random() * 9999 + 100)) * upgrades.reward.baseMultiplier);

        if (upgrades.reward.tempMultiplier && upgrades.reward.tempMultiplierTurns > 0) { reward = Math.floor(reward * upgrades.reward.tempMultiplier); upgrades.reward.tempMultiplierTurns--; }
        if (Math.random() < upgrades.crit.baseChance) { reward *= 10; addLog('⚡ 命运的暴击！'); }

        if (debt > 0) {
            const repaymentRate = Math.min(credit.baseRepaymentRate + (credit.level - 1) * 0.1, 1.0);
            let payment = Math.min(debt, Math.floor(reward * repaymentRate));
            debt -= payment; reward -= payment;
            addLog(`自动还款 ${payment.toLocaleString()} 元。`);
            if (debt === 0) { addLog('恭喜！你已还清所有债务！'); }
        }

        totalReward += reward;
        addLog(`努力: 获得 ${reward.toLocaleString()} 元`);
        if (chances === 0 && ticketCount === 0 && !isTurningPointTriggered) { isTurningPointTriggered = true; document.getElementById('turningPointNotifier').style.display = 'block'; }
        updateUI();
    }

    function activateTurningPoint() {
        const notifier = document.getElementById('turningPointNotifier');
        if (notifier.style.display !== 'block') return;
        const shuffled = allTurningPoints.sort(() => 0.5 - Math.random());
        displayedTurningPoints = shuffled.slice(0, 3);
        const choicesContainer = document.getElementById('turningPointChoices');
        choicesContainer.innerHTML = '';
        displayedTurningPoints.forEach(choice => {
            const btn = document.createElement('button'); btn.className = 'choice-btn';
            btn.innerHTML = `${choice.name}<small>${choice.desc}</small>`;
            btn.onclick = () => makeTurningPointChoice(choice.id);
            choicesContainer.appendChild(btn);
        });
        document.getElementById('turningPointModal').style.display = 'flex';
        notifier.style.display = 'none';
    }

    function makeTurningPointChoice(choiceId) {
        turningPointChoice = choiceId;
        const choice = allTurningPoints.find(c => c.id === choiceId);
        if (choice) { choice.effect(); }
        document.getElementById('turningPointModal').style.display = 'none';
        updateUI();
    }

    function openCreditModal() {
        const currentLevel = credit.level;
        const currentInterest = (credit.baseInterest + currentLevel * 0.15) * credit.interestModifier;
        const currentRepaymentRate = Math.min(credit.baseRepaymentRate + currentLevel * 0.1, 1.0);
        const loanAmount = Math.floor(credit.baseAmount / Math.pow(2, currentLevel)) * credit.amountModifier;
        document.getElementById('creditModalDescription').innerText = `这是你第 ${currentLevel + 1} 次申请信贷。当前利率为 ${(currentInterest * 100).toFixed(0)}%，未来 ${(currentRepaymentRate * 100).toFixed(0)}% 的收入将自动用于还款。`;
        const optionsContainer = document.getElementById('creditOptions'); optionsContainer.innerHTML = '';
        if (loanAmount > 1) {
            const btn = document.createElement('button'); btn.className = 'choice-btn';
            const repaymentAmount = Math.floor(loanAmount * (1 + currentInterest));
            btn.innerHTML = `申请贷款<small>获得 ${loanAmount.toLocaleString()} 元，总计需偿还 ${repaymentAmount.toLocaleString()} 元。</small>`;
            btn.onclick = () => takeLoan(loanAmount, repaymentAmount);
            optionsContainer.appendChild(btn);
        } else { optionsContainer.innerHTML = '<p>你的信用已经破产，无法再获得任何贷款。</p>'; }
        document.getElementById('creditModal').style.display = 'flex';
    }

    function takeLoan(amount, repaymentAmount) {
        loanTakenCount++; totalReward += amount; debt += repaymentAmount;
        addLog(`💰 你第 ${loanTakenCount} 次申请贷款，获得了 ${amount.toLocaleString()} 元。`);
        credit.level++; credit.interestModifier = 1.0; credit.amountModifier = 1.0;
        document.getElementById('creditModal').style.display = 'none';
        updateUI();
    }

    function buyTicket() {
        if (totalReward < ticketPrice) return;
        totalReward -= ticketPrice; ticketCount++; chances++;
        if(upgrades.ticketBonus) { chances += upgrades.ticketBonus; addLog(`触发了“灵光一闪”，额外获得 ${upgrades.ticketBonus} 次机会！`); delete upgrades.ticketBonus; }
        addLog(`🧾 第 ${ticketCount} 次风险投资，花费 ${ticketPrice.toLocaleString()} 元。`);

        // 新的、更复杂的定价公式
        const priceIncreaseMultiplier = Math.max(1.1, 1.6 - (upgrades.market.level - 1) * upgrades.market.priceReduction);
        ticketPrice = Math.floor(ticketPrice * priceIncreaseMultiplier) + ticketCount * 50;

        updateUI();
    }

    function buyUpgrade(type) {
        const upg = upgrades[type];
        let cost = Math.floor(upg.cost * costMultipliers.upgrade);
        if (costMultipliers.upgradeOnce) { cost = Math.floor(cost * costMultipliers.upgradeOnce); delete costMultipliers.upgradeOnce; }
        if (totalReward < cost) return;
        totalReward -= cost; upg.level++;
        if (type === 'crit') upg.baseChance += upg.chanceIncrement;
        else if (type === 'reward') upg.baseMultiplier += upg.multiplierIncrement;
        addLog(`🔧 自我增值 (${type}), 花费 ${cost.toLocaleString()}。`);
        upg.cost = Math.floor(upg.cost * upg.costMultiplier);
        updateUI();
    }

    function settle() {
      document.querySelectorAll('.game-box button').forEach(b => b.disabled = true);
      const evaluationText = generateEvaluation();
      document.getElementById("evaluationText").innerText = evaluationText;
      document.getElementById("settlementModal").style.display = "flex";
    }

    function generateEvaluation() {
        const finalNetWorth = totalReward - debt;
        const goalScore = Math.min(finalNetWorth / freedomGoal, 1) * 100;
        const ambitionScore = 100 - (retirementAge - 20) / 60 * 100;
        const growthLevel = upgrades.crit.level + upgrades.reward.level + upgrades.market.level - 3;
        const personas = [
            { name: "债务的奴隶", desc: "你的人生被无尽的贷款吞噬。每一次借贷都像饮鸩止渴，最终让你陷入了万劫不复的深渊。你的净资产为负，不仅没能实现自由，反而成为了数字的奴隶。这是一个关于失控和毁灭的悲剧。", cond: () => finalNetWorth < 0 },
            { name: "杠杆之王", desc: "你将“借贷”的艺术发挥到了极致。在人生的关键节点，你果断举债，用别人的钱为你铺就了通往成功的红毯。最终，你不仅还清了所有债务，还积累了远超目标的惊人财富。你的人生证明了，风险与回报永远是孪生兄弟。", cond: () => loanTakenCount > 2 && debt === 0 && goalScore > 120 },
            { name: "Bootstrap传奇", desc: "你只在最关键的时刻动用了一次杠杆，用这“第一桶金”撬动了整个未来，之后便依靠自己的能力稳步前行，再未向资本低头。你的故事，是关于精准判断和强大执行力的最佳范本。", cond: () => loanTakenCount === 1 && debt === 0 && goalScore > 100 },
            { name: "天选的创业者", desc: "你选择了英年早退，却凭借惊人的胆识和无与伦比的运气，在极短时间内完成了财富的原始积累，并远超目标。你的故事将被写进教科书，成为无数人模仿却无法复制的传奇。", cond: () => ambitionScore > 60 && goalScore >= 100 && ticketCount > 5 },
            { name: "孤独的求道者", desc: "你对世俗的财富目标不屑一顾，将所有资源都投入到自我增值中。虽然最终的财富可能并不惊人，但你内在的成长无人能及。你的人生证明了，过程比结果更重要。", cond: () => growthLevel > 10 && ticketCount < 5 && goalScore < 50 },
            { name: "稳健的保守派", desc: "你的人生信条是“决不负债”。面对信贷的诱惑，你始终不为所动，坚信只有脚踏实地的收入才最可靠。这份稳健让你免于破产，但也可能错过了某些一飞冲天的机会。", cond: () => loanTakenCount === 0 && finalNetWorth > 0 },
            { name: "勤勉的工匠", desc: "你选择了漫长而稳健的道路，不相信一夜暴富的神话，只相信持续的努力和投入。你的人生没有大起大落，但通过不懈的奋斗和自我提升，最终也实现了体面的生活。", cond: () => ambitionScore < 40 && growthLevel > 5 && goalScore > 70 },
            { name: "被时代抛弃的人", desc: "你选择了最长的奋斗年限，却在时代的浪潮中迷失了方向。无论是投资、成长还是把握机会，你似乎都慢了一步。最终，漫长的人生只留下了一声叹息和微薄的积蓄。", cond: () => ambitionScore < 20 && goalScore < 20 },
            { name: "一个标准的普通人", desc: "你的人生就像这个世界上99%的人一样。有过梦想，有过挣扎，也曾站在选择的十字路口。不好不坏，不悲不喜，最终过上了安稳而平凡的一生。这，或许就是生活的真相。", cond: () => true }
        ];
        const matchedPersona = personas.find(p => p.cond());
        return `【人生原型】: ${matchedPersona.name}\n\n${matchedPersona.desc}\n\n------\n【人生数据】\n退休年龄: ${retirementAge}岁\n最终净资产: ${finalNetWorth.toLocaleString()}元\n财富自由完成度: ${Math.max(0, goalScore).toFixed(1)}%\n风险投资次数: ${ticketCount}次\n贷款次数: ${loanTakenCount}次\n自我增值等级: ${growthLevel}级`;
    }

    // --- 移动端体验优化脚本 ---
    let lastTouch = 0;
    document.addEventListener('touchend', function (event) {
        const now = new Date().getTime();
        if (now - lastTouch <= 300) {
            event.preventDefault();
        }
        lastTouch = now;
    }, false);

    window.addEventListener('load', () => {
        document.getElementById('ageModal').style.display = 'flex';
    });

    const actions = {
        activateTurningPoint, pressButton, buyTicket, openCreditModal, settle,
        buyUpgrade, resetGame,
        startGame: age => startGame(Number(age)),
        closeCreditModal() {
            document.getElementById('creditModal').style.display = 'none';
        }
    };

    for (const element of document.querySelectorAll('[data-action]')) {
        const { action, value } = element.dataset;
        element.addEventListener('click', () => actions[action](value));
    }
})();
