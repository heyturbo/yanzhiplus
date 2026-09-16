/*
 * Project TS legacy-battle-v2.js
 * Optional multi-pet combat extension for the original one-versus-one battle.
 * It reads existing per-pet snapshots and never switches or overwrites currentPet.
 */
(function legacyBattleV2() {
  "use strict";

  const REGISTRY_KEY = "projectTS.legacyState.v2";
  const COOLDOWN_SECONDS = 12;
  let cooldownUntil = 0;
  let timer = null;
  let lastAssist = null;

  function parse(value, fallback) {
    try {
      return value ? JSON.parse(value) : fallback;
    } catch (_error) {
      return fallback;
    }
  }

  function getRegistry() {
    return parse(localStorage.getItem(REGISTRY_KEY), { version: 2, battleRoster: [] });
  }

  function saveRoster(roster) {
    const state = getRegistry();
    state.battleRoster = roster;
    state.updatedAt = new Date().toISOString();
    state.revision = (Number.isInteger(state.revision) ? state.revision : 0) + 1;
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(state));
    if (window.ProjectTSStateV2 && typeof window.ProjectTSStateV2.sync === "function") window.ProjectTSStateV2.sync();
  }

  function activeKey() {
    const select = document.getElementById("pet-select");
    return select ? select.value : "";
  }

  function knownPetOptions() {
    const select = document.getElementById("pet-select");
    if (!select) return [];
    return Array.from(select.options)
      .map((option) => ({ key: option.value, label: option.textContent || option.value }))
      .filter((option) => option.key && option.key !== activeKey());
  }

  function currentRoster() {
    const allowed = new Set(knownPetOptions().map((option) => option.key));
    const stored = getRegistry().battleRoster;
    return Array.isArray(stored) ? stored.filter((key) => allowed.has(key)).slice(0, 2) : [];
  }

  function buildSelect(slot) {
    const select = document.createElement("select");
    select.className = "project-ts-assist-select";
    select.dataset.slot = String(slot);
    const empty = document.createElement("option");
    empty.value = "";
    empty.textContent = `协战位 ${slot + 1}（空）`;
    select.appendChild(empty);
    knownPetOptions().forEach((option) => {
      const entry = document.createElement("option");
      entry.value = option.key;
      entry.textContent = option.label;
      select.appendChild(entry);
    });
    select.addEventListener("change", saveSelection);
    return select;
  }

  function saveSelection() {
    const selected = Array.from(document.querySelectorAll(".project-ts-assist-select"))
      .map((select) => select.value)
      .filter(Boolean)
      .filter((value, index, values) => values.indexOf(value) === index)
      .filter((value) => value !== activeKey())
      .slice(0, 2);
    saveRoster(selected);
    syncSelectionUI();
    updateCooldownUI();
  }

  function refreshAssistOptions(select) {
    const available = knownPetOptions();
    const known = new Set(Array.from(select.options).map((option) => option.value));
    available.forEach((option) => {
      if (known.has(option.key)) return;
      const entry = document.createElement("option");
      entry.value = option.key;
      entry.textContent = option.label;
      select.appendChild(entry);
    });
    Array.from(select.options).forEach((option) => {
      if (option.value && !available.some((entry) => entry.key === option.value)) option.remove();
    });
  }

  function syncSelectionUI() {
    const roster = currentRoster();
    document.querySelectorAll(".project-ts-assist-select").forEach((select, index) => {
      refreshAssistOptions(select);
      const desired = roster[index] || "";
      Array.from(select.options).forEach((option) => {
        option.disabled = option.value !== "" && option.value !== desired && roster.includes(option.value);
      });
      select.value = desired;
    });
    const count = document.getElementById("project-ts-assist-count");
    if (count) count.textContent = `${roster.length}/2`;
  }

  function snapshotFor(key) {
    const option = Array.from(document.querySelectorAll("#pet-select option")).find((entry) => entry.value === key);
    const name = option ? option.textContent : "";
    const registryRecord = name && getRegistry().pets ? getRegistry().pets[name] : null;
    const data = name ? parse(localStorage.getItem("petData_" + name), registryRecord && registryRecord.snapshot ? registryRecord.snapshot : null) : null;
    return data && typeof data === "object" ? { name, data } : null;
  }

  function formatNumber(value) {
    if (typeof window.formatLargeNumber === "function") return window.formatLargeNumber(value);
    return Math.floor(value).toLocaleString("zh-CN");
  }

  function combatIsAvailable() {
    return typeof battleState !== "undefined" && battleState && battleState.enemy && typeof battleAttributes !== "undefined" && battleAttributes && battleState.enemy.health > 0;
  }

  function calculateAssistDamage(snapshot) {
    const petLevel = Math.max(1, Number(snapshot.data.petLevel) || 1);
    const wisdom = Math.max(0, Number(snapshot.data.currentWisdom) || 0);
    const skillScore = Math.max(0, Number(snapshot.data.skillScore) || 0);
    const levelElement = document.getElementById("your-pet-level");
    const activeLevel = Math.max(1, Number(levelElement && levelElement.textContent) || 1);
    const activePower = Math.max(1, (Number(battleAttributes.physicalAttack) || 0) + (Number(battleAttributes.magicAttack) || 0));
    const rosterFactor = Math.min(1.15, Math.max(0.3, petLevel / activeLevel));
    const developmentFactor = 1 + Math.min(0.18, wisdom / 10000) + Math.min(0.12, skillScore / 1000000);
    const raw = Math.max(1, Math.floor(activePower * 0.08 * rosterFactor * developmentFactor));
    return typeof calculateDamage === "function" ? Math.max(1, calculateDamage(raw, false, 1)) : raw;
  }

  function updateCooldownUI() {
    const button = document.getElementById("project-ts-assist-attack");
    const hint = document.getElementById("project-ts-assist-hint");
    if (!button || !hint) return;
    const remaining = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
    const roster = currentRoster();
    if (remaining > 0) {
      button.disabled = true;
      button.textContent = `协战冷却 ${remaining}s`;
      hint.textContent = "协战宠物正在调息。";
    } else if (roster.length === 0) {
      button.disabled = true;
      button.textContent = "协战发动";
      hint.textContent = "先从已拥有的宠物中选择协战位。";
    } else {
      button.disabled = false;
      button.textContent = "协战发动";
      hint.textContent = "协战只读取该宠物现有存档，不切换当前宠物。";
    }
  }

  function runAssist() {
    if (!combatIsAvailable()) {
      if (typeof showInfoBox === "function") showInfoBox("请先在当前战斗中获取属性并开始战斗。");
      return;
    }
    if (Date.now() < cooldownUntil) return;
    const candidates = currentRoster().map(snapshotFor).filter(Boolean);
    if (candidates.length === 0) {
      updateCooldownUI();
      return;
    }
    const actor = candidates[Math.floor(Math.random() * candidates.length)];
    const damage = calculateAssistDamage(actor);
    const before = battleState.enemy.health;
    battleState.enemy.health = Math.max(0, battleState.enemy.health - damage);
    lastAssist = { actor: actor.name, damage, before, after: battleState.enemy.health, at: Date.now() };
    cooldownUntil = Date.now() + COOLDOWN_SECONDS * 1000;
    updateCooldownUI();
    try {
      if (typeof logBattleEvent === "function") logBattleEvent(`${actor.name} 发动协战，造成 ${formatNumber(damage)} 点伤害。`, "player", "normal");
      if (typeof updateUI === "function") updateUI();
    } catch (error) {
      // The base battle loop owns its display state. An incomplete legacy
      // display refresh must not repeat the already-settled assist damage.
      console.warn("协战界面刷新失败，伤害已按原战斗状态结算：", error);
    }
    window.clearInterval(timer);
    timer = window.setInterval(() => {
      updateCooldownUI();
      if (Date.now() >= cooldownUntil) window.clearInterval(timer);
    }, 250);
  }

  function mount() {
    const panelRoot = document.querySelector("#fightingDrawer .battle-system-pet-info");
    if (!panelRoot || document.getElementById("project-ts-assist-panel")) return false;
    const panel = document.createElement("section");
    panel.id = "project-ts-assist-panel";
    panel.className = "project-ts-assist-panel";
    panel.innerHTML = "<div class=\"project-ts-assist-title\"><span>协战宠物</span><span id=\"project-ts-assist-count\">0/2</span></div><div class=\"project-ts-assist-slots\"></div><div class=\"project-ts-assist-actions\"><button id=\"project-ts-assist-attack\" type=\"button\">协战发动</button><span id=\"project-ts-assist-hint\"></span></div>";
    panelRoot.appendChild(panel);
    const slots = panel.querySelector(".project-ts-assist-slots");
    slots.append(buildSelect(0), buildSelect(1));
    document.getElementById("project-ts-assist-attack").addEventListener("click", runAssist);
    const primarySelect = document.getElementById("pet-select");
    const refreshAfterPrimaryChange = () => window.setTimeout(() => {
      const roster = currentRoster();
      saveRoster(roster);
      syncSelectionUI();
      updateCooldownUI();
    }, 0);
    primarySelect.addEventListener("change", refreshAfterPrimaryChange);
    new MutationObserver(refreshAfterPrimaryChange).observe(primarySelect, { childList: true });
    window.ProjectTSBattleV2 = Object.freeze({
      sync: () => { syncSelectionUI(); updateCooldownUI(); },
      inspect: () => ({ roster: currentRoster(), cooldownUntil, lastAssist }),
    });
    syncSelectionUI();
    updateCooldownUI();
    return true;
  }

  function boot(attempt) {
    if (!mount() && attempt < 30) window.setTimeout(() => boot(attempt + 1), 100);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(0), { once: true });
  else boot(0);
})();
