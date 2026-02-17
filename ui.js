// ui.js — HUD (HTML overlay), upgrade menu, character select, thought bubbles
window.CK = window.CK || {};

CK.UI = {
  elements: {},
  upgradeMenuOpen: false,
  upgradeMenuIndex: 0,
  charSelectActive: false,
  floatingTexts: [],

  init() {
    this.elements = {
      hud: document.getElementById('hud'),
      coins: document.getElementById('coins'),
      tray: document.getElementById('tray'),
      trayCount: document.getElementById('tray-count'),
      upgradeMenu: document.getElementById('upgrade-menu'),
      upgradeList: document.getElementById('upgrade-list'),
      charSelect: document.getElementById('char-select'),
      message: document.getElementById('message'),
    };
    this.upgradeMenuOpen = false;
    this.charSelectActive = false;
    this.updateCoins();
    this.updateTray();
  },

  updateCoins() {
    if (this.elements.coins) {
      const pending = CK.Customers.pendingCoins;
      const pendingStr = pending > 0 ? ` (+${pending} at register)` : '';
      this.elements.coins.textContent = CK.Game.state.coins + pendingStr;
    }
  },

  updateTray() {
    if (this.elements.tray) {
      const tray = CK.Player.tray;
      const cap = CK.Player.trayCapacity;

      if (tray.length === 0) {
        this.elements.tray.innerHTML = '<span class="empty">Empty</span>';
      } else {
        this.elements.tray.innerHTML = tray.map(ing => {
          const data = CK.INGREDIENTS[ing];
          return `<span class="tray-item" style="background:${data.color};color:#333">${data.name}</span>`;
        }).join('');
      }
      this.elements.trayCount.textContent = `${tray.length}/${cap}`;
    }
  },

  showMessage(text, duration) {
    if (this.elements.message) {
      this.elements.message.textContent = text;
      this.elements.message.style.display = 'block';
      this.elements.message.style.opacity = '1';
      if (duration) {
        setTimeout(() => {
          this.elements.message.style.opacity = '0';
          setTimeout(() => {
            this.elements.message.style.display = 'none';
          }, 300);
        }, duration);
      }
    }
  },

  hideMessage() {
    if (this.elements.message) {
      this.elements.message.style.display = 'none';
    }
  },

  showFloating(x, y, text, color) {
    CK.Customers.floatingTexts.push({
      x, y, text, color: color || '#FFF', life: 1.2,
    });
  },

  // ─── Upgrade Menu ────────────────────────────────────
  showUpgradeMenu() {
    if (this.upgradeMenuOpen) return;
    this.upgradeMenuOpen = true;
    this.upgradeMenuIndex = 0;
    CK.Game.paused = true;
    this.renderUpgradeMenu();
    this.elements.upgradeMenu.style.display = 'block';
  },

  hideUpgradeMenu() {
    this.upgradeMenuOpen = false;
    CK.Game.paused = false;
    this.elements.upgradeMenu.style.display = 'none';
  },

  renderUpgradeMenu() {
    const available = this.getAvailableUpgrades();
    if (available.length === 0) {
      this.elements.upgradeList.innerHTML = '<div class="upgrade-empty">No upgrades available!</div>';
      return;
    }

    this.elements.upgradeList.innerHTML = available.map((up, i) => {
      const canAfford = CK.Game.state.coins >= up.cost;
      const selected = i === this.upgradeMenuIndex;
      return `<div class="upgrade-item ${selected ? 'selected' : ''} ${canAfford ? '' : 'too-expensive'}">
        <div class="upgrade-name">${up.name}</div>
        <div class="upgrade-desc">${up.desc}</div>
        <div class="upgrade-cost">${up.cost} coins</div>
      </div>`;
    }).join('');

    const selectedEl = this.elements.upgradeList.querySelector('.upgrade-item.selected');
    if (selectedEl) selectedEl.scrollIntoView({ block: 'nearest' });
  },

  getAvailableUpgrades() {
    const coins = CK.Game.state.coins;
    const levels = CK.Game.state.stationLevels || {};
    const list = CK.UPGRADES.filter(up => {
      if (CK.Game.state.purchased.includes(up.id)) return false;
      if (up.id === 'tray2' && !CK.Game.state.purchased.includes('tray1')) return false;
      if (up.id === 'maxcust2' && !CK.Game.state.purchased.includes('maxcust1')) return false;
      // Station level upgrades: station must be unlocked, and must be the next level
      if (up.type === 'station_level') {
        if (!CK.Game.state.unlockedStations.includes(up.target)) return false;
        const currentLevel = levels[up.target] || 1;
        if (up.level !== currentLevel + 1) return false;
      }
      return true;
    });
    // Sort: affordable first, then by cost ascending
    list.sort((a, b) => {
      const aAfford = coins >= a.cost ? 0 : 1;
      const bAfford = coins >= b.cost ? 0 : 1;
      if (aAfford !== bAfford) return aAfford - bAfford;
      return a.cost - b.cost;
    });
    return list;
  },

  navigateUpgrade(dir) {
    if (!this.upgradeMenuOpen) return;
    const available = this.getAvailableUpgrades();
    if (available.length === 0) return;

    if (dir === 'up') this.upgradeMenuIndex--;
    if (dir === 'down') this.upgradeMenuIndex++;
    this.upgradeMenuIndex = Math.max(0, Math.min(available.length - 1, this.upgradeMenuIndex));
    this.renderUpgradeMenu();
  },

  purchaseUpgrade() {
    if (!this.upgradeMenuOpen) return;
    const available = this.getAvailableUpgrades();
    if (available.length === 0) return;

    const up = available[this.upgradeMenuIndex];
    if (!up || CK.Game.state.coins < up.cost) {
      this.showMessage('Not enough coins!', 1500);
      return;
    }

    CK.Game.state.coins -= up.cost;
    CK.Game.state.purchased.push(up.id);
    CK.Game.applyUpgrade(up);
    this.updateCoins();
    this.hideUpgradeMenu();
    this.showMessage('Purchased: ' + up.name, 2000);
  },

  // ─── Character Select ────────────────────────────────
  showCharSelect() {
    this.charSelectActive = true;
    CK.Game.paused = true;
    const el = this.elements.charSelect;
    el.style.display = 'flex';

    const chars = Object.entries(CK.PLAYER_CHARS);
    el.innerHTML = `
      <div class="char-select-title">Choose Your Character!</div>
      <div class="char-options">
        ${chars.map(([id, data]) => `
          <div class="char-option" data-char="${id}">
            <div class="char-preview" style="background:${data.bodyColor}; border: 3px solid ${data.earColor};">
              <div class="char-ear-left" style="background:${data.earColor}"></div>
              <div class="char-ear-right" style="background:${data.earColor}"></div>
              <div class="char-eye left"></div>
              <div class="char-eye right"></div>
            </div>
            <div class="char-name">${data.name}</div>
          </div>
        `).join('')}
      </div>
    `;

    el.querySelectorAll('.char-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const charId = opt.dataset.char;
        CK.Game.state.charId = charId;
        CK.Player.charId = charId;
        this.charSelectActive = false;
        CK.Game.paused = false;
        el.style.display = 'none';
        CK.Game.save();
        this.showMessage('Welcome, little ' + CK.PLAYER_CHARS[charId].name + '!', 2000);
      });
    });
  },

  handleKey(key) {
    if (this.upgradeMenuOpen) {
      if (key === 'ArrowUp' || key === 'w') this.navigateUpgrade('up');
      else if (key === 'ArrowDown' || key === 's') this.navigateUpgrade('down');
      else if (key === 'ArrowRight' || key === 'd' || key === 'Enter' || key === ' ') this.purchaseUpgrade();
      else if (key === 'ArrowLeft' || key === 'a' || key === 'Escape') this.hideUpgradeMenu();
      return true; // consumed
    }
    return false;
  },
};
