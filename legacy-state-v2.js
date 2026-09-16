/*
 * Project TS legacy-state-v2.js
 *
 * This adapter deliberately sits beside the original global scripts instead of
 * replacing them. The original petData_<name> and gameState keys remain the
 * runtime contract. v2 keeps a versioned registry and uses it only to repair
 * missing per-pet snapshots, prevent accidental overwrites during a switch,
 * and make a portable backup available to the player.
 */
(function legacyStateV2() {
  "use strict";

  const REGISTRY_KEY = "projectTS.legacyState.v2";
  const REGISTRY_VERSION = 2;
  const PET_PREFIX = "petData_";
  const MAX_HISTORY = 12;
  let originals = null;
  let isHydrating = false;

  function safeParse(value, fallback) {
    if (typeof value !== "string" || value.length === 0) return fallback;
    try {
      return JSON.parse(value);
    } catch (_error) {
      return fallback;
    }
  }

  function clone(value) {
    if (value === undefined) return undefined;
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (_error) {
      return null;
    }
  }

  function getSelect(id) {
    return document.getElementById(id);
  }

  function getActivePetKey() {
    const select = getSelect("pet-select");
    return select && select.value ? select.value : null;
  }

  function getActivePetName() {
    try {
      if (typeof currentPet !== "undefined" && currentPet && currentPet.name) return String(currentPet.name);
    } catch (_error) {
      // The original script may not have created currentPet during first load.
    }
    const select = getSelect("pet-select");
    if (!select || select.selectedIndex < 0) return null;
    return select.options[select.selectedIndex] ? select.options[select.selectedIndex].text : null;
  }

  function optionKeys(id) {
    const select = getSelect(id);
    if (!select) return [];
    return Array.from(select.options).map((option) => option.value).filter(Boolean);
  }

  function readRegistry() {
    const saved = safeParse(localStorage.getItem(REGISTRY_KEY), null);
    if (!saved || saved.version !== REGISTRY_VERSION || !saved.pets || typeof saved.pets !== "object") {
      return {
        version: REGISTRY_VERSION,
        revision: 0,
        updatedAt: null,
        activePetKey: null,
        petOrder: [],
        pets: {},
        gameState: null,
        battleRoster: [],
        history: [],
      };
    }
    return saved;
  }

  function writeRegistry(registry, reason) {
    const next = {
      ...registry,
      version: REGISTRY_VERSION,
      revision: (Number.isInteger(registry.revision) ? registry.revision : 0) + 1,
      updatedAt: new Date().toISOString(),
      history: [
        { at: new Date().toISOString(), reason: reason || "同步", activePetKey: registry.activePetKey || null },
        ...(Array.isArray(registry.history) ? registry.history : []),
      ].slice(0, MAX_HISTORY),
    };
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(next));
    updateStatus("已保护", next);
    return next;
  }

  function captureLegacyPetSnapshots(registry) {
    const result = { ...registry, pets: { ...(registry.pets || {}) } };
    const possibleNames = new Set();
    const activeName = getActivePetName();
    if (activeName) possibleNames.add(activeName);

    Object.keys(localStorage)
      .filter((key) => key.indexOf(PET_PREFIX) === 0)
      .forEach((key) => possibleNames.add(key.slice(PET_PREFIX.length)));

    possibleNames.forEach((name) => {
      const snapshot = safeParse(localStorage.getItem(PET_PREFIX + name), null);
      if (!snapshot || typeof snapshot !== "object") return;
      result.pets[name] = {
        savedAt: new Date().toISOString(),
        snapshot: clone(snapshot),
      };
    });

    result.activePetKey = getActivePetKey();
    result.petOrder = optionKeys("pet-select");
    result.gameState = safeParse(localStorage.getItem("gameState"), result.gameState || null);
    return result;
  }

  function persist(reason) {
    if (isHydrating) return;
    const registry = captureLegacyPetSnapshots(readRegistry());
    writeRegistry(registry, reason);
  }

  function restoreMissingPetSnapshots() {
    const registry = readRegistry();
    if (!registry.pets || typeof registry.pets !== "object") return false;
    let repaired = false;
    Object.entries(registry.pets).forEach(([name, record]) => {
      if (!record || !record.snapshot || localStorage.getItem(PET_PREFIX + name)) return;
      localStorage.setItem(PET_PREFIX + name, JSON.stringify(record.snapshot));
      repaired = true;
    });
    if (!localStorage.getItem("gameState") && registry.gameState) {
      localStorage.setItem("gameState", JSON.stringify(registry.gameState));
      repaired = true;
    }
    return repaired;
  }

  function updateStatus(label, registry) {
    const target = document.getElementById("project-ts-save-status");
    if (!target) return;
    const data = registry || readRegistry();
    const date = data.updatedAt ? new Date(data.updatedAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }) : "未建立";
    target.textContent = `存档保护：${label} · ${Object.keys(data.pets || {}).length} 只宠物 · ${date}`;
    target.dataset.state = label;
  }

  function downloadBackup() {
    persist("手动导出前同步");
    const payload = {
      format: "Project TS Legacy Backup",
      version: REGISTRY_VERSION,
      exportedAt: new Date().toISOString(),
      registry: readRegistry(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Project-TS-备份-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    updateStatus("已导出", readRegistry());
  }

  function importBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const payload = safeParse(String(reader.result || ""), null);
      if (!payload || payload.format !== "Project TS Legacy Backup" || !payload.registry || payload.registry.version !== REGISTRY_VERSION) {
        updateStatus("导入失败", readRegistry());
        if (typeof showInfoBox === "function") showInfoBox("备份文件不属于当前 Project TS 存档格式。");
        return;
      }
      if (!window.confirm("导入会覆盖当前浏览器中的 Project TS 存档。确定继续吗？")) return;
      localStorage.setItem(REGISTRY_KEY, JSON.stringify(payload.registry));
      Object.entries(payload.registry.pets || {}).forEach(([name, record]) => {
        if (record && record.snapshot) localStorage.setItem(PET_PREFIX + name, JSON.stringify(record.snapshot));
      });
      if (payload.registry.gameState) localStorage.setItem("gameState", JSON.stringify(payload.registry.gameState));
      updateStatus("已导入", payload.registry);
      if (typeof showInfoBox === "function") showInfoBox("备份已导入，请点击“读档”恢复当前界面。");
    };
    reader.readAsText(file, "utf-8");
  }

  function openImportPicker() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.addEventListener("change", () => importBackup(input.files && input.files[0]));
    input.click();
  }

  function bindLegacyFunctions() {
    if (originals || typeof window.storeCurrentPetData !== "function" || typeof window.saveGameState !== "function") return false;

    originals = {
      storeCurrentPetData: window.storeCurrentPetData,
      restorePetData: window.restorePetData,
      handlePetChange: window.handlePetChange,
      saveGameState: window.saveGameState,
      loadGameState: window.loadGameState,
      deleteAllPetData: window.deleteAllPetData,
    };

    window.storeCurrentPetData = function stateV2StoreCurrentPetData() {
      const result = originals.storeCurrentPetData.apply(this, arguments);
      persist("宠物快照");
      return result;
    };

    window.restorePetData = function stateV2RestorePetData() {
      const name = arguments[0];
      const registry = readRegistry();
      if (name && !localStorage.getItem(PET_PREFIX + name) && registry.pets && registry.pets[name] && registry.pets[name].snapshot) {
        localStorage.setItem(PET_PREFIX + name, JSON.stringify(registry.pets[name].snapshot));
      }
      const result = originals.restorePetData.apply(this, arguments);
      updateStatus("已切换", readRegistry());
      return result;
    };

    if (typeof originals.handlePetChange === "function") {
      window.handlePetChange = function stateV2HandlePetChange() {
        const previousKey = getActivePetKey();
        persist("切换前保护");
        const result = originals.handlePetChange.apply(this, arguments);
        const targetKey = arguments[0] || getActivePetKey();
        const registry = readRegistry();
        registry.activePetKey = targetKey || previousKey || null;
        writeRegistry(captureLegacyPetSnapshots(registry), "切换后同步");
        return result;
      };
    }

    window.saveGameState = function stateV2SaveGameState() {
      const result = originals.saveGameState.apply(this, arguments);
      persist("手动存档");
      return result;
    };

    if (typeof originals.loadGameState === "function") {
      window.loadGameState = function stateV2LoadGameState() {
        isHydrating = true;
        const repaired = restoreMissingPetSnapshots();
        isHydrating = false;
        const result = originals.loadGameState.apply(this, arguments);
        // The original reader may show a confirmation dialog and hydrate later.
        // Do not write a new snapshot here: that would overwrite the state the
        // player is about to load. The next manual save, switch or page-hide
        // event captures the restored values instead.
        updateStatus(repaired ? "已修复，等待读档" : "等待读档", readRegistry());
        return result;
      };
    }

    if (typeof originals.deleteAllPetData === "function") {
      window.deleteAllPetData = function stateV2DeleteAllPetData() {
        const result = originals.deleteAllPetData.apply(this, arguments);
        localStorage.removeItem(REGISTRY_KEY);
        updateStatus("已清空", readRegistry());
        return result;
      };
    }

    window.ProjectTSStateV2 = Object.freeze({
      version: REGISTRY_VERSION,
      exportBackup: downloadBackup,
      importBackup: openImportPicker,
      sync: () => persist("手动同步"),
      inspect: () => clone(readRegistry()),
    });
    return true;
  }

  function addSaveControls() {
    const container = document.getElementById("loadContainer");
    if (!container || document.getElementById("project-ts-export-save")) return;
    const exportButton = document.createElement("button");
    exportButton.id = "project-ts-export-save";
    exportButton.className = "saveAndLoadGameState project-ts-save-action";
    exportButton.type = "button";
    exportButton.textContent = "导出备份";
    exportButton.addEventListener("click", downloadBackup);

    const importButton = document.createElement("button");
    importButton.id = "project-ts-import-save";
    importButton.className = "saveAndLoadGameState project-ts-save-action";
    importButton.type = "button";
    importButton.textContent = "导入备份";
    importButton.addEventListener("click", openImportPicker);

    const status = document.createElement("div");
    status.id = "project-ts-save-status";
    status.className = "project-ts-save-status";
    status.setAttribute("aria-live", "polite");

    container.append(exportButton, importButton);
    container.parentElement && container.parentElement.append(status);
    updateStatus("就绪", readRegistry());
  }

  function boot(attempt) {
    if (!bindLegacyFunctions()) {
      if (attempt < 30) window.setTimeout(() => boot(attempt + 1), 100);
      return;
    }
    restoreMissingPetSnapshots();
    addSaveControls();
    persist("兼容层初始化");

    window.addEventListener("beforeunload", () => {
      try {
        persist("离开页面前同步");
      } catch (_error) {
        // Browsers may restrict storage during unload. Existing save remains intact.
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") persist("切出页面同步");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(0), { once: true });
  else boot(0);
})();
