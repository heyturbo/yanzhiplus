
    const resultElement = document.getElementById('result');
    const assetElement = document.getElementById('asset');
    const tonglingCountElement = document.getElementById('tonglingCount');
    const tonglingCostElement = document.getElementById('tonglingCost');
    const bountyInfoElement = document.getElementById('bountyInfo');
    const overlayElement = document.getElementById('overlay');

    let asset = 0;
    let tonglingCount = 0;
    let currentBounty = null;
    let isEuropeKing = false;
    let merchantEvent = false;
    let merchantCost = 0;
    let merchantCount = 0;
    let merchantPrice = 0;
    let merchantSavings = 0;

    const items = [
      { range: [90, 180], name: '敏捷' },
      { range: [90, 180], name: '信仰' },
      { range: [90, 180], name: '耐力' },
      { range: [18, 36], name: '‰ HP上限' },
      { range: [736, 1132], name: '生命值上限' },
      { range: [18, 36], name: '‰ MP 上限' },
      { range: [736, 1132], name: '法力值上限' },
      { range: [18, 36], name: '‰ 法术防' },
      { range: [18, 36], name: '‰ 防御' },
      { range: [51, 102], name: '速度' },
      { range: [51, 102], name: '韧性' },
      { range: [3, 4], name: '‰ 速度' },
      { range: [764, 1296], name: '恢复' },
      { range: [236, 488], name: '法术暴击' },
      { range: [236, 488], name: '法术暴击抵抗' },
      { range: [236, 488], name: '忽视目标物防' },
      { range: [236, 488], name: '忽视目标法防' },
      { range: [236, 488], name: '法术闪避' },
      { range: [236, 488], name: '忽视法术闪避' },
      { range: [236, 488], name: '法术命中' },
      { range: [236, 488], name: '物理暴击' },
      { range: [236, 488], name: '物理暴击抵抗' },
      { range: [236, 488], name: '物理闪避' },
      { range: [236, 488], name: '忽视物理闪避' },
      { range: [236, 488], name: '物理命中' },
      { range: [51, 76], name: '每回合怒气' },
    ];

    function getRandomItem() {
      const item = items[Math.floor(Math.random() * items.length)];
      const value = Math.floor(Math.random() * (item.range[1] - item.range[0] + 1)) + item.range[0];
      return `+${value} ${item.name}`;
    }

    function getRandomCount() {
      const rand = Math.random();
      if (rand < 0.1) return 1;
      if (rand < 0.3) return 2;
      if (rand < 0.6) return 3;
      if (rand < 0.95) return 4;
      return 5;
    }

    function checkEuropeKing(resultArray) {
      let sum = 0;
      for (const result of resultArray) {
        if (result.includes('‰ 速度')) {
          sum += parseInt(result.match(/\d+/)[0]) * 45;
        } else if (result.includes('速度')) {
          sum += parseInt(result.match(/\d+/)[0]) * 0.5;
        } else if (result.includes('敏捷')) {
          sum += parseInt(result.match(/\d+/)[0]) * 1;
        }
      }
      return sum >= 361;
    }

    function showOverlay() {
      overlayElement.classList.add('show');
      setTimeout(() => {
        overlayElement.classList.remove('show');
      }, 1000);
    }

    document.getElementById('tonglingBtn').addEventListener('click', () => {
      if (asset >= (merchantEvent ? merchantPrice : 6.5)) {
        asset -= merchantEvent ? merchantPrice : 6.5;
        assetElement.textContent = asset.toFixed(2);
        tonglingCount++;
        tonglingCountElement.textContent = tonglingCount;
        tonglingCostElement.textContent = `${(tonglingCount * 6.5).toFixed(2)}${merchantEvent ? `（商人已为你节省了${merchantSavings.toFixed(2)}元）` : ''}`;

        if (merchantEvent) {
          merchantCount--;
          merchantSavings += 6.5 - merchantPrice;
          if (merchantCount === 0) {
            merchantEvent = false;
          }
        }

        const count = getRandomCount();
        const resultArray = [];
        for (let i = 0; i < count; i++) {
          resultArray.push(getRandomItem());
        }
        resultElement.innerHTML = resultArray.join('<br>');
        checkBounty(resultArray);

        if (checkEuropeKing(resultArray)) {
          isEuropeKing = true;
          alert('如此好运，说走就走吗？');
        }

        if (!currentBounty && (Math.random() < 0.15 || (isEuropeKing && Math.random() < 0.88))) {
          isEuropeKing = false;
          generateBounty();
        }

        if (tonglingCount % 50 === 0 && Math.random() < 0.15 && !currentBounty) {
          generateMerchantEvent();
        }
      } else {
        alert('资产不足，无法通灵!');
      }
    });

    function generateBounty() {
        // 随机选择 target 范围
        let target;
        let reward;
        const randomChoice = Math.random();

        if (randomChoice < 0.20) {
            // 20% 概率：[181, 299]
            target = Math.floor(Math.random() * (299 - 181 + 1)) + 181;
            reward = Math.floor(Math.random() * (600 - 280 + 1)) + 280;  // 随机在[280,600]内取值
        } else if (randomChoice < 0.70) {
            // 50% 概率：[300, 359]
            target = Math.floor(Math.random() * (359 - 300 + 1)) + 300;
            reward = target * 5;  // target * 5
        } else if (randomChoice < 0.90) {
            // 20% 概率：[360, 440]
            target = Math.floor(Math.random() * (440 - 360 + 1)) + 360;
            reward = target * (Math.floor(Math.random() * (15 - 10 + 1)) + 10);  // target * [10~15]
        } else if (randomChoice < 0.95) {
            // 5% 概率：[441, 500]
            target = Math.floor(Math.random() * (500 - 441 + 1)) + 441;
            reward = target * 15;  // target * 15
        } else if (randomChoice < 0.99) {
            // 4% 概率：[501, 530]
            target = Math.floor(Math.random() * (530 - 501 + 1)) + 501;
            reward = target * (Math.floor(Math.random() * (25 - 20 + 1)) + 20);  // target * [20~25]
        } else {
            // 1% 概率：[531, 540]
            target = Math.floor(Math.random() * (540 - 531 + 1)) + 531;
            reward = target * 30 + 5000;  // target * 30 + 5000
        }

        // 设置当前的悬赏任务
        currentBounty = { target, reward };
        bountyInfoElement.innerHTML = `
            <p style="color: #fefefe;font-weight: bold;">有一个新的悬赏通灵，赏金${reward}元，是否接受?</p>
            <div class="button-container">
              <button id="acceptBtn">接受</button>
              <button id="declineBtn">拒绝</button>
              <button id="descripBtn">说明</button>
            </div>
        `;

        document.getElementById('acceptBtn').addEventListener('click', () => {
            bountyInfoElement.innerHTML = `
                <p style="color: #fefefe;font-weight: bold;">你需要帮助神秘玩家洗出${target}点敏捷，如放弃则支付1000元违约金</p>
                <div class="button-container">
                <button id="giveUpBtn">放弃</button>
                <button id="autoBtn">代洗</button>
                </div>
            `;

            let autoWashInterval = null;

            document.getElementById('giveUpBtn').addEventListener('click', () => {
                asset -= 1000;
                assetElement.textContent = asset;
                currentBounty = null;
                bountyInfoElement.innerHTML = '';
                if (autoWashInterval) {
                    clearInterval(autoWashInterval);
                    autoWashInterval = null;
                }
            });

            document.getElementById('autoBtn').addEventListener('click', () => {
                if (autoWashInterval) {
                    clearInterval(autoWashInterval);
                    autoWashInterval = null;
                } else {
                    autoWashInterval = setInterval(() => {
                        if (asset < (merchantEvent ? merchantPrice : 6.5)) {
                            clearInterval(autoWashInterval);
                            autoWashInterval = null;
                            alert("资产不足，代洗已停止");
                            return;
                        }
                        document.getElementById('tonglingBtn').click();

                        const resultArray = resultElement.innerHTML.split('<br>');
                        let sum = 0;
                        for (const result of resultArray) {
                            if (result.includes('‰ 速度')) {
                                sum += parseInt(result.match(/\d+/)[0]) * 45;
                            } else if (result.includes('速度')) {
                                sum += parseInt(result.match(/\d+/)[0]) * 0.5;
                            } else if (result.includes('敏捷')) {
                                sum += parseInt(result.match(/\d+/)[0]) * 1;
                            }
                        }

                        if (sum >= currentBounty.target) {
                            clearInterval(autoWashInterval);
                            autoWashInterval = null;
                            bountyInfoElement.innerHTML = `
                                <p style="color: #fefefe;font-weight: bold;">当前敏捷换算为${sum}，恭喜你完成了悬赏!</p>
                                <div class="button-container">
                                <button id="claimBtn">领取赏金</button>
                                </div>
                            `;
                            document.getElementById('claimBtn').addEventListener('click', () => {
                                asset += currentBounty.reward;
                                assetElement.textContent = asset;
                                currentBounty = null;
                                bountyInfoElement.innerHTML = '';
                            });
                        }
                    }, 100); // 每0.1秒执行一次
                }
            });
        });

        document.getElementById('declineBtn').addEventListener('click', () => {
            currentBounty = null;
            bountyInfoElement.innerHTML = '';
        });

        document.getElementById('descripBtn').addEventListener('click', () => {
            openModal("\n1. 悬赏奖金越高，难度越大 \n2. 敏捷的换算方式：\n 每1 ‰速度 = 45敏捷；每2速度 = 1敏捷");
        });
    }

    function checkBounty(resultArray) {
      if (currentBounty) {
        let sum = 0;
        for (const result of resultArray) {
          if (result.includes('‰ 速度')) {
            sum += parseInt(result.match(/\d+/)[0]) * 45;
          } else if (result.includes('速度')) {
            sum += parseInt(result.match(/\d+/)[0]) * 0.5;
          } else if (result.includes('敏捷')) {
            sum += parseInt(result.match(/\d+/)[0]) * 1;
          }
        }
        console.log(`当前敏捷共计${sum}`);
        if (sum >= currentBounty.target) {
          bountyInfoElement.innerHTML = `
            <p style="color: #fefefe;font-weight: bold;">当前敏捷换算为${sum}，恭喜你完成了悬赏!</p>
            <div class="button-container">
            <button id="claimBtn">领取赏金</button>
            </div>
          `;
          document.getElementById('claimBtn').addEventListener('click', () => {
            asset += currentBounty.reward;
            assetElement.textContent = asset;
            currentBounty = null;
            bountyInfoElement.innerHTML = '';
          });
        }
      }
    }

    const modal = document.getElementById('modal');
    const modalText = document.getElementById('modalText');
    const confirmBtn = document.getElementById('confirmBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const closeBtn = document.getElementsByClassName('close')[0];

    closeBtn.addEventListener('click', closeModal);
    confirmBtn.addEventListener('click', confirmModal);
    cancelBtn.addEventListener('click', cancelModal);

    function openModal(text) {
      modalText.textContent = text;
      modal.style.display = 'block';
    }

    function closeModal() {
      modal.style.display = 'none';
    }

    function confirmModal() {
      closeModal();
      if (merchantEvent) {
        if (asset >= merchantCost) {
          asset -= merchantCost;
          assetElement.textContent = asset.toFixed(2);
          tonglingBtn.click();
        } else {
          openModal('收手吧，赌海无涯');
        }
      } else {
        tonglingBtn.click();
      }
    }

    function cancelModal() {
      closeModal();
    }

    function generateMerchantEvent() {
      const cost = Math.floor(Math.random() * 100) + 1;
      const count = cost * 10;
      const price = Math.floor(Math.random() * 4) + 3;

      merchantEvent = true;
      merchantCost = cost;
      merchantCount = count;
      merchantPrice = price;
      merchantSavings = 0;

      bountyInfoElement.innerHTML = `
        <p style="color: #fefefe;font-weight: bold;">只需要${cost}的手续费，就能优惠买到${price}元的通灵${count}个，是否需要？</p>
        <div class="button-container">
        <button id="acceptMerchantBtn">交易</button>
        <button id="declineMerchantBtn">离开</button>
        </div>
      `;

      document.getElementById('acceptMerchantBtn').addEventListener('click', () => {
        if (asset >= cost) {
          asset -= cost;
          assetElement.textContent = asset.toFixed(2);
          bountyInfoElement.innerHTML = '';
        } else {
          openModal('收手吧，赌海无涯');
          merchantEvent = false;
          bountyInfoElement.innerHTML = '';
        }
      });

      document.getElementById('declineMerchantBtn').addEventListener('click', () => {
        merchantEvent = false;
        bountyInfoElement.innerHTML = '';
      });
    }

    function deductGold() {
        window.parent.postMessage({ type: 'deductGold' }, 'http://tianfuxilian.top');
    }

    window.addEventListener('message', function(event) {
        if (event.origin !== 'http://tianfuxilian.top') return;

        if (event.data.type === 'success(650)') {
            asset += 650;
            document.getElementById('asset').innerText = asset;
        } else if (event.data.type === 'success(65)') {
            asset += 65;
            document.getElementById('asset').innerText = asset;
        }
    });

    function exchangeGold() {
        if (asset > 0) {
            const goldToAdd = Math.round(asset / 6.5 * 20) * 1000;
            asset = 0;
            document.getElementById('asset').innerText = asset;
            window.parent.postMessage({ type: 'exchangeGold', amount: goldToAdd }, 'http://tianfuxilian.top');
        }
    }

    function reset() {
      asset = 0;
      assetElement.textContent = asset;
      tonglingCount = 0;
      tonglingCountElement.textContent = tonglingCount;
      tonglingCostElement.textContent = '0';
      resultElement.innerHTML = '';
    }
