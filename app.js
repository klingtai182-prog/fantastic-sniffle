/* =============================================
   YOSAVA ASSET STUDIO - MAIN APPLICATION
   ============================================= */

'use strict';

// ─── STATE ───────────────────────────────────────────────────────
const STATE = {
  activeModule: 'asset-manager',
  activeTab: 'asset-manager',
  project: {
    name: 'My RTS Project',
    characters: [],
    buildings: [],
    effects: [],
    environment: [],
    icons: [],
    animations: []
  },
  selectedAssets: [],
  currentAnimation: { name: 'Idle', direction: 'South', fps: 8, loop: true, currentFrame: 0, playing: false },
  camera: { height: 45, rotation: 45, zoom: 1, projection: 'isometric', lighting: 'top-right', shadow: true, grid: true, checker: false },
  buildingGrid: { size: 2, snap: true, shadow: true, safeArea: true },
  world: { ground: true, grass: true, road: false, buildings: true, characters: true, trees: true, decorations: false, effects: true },
  spriteSheet: { cols: 8, rows: 4, padding: 1, spacing: 1, frameW: 64, frameH: 64 },
  pivotMode: 'bottom-center',
  viewMode: 'grid',
  versionHistory: [],
  undoStack: [],
  redoStack: [],
  openModules: ['asset-manager'],
  aiProcessing: false,
  totalAssets: 0,
  loadedAssets: [],
  selectedAsset: null,
  filters: { type: 'all', search: '', sort: 'name', tags: [] },
  palette: ['#7c3aed','#06b6d4','#10b981','#f59e0b','#ef4444','#f97316','#ec4899','#ffffff','#000000','#6b7280'],
};

// ─── MODULE REGISTRY ─────────────────────────────────────────────
const MODULES = [
  { id: 'asset-manager',     icon: '📁', label: 'Asset Manager',       short: 'Assets' },
  { id: 'character-builder', icon: '🧙', label: 'Character Builder',    short: 'Character' },
  { id: 'building-builder',  icon: '🏰', label: 'Building Builder',     short: 'Building' },
  { id: 'effect-builder',    icon: '✨', label: 'Effect Builder',       short: 'Effects' },
  { id: 'environment-builder',icon:'🌲', label: 'Environment Builder',  short: 'Environ.' },
  { id: 'icon-builder',      icon: '🎨', label: 'Icon Builder',         short: 'Icons' },
  { id: 'animation-editor',  icon: '🎬', label: 'Animation Editor',     short: 'Animate' },
  { id: 'sprite-sheet',      icon: '🗃️', label: 'Sprite Sheet Builder', short: 'Sprites' },
  { id: 'camera-preview',    icon: '📷', label: 'Camera Preview',       short: 'Camera' },
  { id: 'building-preview',  icon: '🏗️', label: 'Building Preview',     short: 'Bld. Prev.' },
  { id: 'world-preview',     icon: '🌍', label: 'World Preview',        short: 'World' },
  { id: 'export-center',     icon: '📦', label: 'Export Center',        short: 'Export' },
];

const ANIM_TYPES = ['Idle','Run','Attack','Death','Hurt','Skill','Custom'];
const DIRECTIONS = ['North','NorthEast','East','SouthEast','South','SouthWest','West','NorthWest'];
const DIR_ARROWS = { North:'↑', NorthEast:'↗', East:'→', SouthEast:'↘', South:'↓', SouthWest:'↙', West:'←', NorthWest:'↖' };

// ─── DEMO DATA ────────────────────────────────────────────────────
const DEMO_ASSETS = [
  { id: 1, name: 'Warrior', type: 'character', tags: ['hero','melee'], frames: 32, favorite: true, anim: 'Idle', dir: 'South', emoji: '🧙', color: '#7c3aed' },
  { id: 2, name: 'Archer', type: 'character', tags: ['ranged'], frames: 24, favorite: false, anim: 'Run', dir: 'East', emoji: '🏹', color: '#06b6d4' },
  { id: 3, name: 'Mage', type: 'character', tags: ['magic','hero'], frames: 28, favorite: true, anim: 'Skill', dir: 'South', emoji: '🔮', color: '#9d5cf5' },
  { id: 4, name: 'Barracks', type: 'building', tags: ['military'], frames: 4, favorite: false, anim: 'Idle', dir: 'South', emoji: '🏰', color: '#f59e0b' },
  { id: 5, name: 'Tower', type: 'building', tags: ['defense'], frames: 2, favorite: false, anim: 'Idle', dir: 'South', emoji: '🗼', color: '#ef4444' },
  { id: 6, name: 'Fireball', type: 'effect', tags: ['fire','spell'], frames: 16, favorite: true, anim: 'Attack', dir: 'South', emoji: '🔥', color: '#f97316' },
  { id: 7, name: 'Lightning', type: 'effect', tags: ['electric'], frames: 12, favorite: false, anim: 'Skill', dir: 'South', emoji: '⚡', color: '#eab308' },
  { id: 8, name: 'Forest Tree', type: 'environment', tags: ['nature'], frames: 1, favorite: false, anim: 'Idle', dir: 'South', emoji: '🌲', color: '#10b981' },
  { id: 9, name: 'Crystal', type: 'environment', tags: ['resource'], frames: 8, favorite: false, anim: 'Idle', dir: 'South', emoji: '💎', color: '#06b6d4' },
  { id: 10, name: 'Sword Icon', type: 'icon', tags: ['weapon','ui'], frames: 1, favorite: false, anim: '', dir: '', emoji: '⚔️', color: '#6b7280' },
  { id: 11, name: 'Shield Icon', type: 'icon', tags: ['armor','ui'], frames: 1, favorite: false, anim: '', dir: '', emoji: '🛡️', color: '#6b7280' },
  { id: 12, name: 'Rogue', type: 'character', tags: ['stealth'], frames: 24, favorite: false, anim: 'Run', dir: 'NorthEast', emoji: '🗡️', color: '#64748b' },
];

STATE.loadedAssets = [...DEMO_ASSETS];
STATE.totalAssets = DEMO_ASSETS.length;

// ─── UTILITY ──────────────────────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * t;

function toast(msg, type = 'info', icon = '') {
  const icons = { success: '✅', error: '❌', info: '💡', warning: '⚠️' };
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span class="toast-icon">${icon || icons[type]}</span><span>${msg}</span>`;
  $('#toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function formatBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1048576).toFixed(1) + ' MB';
}

function pushVersion(label) {
  STATE.versionHistory.unshift({ label, time: new Date().toLocaleTimeString(), id: Date.now() });
  if (STATE.versionHistory.length > 30) STATE.versionHistory.pop();
}

function pushUndo() {
  STATE.undoStack.push(JSON.stringify(STATE.loadedAssets));
  if (STATE.undoStack.length > 50) STATE.undoStack.shift();
  STATE.redoStack = [];
}

// ─── INIT ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  registerSW();
  buildUI();
  renderModule(STATE.activeModule);
  startAnimationLoop();
  pushVersion('Project Opened');
  setTimeout(() => toast('YOSAVA ASSET STUDIO loaded — Offline Ready ✓', 'success'), 500);
});

function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').then(() => {
      console.log('[SW] Registered');
    }).catch(e => console.warn('[SW] Failed:', e));
  }
}

// ─── UI BUILD ─────────────────────────────────────────────────────
function buildUI() {
  const app = $('#app');
  app.innerHTML = `
    ${buildTopbar()}
    <div id="main-layout">
      ${buildSidebar()}
      <div id="workspace">
        <div id="module-tabs">${buildModuleTabs()}</div>
        <div id="content-area">
          <div id="module-view"></div>
          <div id="right-panel">${buildRightPanel()}</div>
        </div>
      </div>
    </div>
    <div id="toast-container"></div>
    <div id="modal-root"></div>
  `;
  attachTopbarEvents();
  attachSidebarEvents();
  attachModuleTabEvents();
  attachRightPanelEvents();
}

function buildTopbar() {
  return `
  <div id="topbar">
    <div class="logo">
      <div class="logo-icon">Y</div>
      <span>YOSAVA</span>
    </div>
    <div class="topbar-divider"></div>
    <button class="topbar-btn" id="btn-import" title="Import Project Folder">
      <span class="icon">📂</span> Import
    </button>
    <button class="topbar-btn" id="btn-new-project" title="New Project">
      <span class="icon">✨</span> New
    </button>
    <div class="topbar-divider"></div>
    <button class="topbar-btn" id="btn-undo" title="Undo (Ctrl+Z)"><span class="icon">↩️</span></button>
    <button class="topbar-btn" id="btn-redo" title="Redo (Ctrl+Y)"><span class="icon">↪️</span></button>
    <div class="topbar-divider"></div>
    <button class="topbar-btn" id="btn-save" title="Save Project"><span class="icon">💾</span> Save</button>
    <div class="topbar-spacer"></div>
    <div class="status-bar">
      <div class="status-dot"></div>
      <span id="status-text">Offline Ready</span>
      <div class="topbar-divider"></div>
      <span id="asset-count">${STATE.totalAssets} assets</span>
      <div class="topbar-divider"></div>
      <button class="topbar-btn" id="btn-export-quick" title="Quick Export">
        <span class="icon">📦</span> Export
      </button>
      <button class="topbar-btn" id="btn-right-panel-toggle" title="Toggle Properties">
        <span class="icon">⚙️</span>
      </button>
    </div>
  </div>`;
}

function buildSidebar() {
  const navItems = MODULES.map(m => `
    <div class="nav-item ${m.id === STATE.activeModule ? 'active' : ''}" data-module="${m.id}">
      <span class="nav-icon">${m.icon}</span>
      <span class="nav-label">${m.label}</span>
    </div>
  `).join('');

  return `
  <div id="sidebar">
    <div class="sidebar-header">
      <input class="sidebar-search" id="sidebar-search" placeholder="🔍 Search assets..." type="text">
    </div>
    <div class="sidebar-nav" id="sidebar-nav">
      <div class="nav-section">
        <div class="nav-section-title">Modules</div>
        ${navItems}
      </div>
      <div class="nav-section">
        <div class="nav-section-title">Project Explorer</div>
        ${buildProjectTree()}
      </div>
    </div>
    <div class="sidebar-footer">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs text-muted">YOSAVA v1.0.0</span>
        <span class="tag tag-green">Offline</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${Math.round(STATE.totalAssets/20*100)}%"></div>
      </div>
      <div class="text-xs text-muted">${STATE.totalAssets} / 20 demo assets</div>
    </div>
  </div>`;
}

function buildProjectTree() {
  const cats = [
    { key:'characters', icon:'🧙', label:'Characters', count: STATE.loadedAssets.filter(a=>a.type==='character').length },
    { key:'buildings',  icon:'🏰', label:'Buildings',  count: STATE.loadedAssets.filter(a=>a.type==='building').length },
    { key:'effects',    icon:'✨', label:'Effects',    count: STATE.loadedAssets.filter(a=>a.type==='effect').length },
    { key:'environment',icon:'🌲', label:'Environment',count: STATE.loadedAssets.filter(a=>a.type==='environment').length },
    { key:'icons',      icon:'🎨', label:'Icons',      count: STATE.loadedAssets.filter(a=>a.type==='icon').length },
  ];
  return cats.map(c => `
    <div class="nav-item" data-filter="${c.key}">
      <span class="nav-icon">${c.icon}</span>
      <span class="nav-label">${c.label}</span>
      <span class="nav-badge">${c.count}</span>
    </div>
  `).join('');
}

function buildModuleTabs() {
  return STATE.openModules.map(id => {
    const m = MODULES.find(x => x.id === id);
    if (!m) return '';
    return `
      <button class="module-tab ${id === STATE.activeModule ? 'active' : ''}" data-module="${id}">
        <span class="tab-icon">${m.icon}</span>${m.short}
      </button>`;
  }).join('');
}

function buildRightPanel() {
  return `
    <div class="right-panel-tabs">
      <button class="right-panel-tab active" data-rtab="properties">Props</button>
      <button class="right-panel-tab" data-rtab="tools">Tools</button>
      <button class="right-panel-tab" data-rtab="history">History</button>
    </div>
    <div class="right-panel-body" id="right-panel-body">
      ${buildPropertiesPanel()}
    </div>
  `;
}

function buildPropertiesPanel() {
  const a = STATE.selectedAsset || STATE.loadedAssets[0];
  if (!a) return '<div class="empty-state"><div class="empty-state-icon">📂</div><div class="empty-state-title">No Asset Selected</div></div>';
  return `
    <div class="prop-section">
      <div class="prop-section-title">Asset Info</div>
      <div class="prop-row">
        <span class="prop-label">Name</span>
        <div class="prop-value"><input class="input" value="${a.name}" id="prop-name"></div>
      </div>
      <div class="prop-row">
        <span class="prop-label">Type</span>
        <div class="prop-value"><span class="tag">${a.type}</span></div>
      </div>
      <div class="prop-row">
        <span class="prop-label">Frames</span>
        <div class="prop-value"><input class="input" value="${a.frames}" type="number" min="1"></div>
      </div>
      <div class="prop-row">
        <span class="prop-label">Animation</span>
        <div class="prop-value">
          <select class="select">
            ${ANIM_TYPES.map(x=>`<option ${x===a.anim?'selected':''}>${x}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="prop-row">
        <span class="prop-label">Direction</span>
        <div class="prop-value">
          <select class="select">
            ${DIRECTIONS.map(x=>`<option ${x===a.dir?'selected':''}>${x}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>
    <div class="prop-section">
      <div class="prop-section-title">Transform</div>
      <div class="prop-row">
        <span class="prop-label">Width</span>
        <div class="prop-value"><input class="input" value="64" type="number"><span style="font-size:10px;color:var(--text-muted);margin-left:4px">px</span></div>
      </div>
      <div class="prop-row">
        <span class="prop-label">Height</span>
        <div class="prop-value"><input class="input" value="64" type="number"><span style="font-size:10px;color:var(--text-muted);margin-left:4px">px</span></div>
      </div>
    </div>
    <div class="prop-section">
      <div class="prop-section-title">Tags</div>
      <div class="palette-grid">
        ${(a.tags||[]).map(t=>`<span class="tag">${t}</span>`).join('')}
        <button class="btn btn-ghost btn-sm" onclick="showAddTagModal()">+ Add</button>
      </div>
    </div>
    <div class="prop-section">
      <div class="prop-section-title">Pivot</div>
      <div class="flex gap-2 items-center">
        <div class="direction-grid" style="width:80px;grid-template-columns:repeat(3,1fr)">
          <button class="dir-btn ${STATE.pivotMode==='top-left'?'active':''}" onclick="setPivot('top-left')">↖</button>
          <button class="dir-btn ${STATE.pivotMode==='top'?'active':''}" onclick="setPivot('top')">↑</button>
          <button class="dir-btn ${STATE.pivotMode==='top-right'?'active':''}" onclick="setPivot('top-right')">↗</button>
          <button class="dir-btn ${STATE.pivotMode==='left'?'active':''}" onclick="setPivot('left')">←</button>
          <button class="dir-btn center ${STATE.pivotMode==='center'?'active':''}" onclick="setPivot('center')">+</button>
          <button class="dir-btn ${STATE.pivotMode==='right'?'active':''}" onclick="setPivot('right')">→</button>
          <button class="dir-btn ${STATE.pivotMode==='bottom-left'?'active':''}" onclick="setPivot('bottom-left')">↙</button>
          <button class="dir-btn ${STATE.pivotMode==='bottom-center'?'active':''}" onclick="setPivot('bottom-center')">↓</button>
          <button class="dir-btn ${STATE.pivotMode==='bottom-right'?'active':''}" onclick="setPivot('bottom-right')">↘</button>
        </div>
        <div style="font-size:10px;color:var(--text-muted)">${STATE.pivotMode}</div>
      </div>
    </div>
    <div class="prop-section">
      <div class="prop-section-title">Collision</div>
      <div class="flex gap-2">
        <button class="btn btn-ghost btn-sm">⬜ Rect</button>
        <button class="btn btn-ghost btn-sm">⭕ Circle</button>
        <button class="btn btn-ghost btn-sm">⬡ Poly</button>
      </div>
    </div>
  `;
}

function buildToolsPanel() {
  return `
    <div class="prop-section">
      <div class="prop-section-title">Edit Tools</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        ${[
          ['✂️','Crop'],['⤡','Resize'],['🔄','Rotate'],['↔️','Flip H'],
          ['↕️','Flip V'],['🎯','Auto Crop'],['✂','Auto Trim'],['⊕','Auto Center'],
          ['⊞','Auto Align'],['⊡','Auto Resize'],['⚓','Auto Anchor'],['□','Auto Padding'],
        ].map(([i,l])=>`<button class="btn btn-ghost btn-sm" onclick="applyTool('${l}')">${i} ${l}</button>`).join('')}
      </div>
    </div>
    <div class="prop-section">
      <div class="prop-section-title">Batch Operations</div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button class="btn btn-secondary btn-sm w-full" onclick="batchOp('rename')">📝 Batch Rename</button>
        <button class="btn btn-secondary btn-sm w-full" onclick="batchOp('resize')">⤡ Batch Resize</button>
        <button class="btn btn-secondary btn-sm w-full" onclick="batchOp('convert')">🔄 Batch Convert PNG</button>
      </div>
    </div>
    <div class="prop-section">
      <div class="prop-section-title">Color Tools</div>
      <div class="form-group">
        <label class="label">Hue</label>
        <div class="flex gap-2 items-center">
          <input type="range" class="range-input" min="-180" max="180" value="0" id="hue-slider" oninput="this.nextElementSibling.textContent=this.value">
          <span class="range-value">0</span>
        </div>
      </div>
      <div class="form-group">
        <label class="label">Saturation</label>
        <div class="flex gap-2 items-center">
          <input type="range" class="range-input" min="-100" max="100" value="0" oninput="this.nextElementSibling.textContent=this.value">
          <span class="range-value">0</span>
        </div>
      </div>
      <div class="form-group">
        <label class="label">Brightness</label>
        <div class="flex gap-2 items-center">
          <input type="range" class="range-input" min="-100" max="100" value="0" oninput="this.nextElementSibling.textContent=this.value">
          <span class="range-value">0</span>
        </div>
      </div>
      <div class="flex gap-2">
        <button class="btn btn-secondary btn-sm flex-1" onclick="toast('Replace Color applied','success')">🎨 Replace Color</button>
        <button class="btn btn-secondary btn-sm flex-1" onclick="toast('Batch Recolor applied','success')">🔁 Batch Recolor</button>
      </div>
    </div>
    <div class="prop-section">
      <div class="prop-section-title">Palette</div>
      <div class="palette-grid">
        ${STATE.palette.map(c=>`<div class="color-swatch" style="background:${c}" title="${c}" onclick="selectColor('${c}')"></div>`).join('')}
        <button class="btn btn-ghost btn-icon-sm" onclick="addPaletteColor()" title="Add Color">+</button>
      </div>
    </div>
    <div class="prop-section">
      <div class="prop-section-title"><span class="ai-badge">AI</span> AI Tools</div>
      ${[
        ['🧹','AI Remove Background'],
        ['✂️','AI Auto Crop'],
        ['⊕','AI Auto Center'],
        ['💡','AI Auto Shadow'],
        ['📷','AI Camera Match'],
        ['🧭','AI Detect Direction'],
        ['🎬','AI Detect Animation'],
        ['↺','AI Generate Missing Direction'],
        ['🖼️','AI Generate Missing Frame'],
      ].map(([i,l])=>`
        <div class="ai-tool-card mb-1" onclick="runAITool('${l}')">
          <span>${i}</span>
          <span style="font-size:11px;flex:1">${l}</span>
          <span class="ai-badge">AI</span>
        </div>
      `).join('')}
    </div>
  `;
}

function buildHistoryPanel() {
  if (!STATE.versionHistory.length) return '<div class="empty-state"><div class="empty-state-icon">📜</div><div class="empty-state-title">No History</div></div>';
  return `
    <div class="flex gap-2 mb-2">
      <button class="btn btn-secondary btn-sm flex-1" onclick="undoAction()">↩ Undo</button>
      <button class="btn btn-secondary btn-sm flex-1" onclick="redoAction()">↪ Redo</button>
    </div>
    ${STATE.versionHistory.map((v,i)=>`
      <div class="version-item ${i===0?'border-accent':''}">
        <div class="version-dot" style="${i===0?'':'background:var(--text-muted)'}"></div>
        <div style="flex:1">
          <div style="font-size:11px;font-weight:600">${v.label}</div>
          <div style="font-size:10px;color:var(--text-muted)">${v.time}</div>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="rollbackTo(${v.id})">↺</button>
      </div>
    `).join('')}
  `;
}

// ─── MODULE RENDERERS ─────────────────────────────────────────────
function renderModule(id) {
  STATE.activeModule = id;
  if (!STATE.openModules.includes(id)) {
    STATE.openModules.push(id);
    refreshModuleTabs();
  }
  $$('.module-tab').forEach(t => t.classList.toggle('active', t.dataset.module === id));
  $$('.nav-item[data-module]').forEach(t => t.classList.toggle('active', t.dataset.module === id));
  const view = $('#module-view');
  const renderers = {
    'asset-manager':      renderAssetManager,
    'character-builder':  renderCharacterBuilder,
    'building-builder':   renderBuildingBuilder,
    'effect-builder':     renderEffectBuilder,
    'environment-builder':renderEnvironmentBuilder,
    'icon-builder':       renderIconBuilder,
    'animation-editor':   renderAnimationEditor,
    'sprite-sheet':       renderSpriteSheet,
    'camera-preview':     renderCameraPreview,
    'building-preview':   renderBuildingPreview,
    'world-preview':      renderWorldPreview,
    'export-center':      renderExportCenter,
  };
  if (renderers[id]) {
    view.innerHTML = renderers[id]();
    afterRender(id);
  }
}

// ── ASSET MANAGER ─────────────────────────────────────────────────
function renderAssetManager() {
  const filtered = getFilteredAssets();
  return `
    <div style="display:flex;flex-direction:column;height:100%;overflow:hidden">
      <div class="toolbar">
        <button class="btn btn-primary btn-sm" onclick="showImportModal()">📂 Import</button>
        <div class="toolbar-sep"></div>
        <select class="select" style="width:100px;height:26px;font-size:11px" onchange="STATE.filters.type=this.value;renderModule('asset-manager')">
          <option value="all" ${STATE.filters.type==='all'?'selected':''}>All Types</option>
          <option value="character" ${STATE.filters.type==='character'?'selected':''}>Characters</option>
          <option value="building" ${STATE.filters.type==='building'?'selected':''}>Buildings</option>
          <option value="effect" ${STATE.filters.type==='effect'?'selected':''}>Effects</option>
          <option value="environment" ${STATE.filters.type==='environment'?'selected':''}>Environment</option>
          <option value="icon" ${STATE.filters.type==='icon'?'selected':''}>Icons</option>
        </select>
        <select class="select" style="width:90px;height:26px;font-size:11px" onchange="STATE.filters.sort=this.value;renderModule('asset-manager')">
          <option value="name">Sort: Name</option>
          <option value="type">Sort: Type</option>
          <option value="frames">Sort: Frames</option>
        </select>
        <div class="toolbar-sep"></div>
        <button class="btn btn-ghost btn-sm" onclick="setViewMode('grid')" title="Grid View">⊞</button>
        <button class="btn btn-ghost btn-sm" onclick="setViewMode('list')" title="List View">☰</button>
        <div class="toolbar-spacer" style="flex:1"></div>
        <button class="btn btn-secondary btn-sm" onclick="selectAll()">Select All</button>
        <button class="btn btn-danger btn-sm" onclick="deleteSelected()">🗑 Delete</button>
      </div>
      <div style="padding:8px 12px;border-bottom:1px solid var(--border);display:flex;gap:8px;align-items:center;flex-shrink:0">
        <input class="input" style="max-width:240px" placeholder="🔍 Search assets..." id="asset-search" value="${STATE.filters.search}" oninput="STATE.filters.search=this.value;renderModule('asset-manager')">
        <span class="text-xs text-muted">${filtered.length} of ${STATE.loadedAssets.length} assets</span>
        <div style="flex:1"></div>
        <span class="tag">${STATE.selectedAssets.length} selected</span>
      </div>
      <div style="flex:1;overflow-y:auto" id="asset-grid-wrap" class="${STATE.viewMode==='list'?'view-list':''}">
        ${filtered.length ? `
          <div class="asset-grid">
            ${filtered.map(a => renderAssetThumb(a)).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-state-icon">📂</div>
            <div class="empty-state-title">No Assets Found</div>
            <div class="empty-state-sub">Import an asset folder or adjust your filters.</div>
            <button class="btn btn-primary" onclick="showImportModal()">📂 Import Assets</button>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderAssetThumb(a) {
  const sel = STATE.selectedAssets.includes(a.id);
  return `
    <div class="asset-thumb ${sel?'selected':''} ${a.favorite?'favorite':''}"
      data-id="${a.id}"
      onclick="selectAsset(${a.id},event)"
      ondblclick="openAssetEditor(${a.id})">
      <div class="asset-thumb-tag">${a.type[0].toUpperCase()}</div>
      <div class="asset-thumb-img">${a.emoji}</div>
      <div class="asset-thumb-name" title="${a.name}">${a.name}</div>
    </div>
  `;
}

function getFilteredAssets() {
  let list = [...STATE.loadedAssets];
  if (STATE.filters.type !== 'all') list = list.filter(a => a.type === STATE.filters.type.replace(/s$/,''));
  if (STATE.filters.search) {
    const q = STATE.filters.search.toLowerCase();
    list = list.filter(a => a.name.toLowerCase().includes(q) || a.tags.some(t => t.includes(q)));
  }
  list.sort((a,b) => {
    if (STATE.filters.sort === 'frames') return b.frames - a.frames;
    if (STATE.filters.sort === 'type') return a.type.localeCompare(b.type);
    return a.name.localeCompare(b.name);
  });
  return list;
}

// ── CHARACTER BUILDER ─────────────────────────────────────────────
function renderCharacterBuilder() {
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="width:200px;border-right:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0">
        <div style="padding:10px;border-bottom:1px solid var(--border)">
          <div class="text-xs font-bold text-muted mb-2" style="letter-spacing:.1em;text-transform:uppercase">Characters</div>
          ${STATE.loadedAssets.filter(a=>a.type==='character').map(a=>`
            <div class="nav-item" onclick="selectAsset(${a.id},event)">
              <span>${a.emoji}</span>
              <span class="nav-label text-sm">${a.name}</span>
            </div>
          `).join('')}
          <button class="btn btn-primary btn-sm w-full mt-2" onclick="showImportModal()">+ Add Character</button>
        </div>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
        <div class="toolbar">
          ${ANIM_TYPES.map(a=>`<button class="btn btn-ghost btn-sm ${STATE.currentAnimation.name===a?'btn-primary':''}" onclick="setAnimation('${a}')">${a}</button>`).join('')}
          <div class="toolbar-sep"></div>
          ${buildDirectionGrid()}
        </div>
        <div class="canvas-wrap flex-1" id="char-canvas-wrap">
          <canvas id="char-canvas" style="image-rendering:pixelated;border-radius:8px;"></canvas>
          <div class="canvas-top-controls">
            <button class="btn btn-ghost btn-sm" onclick="toggleBg('checker')">⬛ Checker</button>
            <button class="btn btn-ghost btn-sm" onclick="toggleBg('transparent')">□ Transparent</button>
            <select class="select" style="height:26px;font-size:11px;width:110px" onchange="STATE.camera.projection=this.value">
              <option>isometric</option>
              <option>orthographic</option>
            </select>
          </div>
          <div class="canvas-controls">
            <button class="btn btn-ghost btn-sm" id="play-btn" onclick="togglePlay()">▶ Play</button>
            <button class="btn btn-ghost btn-sm" onclick="prevFrame()">◀</button>
            <span class="text-xs text-muted" id="frame-counter">Frame 1 / 8</span>
            <button class="btn btn-ghost btn-sm" onclick="nextFrame()">▶</button>
            <div class="toolbar-sep"></div>
            <label class="text-xs text-muted">FPS</label>
            <input type="range" class="range-input" style="width:60px" min="1" max="30" value="${STATE.currentAnimation.fps}" id="fps-slider" oninput="STATE.currentAnimation.fps=+this.value;$('#fps-val').textContent=this.value">
            <span class="range-value" id="fps-val">${STATE.currentAnimation.fps}</span>
          </div>
        </div>
        <div class="timeline" id="timeline">
          <div class="timeline-header">
            <span class="text-xs font-bold" style="color:var(--text-secondary)">TIMELINE — ${STATE.currentAnimation.name} / ${STATE.currentAnimation.direction}</span>
            <div style="flex:1"></div>
            <label class="checkbox-label">
              <input type="checkbox" ${STATE.currentAnimation.loop?'checked':''} onchange="STATE.currentAnimation.loop=this.checked">
              <div class="checkbox-custom"></div>
              <span>Loop</span>
            </label>
          </div>
          <div class="timeline-track" id="timeline-track">
            ${buildTimelineFrames(8)}
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildDirectionGrid() {
  const dirs = [
    { d:'NorthWest',arrow:'↖',pos:'0,0' },{ d:'North',arrow:'↑',pos:'1,0' },{ d:'NorthEast',arrow:'↗',pos:'2,0' },
    { d:'West',arrow:'←',pos:'0,1' },{},{d:'East',arrow:'→',pos:'2,1'},
    { d:'SouthWest',arrow:'↙',pos:'0,2' },{ d:'South',arrow:'↓',pos:'1,2' },{ d:'SouthEast',arrow:'↘',pos:'2,2' },
  ];
  return `<div class="direction-grid" style="width:84px;flex-shrink:0">
    ${dirs.map(d => d.d ? `<button class="dir-btn ${d.d===STATE.currentAnimation.direction?'active':''}" onclick="setDirection('${d.d}')" title="${d.d}">${d.arrow}</button>` : '<div class="dir-btn center" style="cursor:default;opacity:.3">◉</div>').join('')}
  </div>`;
}

function buildTimelineFrames(count) {
  return Array.from({length:count}, (_,i) => `
    <div class="frame-thumb ${i===STATE.currentAnimation.currentFrame?'active':''}" onclick="gotoFrame(${i})">
      <span style="font-size:20px">🧙</span>
      <span class="frame-num">${i+1}</span>
    </div>
  `).join('');
}

// ── BUILDING BUILDER ──────────────────────────────────────────────
function renderBuildingBuilder() {
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="width:200px;border-right:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0;overflow-y:auto;padding:10px">
        <div class="text-xs font-bold text-muted mb-2" style="letter-spacing:.1em;text-transform:uppercase">Buildings</div>
        ${STATE.loadedAssets.filter(a=>a.type==='building').map(a=>`
          <div class="nav-item" onclick="selectAsset(${a.id},event)">
            <span>${a.emoji}</span>
            <span class="nav-label text-sm">${a.name}</span>
          </div>
        `).join('')}
        <button class="btn btn-primary btn-sm w-full mt-2" onclick="showImportModal()">+ Add Building</button>
        <div class="separator"></div>
        <div class="form-group">
          <label class="label">Grid Size</label>
          <select class="select" onchange="STATE.buildingGrid.size=+this.value;afterRender('building-builder')">
            ${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${STATE.buildingGrid.size===n?'selected':''}>${n}x${n}</option>`).join('')}
            <option>Custom</option>
          </select>
        </div>
        <div class="toggle-wrap mt-2">
          <label class="toggle"><input type="checkbox" ${STATE.buildingGrid.snap?'checked':''} onchange="STATE.buildingGrid.snap=this.checked"><div class="toggle-slider"></div></label>
          <span class="text-xs">Snap to Grid</span>
        </div>
        <div class="toggle-wrap mt-2">
          <label class="toggle"><input type="checkbox" ${STATE.buildingGrid.shadow?'checked':''} onchange="STATE.buildingGrid.shadow=this.checked"><div class="toggle-slider"></div></label>
          <span class="text-xs">Building Shadow</span>
        </div>
        <div class="toggle-wrap mt-2">
          <label class="toggle"><input type="checkbox" ${STATE.buildingGrid.safeArea?'checked':''} onchange="STATE.buildingGrid.safeArea=this.checked"><div class="toggle-slider"></div></label>
          <span class="text-xs">Safe Area</span>
        </div>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
        <div class="toolbar">
          <button class="btn btn-ghost btn-sm">✂️ Crop</button>
          <button class="btn btn-ghost btn-sm">⤡ Resize</button>
          <button class="btn btn-ghost btn-sm">🔄 Rotate</button>
          <button class="btn btn-ghost btn-sm">↔️ Flip H</button>
          <button class="btn btn-ghost btn-sm">↕️ Flip V</button>
          <div class="toolbar-sep"></div>
          <button class="btn btn-ghost btn-sm" onclick="toast('Auto anchor applied','success')">⚓ Auto Anchor</button>
          <button class="btn btn-ghost btn-sm" onclick="toast('Auto padding applied','success')">□ Auto Pad</button>
        </div>
        <div class="canvas-wrap flex-1" id="building-canvas-wrap">
          <canvas id="building-canvas"></canvas>
          <div class="canvas-top-left">
            <div class="panel" style="padding:8px">
              <div class="text-xs font-bold mb-2 text-muted">OCCUPIED TILES</div>
              <div id="building-grid-ui"></div>
            </div>
          </div>
          <div class="canvas-top-controls">
            <button class="btn btn-ghost btn-sm" onclick="toggleBuildingGrid()"># Grid</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── EFFECT BUILDER ────────────────────────────────────────────────
function renderEffectBuilder() {
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="width:200px;border-right:1px solid var(--border);padding:10px;overflow-y:auto;flex-shrink:0">
        <div class="text-xs font-bold text-muted mb-2" style="letter-spacing:.1em;text-transform:uppercase">Effects</div>
        ${STATE.loadedAssets.filter(a=>a.type==='effect').map(a=>`
          <div class="nav-item" onclick="selectAsset(${a.id},event)">
            <span>${a.emoji}</span>
            <span class="nav-label text-sm">${a.name}</span>
          </div>
        `).join('')}
        <button class="btn btn-primary btn-sm w-full mt-2" onclick="showImportModal()">+ Add Effect</button>
        <div class="separator"></div>
        <div class="prop-section">
          <div class="prop-section-title">Light Simulator</div>
          ${[['Top Left','↖'],['Top Right','↗'],['Bottom Left','↙'],['Bottom Right','↘']].map(([l,i])=>`
            <div class="nav-item" style="padding:6px 8px" onclick="setLightDir('${l}')">
              <span>${i}</span><span class="text-xs">${l}</span>
            </div>
          `).join('')}
          <div class="form-group mt-2">
            <label class="label">Shadow Intensity</label>
            <div class="flex gap-2 items-center">
              <input type="range" class="range-input" min="0" max="100" value="60" oninput="this.nextElementSibling.textContent=this.value+'%'">
              <span class="range-value">60%</span>
            </div>
          </div>
          <div class="form-group">
            <label class="label">Shadow Offset</label>
            <div class="flex gap-2 items-center">
              <input type="range" class="range-input" min="0" max="20" value="4" oninput="this.nextElementSibling.textContent=this.value+'px'">
              <span class="range-value">4px</span>
            </div>
          </div>
        </div>
      </div>
      <div style="flex:1;display:flex;flex-direction:column">
        <div class="toolbar">
          ${ANIM_TYPES.map(a=>`<button class="btn btn-ghost btn-sm ${STATE.currentAnimation.name===a?'btn-primary':''}" onclick="setAnimation('${a}')">${a}</button>`).join('')}
        </div>
        <div class="canvas-wrap flex-1" id="effect-canvas-wrap">
          <canvas id="effect-canvas"></canvas>
          <div class="canvas-controls">
            <button class="btn btn-ghost btn-sm" onclick="togglePlay()">▶ Play</button>
            <button class="btn btn-ghost btn-sm" onclick="prevFrame()">◀</button>
            <span class="text-xs text-muted" id="effect-frame-counter">Frame 1 / 16</span>
            <button class="btn btn-ghost btn-sm" onclick="nextFrame()">▶</button>
          </div>
        </div>
        <div class="timeline">
          <div class="timeline-header">
            <span class="text-xs font-bold" style="color:var(--text-secondary)">EFFECT TIMELINE</span>
            <div style="flex:1"></div>
            <button class="btn btn-ghost btn-sm" onclick="toast('Frame duration set','info')">⏱ Duration</button>
          </div>
          <div class="timeline-track">
            ${buildTimelineFrames(16).replace(/🧙/g,'🔥')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── ENVIRONMENT BUILDER ───────────────────────────────────────────
function renderEnvironmentBuilder() {
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="width:200px;border-right:1px solid var(--border);padding:10px;overflow-y:auto;flex-shrink:0">
        <div class="text-xs font-bold text-muted mb-2" style="letter-spacing:.1em;text-transform:uppercase">Environment</div>
        ${STATE.loadedAssets.filter(a=>a.type==='environment').map(a=>`
          <div class="nav-item" onclick="selectAsset(${a.id},event)">
            <span>${a.emoji}</span>
            <span class="nav-label text-sm">${a.name}</span>
          </div>
        `).join('')}
        <button class="btn btn-primary btn-sm w-full mt-2" onclick="showImportModal()">+ Add Environment</button>
      </div>
      <div style="flex:1;display:flex;flex-direction:column">
        <div class="toolbar">
          <button class="btn btn-ghost btn-sm">✂️ Crop</button>
          <button class="btn btn-ghost btn-sm">⤡ Resize</button>
          <button class="btn btn-ghost btn-sm">🔄 Rotate</button>
          <button class="btn btn-ghost btn-sm">↔️ Flip H</button>
          <div class="toolbar-sep"></div>
          <button class="btn btn-ghost btn-sm" onclick="toast('Auto trim applied','success')">✂ Auto Trim</button>
          <button class="btn btn-ghost btn-sm" onclick="toast('Auto center applied','success')">⊕ Auto Center</button>
        </div>
        <div class="canvas-wrap flex-1" id="env-canvas-wrap">
          <canvas id="env-canvas"></canvas>
          <div class="canvas-top-controls">
            <button class="btn btn-ghost btn-sm" onclick="toggleBg('checker')">⬛ Checker</button>
            <button class="btn btn-ghost btn-sm" onclick="toggleBg('transparent')">□ Transparent</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── ICON BUILDER ──────────────────────────────────────────────────
function renderIconBuilder() {
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="width:200px;border-right:1px solid var(--border);padding:10px;overflow-y:auto;flex-shrink:0">
        <div class="text-xs font-bold text-muted mb-2" style="letter-spacing:.1em;text-transform:uppercase">Icons</div>
        ${STATE.loadedAssets.filter(a=>a.type==='icon').map(a=>`
          <div class="nav-item" onclick="selectAsset(${a.id},event)">
            <span>${a.emoji}</span>
            <span class="nav-label text-sm">${a.name}</span>
          </div>
        `).join('')}
        <button class="btn btn-primary btn-sm w-full mt-2" onclick="showImportModal()">+ Add Icon</button>
        <div class="separator"></div>
        <div class="form-group">
          <label class="label">Output Size</label>
          <select class="select">
            <option>16x16</option>
            <option>32x32</option>
            <option selected>64x64</option>
            <option>128x128</option>
            <option>256x256</option>
          </select>
        </div>
      </div>
      <div style="flex:1;display:flex;flex-direction:column">
        <div class="toolbar">
          <button class="btn btn-ghost btn-sm">✂️ Crop</button>
          <button class="btn btn-ghost btn-sm">⤡ Resize</button>
          <button class="btn btn-ghost btn-sm">🔄 Rotate</button>
          <button class="btn btn-ghost btn-sm">↔️ Flip H</button>
          <div class="toolbar-sep"></div>
          <button class="btn btn-success btn-sm" onclick="toast('Icon exported','success')">📦 Export Icons</button>
        </div>
        <div class="canvas-wrap flex-1" id="icon-canvas-wrap">
          <canvas id="icon-canvas"></canvas>
          <div class="canvas-top-controls">
            <button class="btn btn-ghost btn-sm" onclick="toggleBg('checker')">⬛ Checker</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── ANIMATION EDITOR ──────────────────────────────────────────────
function renderAnimationEditor() {
  return `
    <div style="display:flex;flex-direction:column;height:100%;overflow:hidden">
      <div class="toolbar">
        <select class="select" style="width:120px;height:26px;font-size:11px" onchange="STATE.currentAnimation.name=this.value">
          ${ANIM_TYPES.map(a=>`<option ${a===STATE.currentAnimation.name?'selected':''}>${a}</option>`).join('')}
        </select>
        <div class="toolbar-sep"></div>
        <select class="select" style="width:110px;height:26px;font-size:11px" onchange="STATE.currentAnimation.direction=this.value">
          ${DIRECTIONS.map(d=>`<option ${d===STATE.currentAnimation.direction?'selected':''}>${d}</option>`).join('')}
        </select>
        <div class="toolbar-sep"></div>
        <button class="btn btn-ghost btn-sm" onclick="prevFrame()">⏮ Prev</button>
        <button class="btn btn-primary btn-sm" id="anim-play-btn" onclick="togglePlay()">▶ Play</button>
        <button class="btn btn-ghost btn-sm" onclick="nextFrame()">Next ⏭</button>
        <div class="toolbar-sep"></div>
        <label class="text-xs text-muted">FPS</label>
        <input type="range" class="range-input" style="width:80px" min="1" max="30" value="${STATE.currentAnimation.fps}" id="anim-fps-slider" oninput="STATE.currentAnimation.fps=+this.value;$('#anim-fps-val').textContent=this.value">
        <span class="text-xs" id="anim-fps-val" style="color:var(--accent-light)">${STATE.currentAnimation.fps}</span>
        <div class="toolbar-sep"></div>
        <label class="checkbox-label">
          <input type="checkbox" ${STATE.currentAnimation.loop?'checked':''} onchange="STATE.currentAnimation.loop=this.checked">
          <div class="checkbox-custom"></div>
          <span class="text-xs">Loop</span>
        </label>
        <div style="flex:1"></div>
        <button class="btn btn-success btn-sm" onclick="toast('Animation exported','success')">📦 Export Anim</button>
      </div>
      <div style="display:flex;flex:1;overflow:hidden">
        <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
          <div class="canvas-wrap" style="flex:1;min-height:0" id="anim-canvas-wrap">
            <canvas id="anim-canvas"></canvas>
            <div class="canvas-top-controls">
              <span class="tag" id="anim-tag-display">${STATE.currentAnimation.name} / ${STATE.currentAnimation.direction}</span>
            </div>
            <div class="canvas-top-left">
              <div style="display:flex;flex-direction:column;gap:4px">
                ${buildDirectionGrid()}
              </div>
            </div>
          </div>
          <div class="timeline" style="height:140px">
            <div class="timeline-header">
              <span class="text-xs font-bold" style="color:var(--text-secondary)">ANIMATION TIMELINE — Frame <span id="anim-frame-num">${STATE.currentAnimation.currentFrame+1}</span> / 8</span>
              <div style="flex:1"></div>
              <button class="btn btn-ghost btn-sm" onclick="addFrame()">+ Add Frame</button>
              <button class="btn btn-ghost btn-sm" onclick="removeFrame()">- Remove</button>
              <button class="btn btn-ghost btn-sm" onclick="toast('Frame duration set','info')">⏱ Duration</button>
              <button class="btn btn-ghost btn-sm" onclick="toast('Frames reordered','info')">↕ Reorder</button>
            </div>
            <div class="timeline-track" id="anim-timeline-track">
              ${buildTimelineFrames(8)}
            </div>
          </div>
        </div>
        <div style="width:200px;border-left:1px solid var(--border);padding:10px;overflow-y:auto;flex-shrink:0">
          <div class="prop-section">
            <div class="prop-section-title">Frame Properties</div>
            <div class="form-group">
              <label class="label">Frame Duration (ms)</label>
              <input class="input" type="number" value="125" min="1">
            </div>
            <div class="form-group">
              <label class="label">Frame Index</label>
              <input class="input" type="number" value="${STATE.currentAnimation.currentFrame}" min="0">
            </div>
          </div>
          <div class="prop-section">
            <div class="prop-section-title">Animation Info</div>
            <div class="prop-row"><span class="prop-label">Total</span><span class="text-xs">8 frames</span></div>
            <div class="prop-row"><span class="prop-label">Duration</span><span class="text-xs">1000ms</span></div>
            <div class="prop-row"><span class="prop-label">FPS</span><span class="text-xs">${STATE.currentAnimation.fps}</span></div>
          </div>
          <div class="prop-section">
            <div class="prop-section-title">All Directions</div>
            ${DIRECTIONS.map(d=>`
              <div class="flex items-center gap-2 mb-1" style="font-size:11px">
                <span>${DIR_ARROWS[d]}</span>
                <span style="flex:1;color:var(--text-secondary)">${d}</span>
                <span class="tag tag-green" style="font-size:9px">8fr</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── SPRITE SHEET BUILDER ──────────────────────────────────────────
function renderSpriteSheet() {
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="width:240px;border-right:1px solid var(--border);padding:12px;overflow-y:auto;flex-shrink:0">
        <div class="prop-section">
          <div class="prop-section-title">Sheet Settings</div>
          <div class="form-group">
            <label class="label">Columns</label>
            <input class="input" type="number" id="ss-cols" value="${STATE.spriteSheet.cols}" min="1" max="64" oninput="STATE.spriteSheet.cols=+this.value;renderSpriteSheetCanvas()">
          </div>
          <div class="form-group">
            <label class="label">Rows</label>
            <input class="input" type="number" id="ss-rows" value="${STATE.spriteSheet.rows}" min="1" max="64" oninput="STATE.spriteSheet.rows=+this.value;renderSpriteSheetCanvas()">
          </div>
          <div class="form-group">
            <label class="label">Frame Width (px)</label>
            <input class="input" type="number" id="ss-fw" value="${STATE.spriteSheet.frameW}" min="8" oninput="STATE.spriteSheet.frameW=+this.value;renderSpriteSheetCanvas()">
          </div>
          <div class="form-group">
            <label class="label">Frame Height (px)</label>
            <input class="input" type="number" id="ss-fh" value="${STATE.spriteSheet.frameH}" min="8" oninput="STATE.spriteSheet.frameH=+this.value;renderSpriteSheetCanvas()">
          </div>
          <div class="form-group">
            <label class="label">Padding (px)</label>
            <input class="input" type="number" id="ss-pad" value="${STATE.spriteSheet.padding}" min="0" oninput="STATE.spriteSheet.padding=+this.value;renderSpriteSheetCanvas()">
          </div>
          <div class="form-group">
            <label class="label">Spacing (px)</label>
            <input class="input" type="number" id="ss-spc" value="${STATE.spriteSheet.spacing}" min="0" oninput="STATE.spriteSheet.spacing=+this.value;renderSpriteSheetCanvas()">
          </div>
        </div>
        <div class="prop-section">
          <div class="prop-section-title">Atlas Packer</div>
          <div class="form-group">
            <label class="label">Mode</label>
            <select class="select">
              <option>Best Fit</option>
              <option>Power of Two</option>
              <option>Minimal Empty Space</option>
            </select>
          </div>
          <div class="form-group">
            <label class="label">Max Size</label>
            <select class="select">
              <option>2048x2048</option>
              <option>4096x4096</option>
              <option>8192x8192</option>
            </select>
          </div>
        </div>
        <div class="prop-section">
          <div class="prop-section-title">Sort Frames</div>
          <button class="btn btn-secondary btn-sm w-full mb-1" onclick="toast('Frames auto-sorted','success')">⚡ Auto Sort</button>
          <button class="btn btn-secondary btn-sm w-full" onclick="toast('Sheet packed','success')">📦 Auto Pack</button>
        </div>
        <div class="separator"></div>
        <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">
          Sheet Size: <b style="color:var(--text-primary)">${STATE.spriteSheet.cols * STATE.spriteSheet.frameW + (STATE.spriteSheet.cols-1) * STATE.spriteSheet.spacing + STATE.spriteSheet.padding*2}x${STATE.spriteSheet.rows * STATE.spriteSheet.frameH + (STATE.spriteSheet.rows-1) * STATE.spriteSheet.spacing + STATE.spriteSheet.padding*2} px</b>
        </div>
        <button class="btn btn-primary w-full" onclick="exportSpriteSheet()">📦 Build & Export</button>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
        <div class="toolbar">
          <span class="text-xs text-muted">Sprite Sheet Preview — ${STATE.spriteSheet.cols}×${STATE.spriteSheet.rows} frames</span>
          <div style="flex:1"></div>
          <button class="btn btn-ghost btn-sm" onclick="toggleBg('checker')">⬛ Checker</button>
          <button class="btn btn-ghost btn-sm" onclick="toggleBg('transparent')">□ Transparent</button>
          <button class="btn btn-secondary btn-sm" onclick="exportSpriteSheet()">💾 Export PNG</button>
          <button class="btn btn-secondary btn-sm" onclick="exportJSON()">📄 Export JSON</button>
        </div>
        <div class="canvas-wrap flex-1 bg-checker" id="sprite-canvas-wrap">
          <canvas id="sprite-canvas" style="image-rendering:pixelated;"></canvas>
        </div>
      </div>
    </div>
  `;
}

// ── CAMERA PREVIEW ────────────────────────────────────────────────
function renderCameraPreview() {
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="width:240px;border-right:1px solid var(--border);padding:12px;overflow-y:auto;flex-shrink:0">
        <div class="prop-section">
          <div class="prop-section-title">Camera Settings</div>
          <div class="form-group">
            <label class="label">Height</label>
            <div class="flex gap-2 items-center">
              <input type="range" class="range-input" min="10" max="89" value="${STATE.camera.height}" id="cam-height" oninput="STATE.camera.height=+this.value;$('#cam-h-val').textContent=this.value+'°';renderCameraCanvas()">
              <span class="range-value" id="cam-h-val">${STATE.camera.height}°</span>
            </div>
          </div>
          <div class="form-group">
            <label class="label">Rotation</label>
            <div class="flex gap-2 items-center">
              <input type="range" class="range-input" min="0" max="360" value="${STATE.camera.rotation}" id="cam-rot" oninput="STATE.camera.rotation=+this.value;$('#cam-r-val').textContent=this.value+'°';renderCameraCanvas()">
              <span class="range-value" id="cam-r-val">${STATE.camera.rotation}°</span>
            </div>
          </div>
          <div class="form-group">
            <label class="label">Character Rotation</label>
            <div class="flex gap-2 items-center">
              <input type="range" class="range-input" min="0" max="360" value="0" id="char-rot" oninput="this.nextElementSibling.textContent=this.value+'°';renderCameraCanvas()">
              <span class="range-value">0°</span>
            </div>
          </div>
          <div class="form-group">
            <label class="label">Zoom</label>
            <div class="flex gap-2 items-center">
              <input type="range" class="range-input" min="0.5" max="4" step="0.1" value="${STATE.camera.zoom}" id="cam-zoom" oninput="STATE.camera.zoom=+this.value;$('#cam-z-val').textContent=this.value+'x';renderCameraCanvas()">
              <span class="range-value" id="cam-z-val">${STATE.camera.zoom}x</span>
            </div>
          </div>
        </div>
        <div class="prop-section">
          <div class="prop-section-title">Projection</div>
          <div class="flex gap-2">
            <button class="btn btn-sm ${STATE.camera.projection==='orthographic'?'btn-primary':'btn-ghost'}" onclick="STATE.camera.projection='orthographic';renderCameraCanvas()">Ortho</button>
            <button class="btn btn-sm ${STATE.camera.projection==='isometric'?'btn-primary':'btn-ghost'}" onclick="STATE.camera.projection='isometric';renderCameraCanvas()">Iso</button>
          </div>
        </div>
        <div class="prop-section">
          <div class="prop-section-title">Lighting</div>
          ${[['Top Left','↖'],['Top Right','↗'],['Bottom Left','↙'],['Bottom Right','↘']].map(([l,i])=>`
            <div class="nav-item" style="padding:6px 8px" onclick="STATE.camera.lighting='${l.toLowerCase().replace(' ','-')}';renderCameraCanvas()">
              <span>${i}</span><span class="text-xs">${l}</span>
            </div>
          `).join('')}
        </div>
        <div class="prop-section">
          <div class="prop-section-title">Display</div>
          <div class="toggle-wrap mb-2">
            <label class="toggle"><input type="checkbox" ${STATE.camera.shadow?'checked':''} onchange="STATE.camera.shadow=this.checked;renderCameraCanvas()"><div class="toggle-slider"></div></label>
            <span class="text-xs">Shadow</span>
          </div>
          <div class="toggle-wrap mb-2">
            <label class="toggle"><input type="checkbox" ${STATE.camera.grid?'checked':''} onchange="STATE.camera.grid=this.checked;renderCameraCanvas()"><div class="toggle-slider"></div></label>
            <span class="text-xs">Grid</span>
          </div>
          <div class="toggle-wrap">
            <label class="toggle"><input type="checkbox" ${STATE.camera.checker?'checked':''} onchange="STATE.camera.checker=this.checked;renderCameraCanvas()"><div class="toggle-slider"></div></label>
            <span class="text-xs">Checkerboard</span>
          </div>
        </div>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
        <div class="toolbar">
          <span class="text-xs text-muted">RTS Camera Simulator — Real-time Preview</span>
          <div style="flex:1"></div>
          <button class="btn btn-ghost btn-sm" onclick="toast('Camera preset saved','success')">💾 Save Preset</button>
          <button class="btn btn-ghost btn-sm" onclick="toast('AI camera match running...','info')">🤖 AI Match</button>
        </div>
        <div class="canvas-wrap flex-1" id="camera-canvas-wrap">
          <canvas id="camera-canvas"></canvas>
          <div class="canvas-top-controls">
            <span class="tag tag-cyan">${STATE.camera.projection}</span>
            <span class="tag">H:${STATE.camera.height}° R:${STATE.camera.rotation}°</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── BUILDING PREVIEW ──────────────────────────────────────────────
function renderBuildingPreview() {
  const n = STATE.buildingGrid.size;
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="width:220px;border-right:1px solid var(--border);padding:12px;overflow-y:auto;flex-shrink:0">
        <div class="prop-section">
          <div class="prop-section-title">Building Grid</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px">
            ${['1x1','2x2','3x3','4x4','5x5','6x6','Custom'].map(s=>`
              <button class="btn btn-ghost btn-sm" onclick="setBuildingSize('${s}')">${s}</button>
            `).join('')}
          </div>
        </div>
        <div class="prop-section">
          <div class="prop-section-title">Occupied Tiles Preview</div>
          <div id="tile-grid-preview" style="display:inline-grid;grid-template-columns:repeat(${n},28px);gap:2px">
            ${Array.from({length:n*n},(_,i)=>`
              <div class="building-cell ${i<n?'occupied':'safe'}" onclick="toggleTile(this)"></div>
            `).join('')}
          </div>
        </div>
        <div class="toggle-wrap mb-2 mt-2">
          <label class="toggle"><input type="checkbox" checked onchange="STATE.buildingGrid.snap=this.checked"><div class="toggle-slider"></div></label>
          <span class="text-xs">Snap to Grid</span>
        </div>
        <div class="toggle-wrap mb-2">
          <label class="toggle"><input type="checkbox" checked onchange="STATE.buildingGrid.shadow=this.checked"><div class="toggle-slider"></div></label>
          <span class="text-xs">Building Shadow</span>
        </div>
        <div class="toggle-wrap">
          <label class="toggle"><input type="checkbox" checked onchange="STATE.buildingGrid.safeArea=this.checked"><div class="toggle-slider"></div></label>
          <span class="text-xs">Safe Area</span>
        </div>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
        <div class="toolbar">
          <span class="text-xs text-muted">Building Footprint Preview — ${n}×${n} Grid</span>
          <div style="flex:1"></div>
          <button class="btn btn-ghost btn-sm" onclick="toggleBg('checker')">⬛ Checker</button>
          <button class="btn btn-ghost btn-sm" onclick="toggleBg('transparent')">□ Transparent</button>
        </div>
        <div class="canvas-wrap flex-1" id="bldg-prev-canvas-wrap">
          <canvas id="bldg-prev-canvas"></canvas>
        </div>
      </div>
    </div>
  `;
}

// ── WORLD PREVIEW ─────────────────────────────────────────────────
function renderWorldPreview() {
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="width:220px;border-right:1px solid var(--border);padding:12px;overflow-y:auto;flex-shrink:0">
        <div class="prop-section">
          <div class="prop-section-title">Display Layers</div>
          ${[
            ['🟫','Ground',      'ground'],
            ['🌿','Grass',       'grass'],
            ['🛣️','Road',        'road'],
            ['🏰','Buildings',   'buildings'],
            ['🧙','Characters',  'characters'],
            ['🌲','Trees',       'trees'],
            ['🪨','Decorations', 'decorations'],
            ['✨','Effects',     'effects'],
          ].map(([i,l,k])=>`
            <div class="toggle-wrap mb-2">
              <label class="toggle"><input type="checkbox" ${STATE.world[k]?'checked':''} onchange="STATE.world['${k}']=this.checked;renderWorldCanvas()"><div class="toggle-slider"></div></label>
              <span class="text-xs">${i} ${l}</span>
            </div>
          `).join('')}
        </div>
        <div class="prop-section">
          <div class="prop-section-title">Camera</div>
          <div class="form-group">
            <label class="label">Zoom</label>
            <div class="flex gap-2 items-center">
              <input type="range" class="range-input" min="0.5" max="3" step="0.1" value="1" oninput="this.nextElementSibling.textContent=this.value+'x';renderWorldCanvas()">
              <span class="range-value">1x</span>
            </div>
          </div>
        </div>
        <button class="btn btn-primary w-full mt-2" onclick="toast('World preview captured','success')">📸 Capture Screenshot</button>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
        <div class="toolbar">
          <span class="text-xs text-muted">World Preview — All Assets Together</span>
          <div style="flex:1"></div>
          <button class="btn btn-ghost btn-sm" onclick="toast('Live preview active','info')">🔴 Live Preview</button>
        </div>
        <div class="canvas-wrap flex-1 world-canvas-wrap" id="world-canvas-wrap">
          <canvas id="world-canvas"></canvas>
          <div class="canvas-top-controls">
            <span class="tag tag-green">Live</span>
            <span class="tag">Isometric</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── EXPORT CENTER ─────────────────────────────────────────────────
function renderExportCenter() {
  return `
    <div style="display:flex;height:100%;overflow:hidden">
      <div style="flex:1;overflow-y:auto;padding:20px">
        <div style="max-width:800px;margin:0 auto">
          <div class="flex items-center gap-3 mb-4">
            <span style="font-size:32px">📦</span>
            <div>
              <div style="font-size:18px;font-weight:800" class="gradient-text">Export Center</div>
              <div class="text-xs text-muted">Export all your assets in one click</div>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-bottom:24px">
            ${[
              { icon:'🖼️', name:'PNG Files', desc:'Individual PNG frames', format:'png' },
              { icon:'🗃️', name:'Sprite Sheet', desc:'Combined sprite atlas', format:'spritesheet' },
              { icon:'📄', name:'JSON Data', desc:'Frame data & metadata', format:'json' },
              { icon:'🗂️', name:'XML Data', desc:'XML sprite descriptor', format:'xml' },
              { icon:'📦', name:'ZIP Bundle', desc:'Complete project ZIP', format:'zip' },
            ].map(e=>`
              <div class="export-card ${STATE.selectedExport===e.format?'selected':''}" onclick="selectExportFormat('${e.format}')">
                <div style="font-size:28px">${e.icon}</div>
                <div style="font-weight:700;font-size:13px">${e.name}</div>
                <div class="text-xs text-muted">${e.desc}</div>
              </div>
            `).join('')}
          </div>
          <div class="panel mb-4">
            <div class="panel-header">
              <div class="panel-title">Export Presets</div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px">
              ${['HTML5 Canvas','PixiJS','Phaser','Godot','Unity','Custom'].map(p=>`
                <button class="btn btn-secondary btn-sm" onclick="selectPreset('${p}')">${p}</button>
              `).join('')}
            </div>
          </div>
          <div class="panel mb-4">
            <div class="panel-header"><div class="panel-title">Output Structure</div></div>
            <div style="font-family:monospace;font-size:12px;color:var(--text-secondary);line-height:2">
              ${[
                '📁 assets/',
                '&nbsp;&nbsp;📁 characters/',
                '&nbsp;&nbsp;📁 buildings/',
                '&nbsp;&nbsp;📁 effects/',
                '&nbsp;&nbsp;📁 environment/',
                '&nbsp;&nbsp;📁 icons/',
                '&nbsp;&nbsp;📁 animations/',
              ].join('<br>')}
            </div>
          </div>
          <div class="panel mb-4">
            <div class="panel-header"><div class="panel-title">Asset Summary</div></div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px">
              ${[
                {l:'Characters', n:STATE.loadedAssets.filter(a=>a.type==='character').length, i:'🧙'},
                {l:'Buildings',  n:STATE.loadedAssets.filter(a=>a.type==='building').length,  i:'🏰'},
                {l:'Effects',    n:STATE.loadedAssets.filter(a=>a.type==='effect').length,    i:'✨'},
                {l:'Environment',n:STATE.loadedAssets.filter(a=>a.type==='environment').length,i:'🌲'},
                {l:'Icons',      n:STATE.loadedAssets.filter(a=>a.type==='icon').length,      i:'🎨'},
              ].map(s=>`
                <div style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:8px;padding:12px;text-align:center">
                  <div style="font-size:24px">${s.i}</div>
                  <div style="font-size:20px;font-weight:800;color:var(--accent-light)">${s.n}</div>
                  <div class="text-xs text-muted">${s.l}</div>
                </div>
              `).join('')}
            </div>
          </div>
          <div style="display:flex;gap:12px">
            <button class="btn btn-primary btn-lg flex-1" onclick="exportAll()">
              📦 Export All Assets
            </button>
            <button class="btn btn-secondary btn-lg" onclick="exportSelected()">
              📂 Export Selected
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ─── CANVAS RENDERERS ─────────────────────────────────────────────
function renderCharacterCanvas() {
  const wrap = $('#char-canvas-wrap');
  if (!wrap) return;
  const canvas = $('#char-canvas');
  if (!canvas) return;
  const w = wrap.clientWidth, h = wrap.clientHeight;
  canvas.width = 256; canvas.height = 256;
  canvas.style.width = '256px'; canvas.style.height = '256px';
  const ctx = canvas.getContext('2d');
  drawAssetOnCanvas(ctx, 256, 256, '🧙', STATE.currentAnimation);
}

function renderSpriteSheetCanvas() {
  const canvas = $('#sprite-canvas');
  if (!canvas) return;
  const ss = STATE.spriteSheet;
  const totalW = ss.cols * ss.frameW + (ss.cols - 1) * ss.spacing + ss.padding * 2;
  const totalH = ss.rows * ss.frameH + (ss.rows - 1) * ss.spacing + ss.padding * 2;
  canvas.width = totalW; canvas.height = totalH;
  const maxDim = Math.max(totalW, totalH);
  const scale = Math.min(600 / maxDim, 3);
  canvas.style.width = (totalW * scale) + 'px';
  canvas.style.height = (totalH * scale) + 'px';
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, totalW, totalH);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(0, 0, totalW, totalH);
  const emojis = ['🧙','🏹','🔮','🗡️','🛡️','🔥','⚡','🌲'];
  for (let r = 0; r < ss.rows; r++) {
    for (let c = 0; c < ss.cols; c++) {
      const x = ss.padding + c * (ss.frameW + ss.spacing);
      const y = ss.padding + r * (ss.frameH + ss.spacing);
      ctx.fillStyle = 'rgba(124,58,237,0.08)';
      ctx.strokeStyle = 'rgba(124,58,237,0.3)';
      ctx.lineWidth = 0.5;
      ctx.fillRect(x, y, ss.frameW, ss.frameH);
      ctx.strokeRect(x, y, ss.frameW, ss.frameH);
      ctx.font = `${Math.min(ss.frameW, ss.frameH) * 0.5}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      const idx = (r * ss.cols + c) % emojis.length;
      ctx.fillText(emojis[idx], x + ss.frameW / 2, y + ss.frameH / 2);
      ctx.fillStyle = 'rgba(124,58,237,0.8)';
      ctx.font = `${Math.max(7, ss.frameW * 0.12)}px monospace`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      ctx.fillText(r * ss.cols + c + 1, x + ss.frameW - 2, y + ss.frameH - 2);
    }
  }
}

function renderCameraCanvas() {
  const canvas = $('#camera-canvas');
  if (!canvas) return;
  const wrap = $('#camera-canvas-wrap');
  const W = wrap ? wrap.clientWidth : 600;
  const H = wrap ? wrap.clientHeight : 400;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // Background
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a0a1a');
  grad.addColorStop(1, '#1a1a2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2, cy = H / 2;
  const zoom = STATE.camera.zoom;
  const iso = STATE.camera.projection === 'isometric';

  // Grid
  if (STATE.camera.grid) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(124,58,237,0.15)';
    ctx.lineWidth = 1;
    const gridSize = 40 * zoom;
    if (iso) {
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(-8 * gridSize, i * gridSize * 0.5);
        ctx.lineTo(8 * gridSize, i * gridSize * 0.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i * gridSize, -4 * gridSize);
        ctx.lineTo(i * gridSize, 4 * gridSize);
        ctx.stroke();
      }
    } else {
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath(); ctx.moveTo(i * gridSize, -H); ctx.lineTo(i * gridSize, H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-W, i * gridSize * 0.5); ctx.lineTo(W, i * gridSize * 0.5); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Checkerboard
  if (STATE.camera.checker) {
    ctx.save();
    ctx.translate(cx, cy);
    const cs = 32 * zoom;
    for (let x = -10; x < 10; x++) {
      for (let y = -10; y < 6; y++) {
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.03)';
          if (iso) {
            ctx.fillRect(x * cs, y * cs * 0.5, cs, cs * 0.5);
          } else {
            ctx.fillRect(x * cs, y * cs, cs, cs);
          }
        }
      }
    }
    ctx.restore();
  }

  // Shadow
  if (STATE.camera.shadow) {
    ctx.save();
    ctx.translate(cx, cy + 40 * zoom);
    ctx.scale(zoom, zoom * (iso ? 0.3 : 0.5));
    const shadowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
    shadowGrad.addColorStop(0, 'rgba(0,0,0,0.6)');
    shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath(); ctx.ellipse(0, 0, 36, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Character
  ctx.save();
  ctx.translate(cx, cy - 20 * zoom);
  ctx.scale(zoom, zoom * (iso ? 0.85 : 1));
  ctx.font = `${64 * zoom}px serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🧙', 0, 0);
  ctx.restore();

  // Camera info overlay
  ctx.fillStyle = 'rgba(124,58,237,0.8)';
  ctx.font = '11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`CAM H:${STATE.camera.height}° ROT:${STATE.camera.rotation}° Z:${STATE.camera.zoom}x`, 12, 22);
}

function renderWorldCanvas() {
  const canvas = $('#world-canvas');
  if (!canvas) return;
  const wrap = $('#world-canvas-wrap');
  const W = wrap ? wrap.clientWidth : 600;
  const H = wrap ? wrap.clientHeight : 400;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.5);
  sky.addColorStop(0, '#0a0a1f');
  sky.addColorStop(1, '#1a1a30');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2, cy = H / 2;

  // Ground
  if (STATE.world.ground) {
    const groundGrad = ctx.createLinearGradient(0, cy - 40, 0, H);
    groundGrad.addColorStop(0, '#2d4a1e');
    groundGrad.addColorStop(1, '#1a2e10');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, cy - 40, W, H);
  }

  // Isometric grid
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = -8; i <= 8; i++) {
    const gs = 48;
    ctx.beginPath();
    ctx.moveTo(cx + i * gs - 8 * gs, cy + (i - 8) * gs * 0.5);
    ctx.lineTo(cx + i * gs + 8 * gs, cy + (i + 8) * gs * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + i * gs - 8 * gs, cy - (i - 8) * gs * 0.5);
    ctx.lineTo(cx + i * gs + 8 * gs, cy - (i + 8) * gs * 0.5);
    ctx.stroke();
  }

  // Grass patches
  if (STATE.world.grass) {
    const patches = [[-2,-1],[1,-1],[-1,1],[2,0],[0,-2]];
    patches.forEach(([gx,gy]) => {
      const px = cx + gx * 64 + gy * 64;
      const py = cy + gy * 32 - gx * 32 - 20;
      ctx.fillStyle = 'rgba(34,85,20,0.4)';
      ctx.beginPath(); ctx.ellipse(px, py + 10, 30, 15, 0, 0, Math.PI*2); ctx.fill();
    });
  }

  // Road
  if (STATE.world.road) {
    ctx.strokeStyle = 'rgba(100,80,40,0.6)';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,120,60,0.3)';
    ctx.lineWidth = 12; ctx.setLineDash([20,20]);
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
    ctx.setLineDash([]);
  }

  // Buildings
  if (STATE.world.buildings) {
    const bldgs = [[-3,-2,'🏰',60],[1,-3,'🗼',55],[3,-1,'🏰',48]];
    bldgs.forEach(([bx,by,emoji,size]) => {
      const px = cx + bx * 64 + by * 64;
      const py = cy + by * 32 - bx * 32 - 30;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 15; ctx.shadowOffsetY = 8;
      ctx.font = `${size}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(emoji, px, py);
      ctx.restore();
    });
  }

  // Trees
  if (STATE.world.trees) {
    const trees = [[-4,-1,'🌲'],[2,-2,'🌲'],[-2,2,'🌲'],[4,1,'🌳'],[-3,1,'🌲']];
    trees.forEach(([tx,ty,emoji]) => {
      const px = cx + tx * 64 + ty * 64;
      const py = cy + ty * 32 - tx * 32 - 20;
      ctx.font = '36px serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(emoji, px, py);
    });
  }

  // Characters
  if (STATE.world.characters) {
    const chars = [[0,0,'🧙'],[1,1,'🏹'],[-1,0,'🗡️']];
    chars.forEach(([chx,chy,emoji]) => {
      const px = cx + chx * 60 + chy * 60;
      const py = cy + chy * 30 - chx * 30 - 10;
      ctx.font = '32px serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(emoji, px, py);
    });
  }

  // Decorations
  if (STATE.world.decorations) {
    const decs = [[0,2,'🪨'],[2,2,'🪨'],[-2,-2,'💎']];
    decs.forEach(([dx,dy,emoji]) => {
      const px = cx + dx * 56 + dy * 56;
      const py = cy + dy * 28 - dx * 28;
      ctx.font = '20px serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(emoji, px, py);
    });
  }

  // Effects
  if (STATE.world.effects) {
    const efx = [[0.5,-0.5,'✨'],[1.5,0.5,'🔥']];
    efx.forEach(([ex,ey,emoji]) => {
      const px = cx + ex * 60 + ey * 60;
      const py = cy + ey * 30 - ex * 30 - 50;
      const alpha = 0.5 + 0.5 * Math.sin(Date.now() / 300);
      ctx.globalAlpha = alpha;
      ctx.font = '24px serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(emoji, px, py);
      ctx.globalAlpha = 1;
    });
  }
}

function drawAssetOnCanvas(ctx, w, h, emoji, anim) {
  ctx.clearRect(0, 0, w, h);
  // Background
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(0, 0, w, h);
  // Shadow
  ctx.save();
  ctx.translate(w / 2, h * 0.8);
  const shadowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 40);
  shadowGrad.addColorStop(0, 'rgba(0,0,0,0.4)');
  shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadowGrad;
  ctx.scale(1, 0.4);
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Anim offset
  const t = Date.now() / 1000;
  let yOff = 0, scaleX = 1, scaleY = 1;
  if (anim.name === 'Idle') yOff = Math.sin(t * 2) * 3;
  if (anim.name === 'Run') { yOff = Math.abs(Math.sin(t * 8)) * -5; scaleX = 1 + Math.sin(t * 8) * 0.05; }
  if (anim.name === 'Attack') { scaleX = 1 + Math.sin(t * 10) * 0.1; }
  ctx.save();
  ctx.translate(w / 2, h / 2 + yOff);
  ctx.scale(scaleX, scaleY);
  ctx.font = '96px serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 0, 0);
  ctx.restore();
  // Frame info
  ctx.fillStyle = 'rgba(124,58,237,0.8)';
  ctx.font = '11px monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(`${anim.name} | ${anim.direction}`, 8, 8);
}

function renderBuildingPreviewCanvas() {
  const canvas = $('#bldg-prev-canvas');
  if (!canvas) return;
  const wrap = $('#bldg-prev-canvas-wrap');
  const W = wrap ? wrap.clientWidth : 500;
  const H = wrap ? wrap.clientHeight : 400;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a0a1a');
  grad.addColorStop(1, '#161630');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const n = STATE.buildingGrid.size;
  const cx = W / 2, cy = H / 2;
  const ts = 44; // tile size
  const tw = ts, th = ts * 0.5;

  // Draw isometric grid
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const ix = (col - row) * tw;
      const iy = (col + row) * th * 0.5;
      const px = cx + ix - tw / 2;
      const py = cy - n * th * 0.5 + iy;
      ctx.beginPath();
      ctx.moveTo(px, py + th / 2);
      ctx.lineTo(px + tw, py);
      ctx.lineTo(px + tw * 2, py + th / 2);
      ctx.lineTo(px + tw, py + th);
      ctx.closePath();
      const isOccupied = row === 0 || col === 0;
      ctx.fillStyle = isOccupied ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.04)';
      ctx.strokeStyle = isOccupied ? 'rgba(124,58,237,0.6)' : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.fill(); ctx.stroke();
    }
  }

  // Draw building
  ctx.font = '80px serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  ctx.fillText('🏰', cx, cy - 10);

  // Safe area
  if (STATE.buildingGrid.safeArea) {
    ctx.strokeStyle = 'rgba(16,185,129,0.4)';
    ctx.lineWidth = 2; ctx.setLineDash([4,4]);
    ctx.strokeRect(cx - n * tw - 10, cy - n * th - 10, n * tw * 2 + 20, n * th * 2 + 20);
    ctx.setLineDash([]);
  }
}

// ─── AFTER RENDER HOOKS ───────────────────────────────────────────
function afterRender(id) {
  if (id === 'character-builder') renderCharacterCanvas();
  if (id === 'sprite-sheet') renderSpriteSheetCanvas();
  if (id === 'camera-preview') { setTimeout(renderCameraCanvas, 50); }
  if (id === 'world-preview') { setTimeout(renderWorldCanvas, 50); }
  if (id === 'building-preview') { setTimeout(renderBuildingPreviewCanvas, 50); }
  if (id === 'building-builder') renderBuildingGrid();
}

function renderBuildingGrid() {
  const el = $('#building-grid-ui');
  if (!el) return;
  const n = STATE.buildingGrid.size;
  el.style.display = 'grid';
  el.style.gridTemplateColumns = `repeat(${n},20px)`;
  el.style.gap = '2px';
  el.innerHTML = Array.from({length:n*n},(_,i)=>`
    <div style="width:20px;height:20px;border-radius:3px;border:1px solid var(--border-light);background:${i<n?'rgba(124,58,237,0.3)':'rgba(255,255,255,0.03)'};cursor:pointer;" onclick="this.style.background=this.style.background.includes('124')?'rgba(255,255,255,0.03)':'rgba(124,58,237,0.3)'"></div>
  `).join('');
}

// ─── ANIMATION LOOP ───────────────────────────────────────────────
let animFrame = null;
let lastFrameTime = 0;

function startAnimationLoop() {
  function loop(ts) {
    animFrame = requestAnimationFrame(loop);
    const interval = 1000 / STATE.currentAnimation.fps;
    if (STATE.currentAnimation.playing && ts - lastFrameTime >= interval) {
      lastFrameTime = ts;
      STATE.currentAnimation.currentFrame = (STATE.currentAnimation.currentFrame + 1) % 8;
      updateFrameUI();
    }
    // Live canvas updates
    if (STATE.activeModule === 'character-builder') {
      const canvas = $('#char-canvas');
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const a = STATE.loadedAssets.find(x => STATE.selectedAssets.includes(x.id)) || STATE.loadedAssets[0];
        if (a) drawAssetOnCanvas(ctx, canvas.width, canvas.height, a.emoji, STATE.currentAnimation);
      }
    }
    if (STATE.activeModule === 'world-preview') renderWorldCanvas();
    if (STATE.activeModule === 'camera-preview') renderCameraCanvas();
  }
  animFrame = requestAnimationFrame(loop);
}

function updateFrameUI() {
  const fc = $('#frame-counter') || $('#effect-frame-counter');
  if (fc) fc.textContent = `Frame ${STATE.currentAnimation.currentFrame + 1} / 8`;
  const fn = $('#anim-frame-num');
  if (fn) fn.textContent = STATE.currentAnimation.currentFrame + 1;
  $$('.frame-thumb').forEach((el, i) => el.classList.toggle('active', i === STATE.currentAnimation.currentFrame));
}

// ─── EVENT HANDLERS ───────────────────────────────────────────────
function attachTopbarEvents() {
  $('#btn-import')?.addEventListener('click', showImportModal);
  $('#btn-new-project')?.addEventListener('click', newProject);
  $('#btn-save')?.addEventListener('click', saveProject);
  $('#btn-undo')?.addEventListener('click', undoAction);
  $('#btn-redo')?.addEventListener('click', redoAction);
  $('#btn-export-quick')?.addEventListener('click', () => renderModule('export-center'));
  $('#btn-right-panel-toggle')?.addEventListener('click', toggleRightPanel);
  document.addEventListener('keydown', handleKeyboard);
}

function attachSidebarEvents() {
  $$('#sidebar-nav .nav-item[data-module]').forEach(el => {
    el.addEventListener('click', () => renderModule(el.dataset.module));
  });
  $$('#sidebar-nav .nav-item[data-filter]').forEach(el => {
    el.addEventListener('click', () => {
      STATE.filters.type = el.dataset.filter;
      renderModule('asset-manager');
    });
  });
  $('#sidebar-search')?.addEventListener('input', e => {
    STATE.filters.search = e.target.value;
    if (STATE.activeModule === 'asset-manager') renderModule('asset-manager');
  });
}

function attachModuleTabEvents() {
  $$('.module-tab').forEach(el => {
    el.addEventListener('click', () => renderModule(el.dataset.module));
    el.addEventListener('contextmenu', e => {
      e.preventDefault();
      closeModuleTab(el.dataset.module);
    });
  });
}

function attachRightPanelEvents() {
  $$('.right-panel-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.right-panel-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const panel = $('#right-panel-body');
      if (!panel) return;
      if (tab.dataset.rtab === 'properties') panel.innerHTML = buildPropertiesPanel();
      if (tab.dataset.rtab === 'tools') panel.innerHTML = buildToolsPanel();
      if (tab.dataset.rtab === 'history') panel.innerHTML = buildHistoryPanel();
    });
  });
}

function handleKeyboard(e) {
  if (e.ctrlKey || e.metaKey) {
    if (e.key === 'z') { e.preventDefault(); undoAction(); }
    if (e.key === 'y') { e.preventDefault(); redoAction(); }
    if (e.key === 's') { e.preventDefault(); saveProject(); }
    if (e.key === 'i') { e.preventDefault(); showImportModal(); }
    if (e.key === 'e') { e.preventDefault(); renderModule('export-center'); }
  }
  if (e.key === ' ' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) {
    e.preventDefault();
    togglePlay();
  }
  if (e.key === 'ArrowRight') nextFrame();
  if (e.key === 'ArrowLeft') prevFrame();
}

// ─── ACTIONS ──────────────────────────────────────────────────────
function selectAsset(id, event) {
  if (event?.shiftKey || event?.ctrlKey || event?.metaKey) {
    if (STATE.selectedAssets.includes(id)) {
      STATE.selectedAssets = STATE.selectedAssets.filter(x => x !== id);
    } else {
      STATE.selectedAssets.push(id);
    }
  } else {
    STATE.selectedAssets = [id];
  }
  STATE.selectedAsset = STATE.loadedAssets.find(a => a.id === id);
  // Update grid UI
  $$('.asset-thumb').forEach(el => {
    el.classList.toggle('selected', STATE.selectedAssets.includes(+el.dataset.id));
  });
  // Update right panel
  const body = $('#right-panel-body');
  const activeTab = $('.right-panel-tab.active');
  if (body && activeTab?.dataset?.rtab === 'properties') {
    body.innerHTML = buildPropertiesPanel();
  }
}

function selectAll() {
  STATE.selectedAssets = getFilteredAssets().map(a => a.id);
  $$('.asset-thumb').forEach(el => el.classList.add('selected'));
  toast(`Selected ${STATE.selectedAssets.length} assets`, 'info');
}

function deleteSelected() {
  if (!STATE.selectedAssets.length) { toast('No assets selected', 'warning'); return; }
  pushUndo();
  STATE.loadedAssets = STATE.loadedAssets.filter(a => !STATE.selectedAssets.includes(a.id));
  STATE.selectedAssets = [];
  STATE.totalAssets = STATE.loadedAssets.length;
  pushVersion(`Deleted assets`);
  renderModule(STATE.activeModule);
  toast('Assets deleted', 'success');
}

function openAssetEditor(id) {
  const a = STATE.loadedAssets.find(x => x.id === id);
  if (!a) return;
  const typeMap = { character:'character-builder', building:'building-builder', effect:'effect-builder', environment:'environment-builder', icon:'icon-builder' };
  const mod = typeMap[a.type] || 'asset-manager';
  renderModule(mod);
  toast(`Opened ${a.name} in ${mod.replace('-',' ')}`, 'info');
}

function togglePlay() {
  STATE.currentAnimation.playing = !STATE.currentAnimation.playing;
  const btn = $('#play-btn') || $('#anim-play-btn');
  if (btn) btn.innerHTML = STATE.currentAnimation.playing ? '⏸ Pause' : '▶ Play';
}

function nextFrame() {
  STATE.currentAnimation.currentFrame = (STATE.currentAnimation.currentFrame + 1) % 8;
  updateFrameUI();
}

function prevFrame() {
  STATE.currentAnimation.currentFrame = (STATE.currentAnimation.currentFrame - 1 + 8) % 8;
  updateFrameUI();
}

function gotoFrame(i) {
  STATE.currentAnimation.currentFrame = i;
  updateFrameUI();
}

function setAnimation(name) {
  STATE.currentAnimation.name = name;
  renderModule(STATE.activeModule);
}

function setDirection(dir) {
  STATE.currentAnimation.direction = dir;
  renderModule(STATE.activeModule);
}

function setViewMode(mode) {
  STATE.viewMode = mode;
  renderModule('asset-manager');
}

function setPivot(mode) {
  STATE.pivotMode = mode;
  const body = $('#right-panel-body');
  if (body) body.innerHTML = buildPropertiesPanel();
  toast(`Pivot set to ${mode}`, 'info');
}

function toggleRightPanel() {
  const rp = $('#right-panel');
  if (rp) rp.classList.toggle('hidden');
}

function closeModuleTab(id) {
  STATE.openModules = STATE.openModules.filter(m => m !== id);
  if (STATE.activeModule === id) {
    STATE.activeModule = STATE.openModules[STATE.openModules.length - 1] || 'asset-manager';
    if (!STATE.openModules.length) STATE.openModules.push('asset-manager');
  }
  refreshModuleTabs();
  renderModule(STATE.activeModule);
}

function refreshModuleTabs() {
  const tabsEl = $('#module-tabs');
  if (tabsEl) {
    tabsEl.innerHTML = buildModuleTabs();
    attachModuleTabEvents();
  }
}

function setLightDir(dir) { toast(`Light direction: ${dir}`, 'info'); }
function toggleBg(mode) { toast(`Background: ${mode}`, 'info'); }
function toggleBuildingGrid() { toast('Building grid toggled', 'info'); }
function setBuildingSize(size) {
  const n = parseInt(size) || 2;
  STATE.buildingGrid.size = n;
  renderModule('building-preview');
}
function toggleTile(el) {
  el.classList.toggle('occupied');
  el.classList.toggle('safe');
}
function applyTool(name) {
  pushUndo();
  pushVersion(`Applied: ${name}`);
  toast(`${name} applied`, 'success');
}
function batchOp(op) {
  const names = { rename: 'Batch Rename', resize: 'Batch Resize', convert: 'Batch Convert PNG' };
  showBatchModal(op);
}
function selectColor(c) { toast(`Color selected: ${c}`, 'info'); }
function addPaletteColor() { toast('Color picker opened', 'info'); }
function showAddTagModal() { toast('Add tag: (type and press Enter)', 'info'); }
function selectExportFormat(fmt) {
  STATE.selectedExport = fmt;
  toast(`Format selected: ${fmt.toUpperCase()}`, 'info');
}
function selectPreset(p) { toast(`Preset: ${p}`, 'info'); }
function addFrame() { toast('Frame added', 'success'); }
function removeFrame() { toast('Frame removed', 'success'); }

function undoAction() {
  if (!STATE.undoStack.length) { toast('Nothing to undo', 'warning'); return; }
  STATE.redoStack.push(JSON.stringify(STATE.loadedAssets));
  STATE.loadedAssets = JSON.parse(STATE.undoStack.pop());
  pushVersion('Undo');
  renderModule(STATE.activeModule);
  toast('Undo', 'success');
}

function redoAction() {
  if (!STATE.redoStack.length) { toast('Nothing to redo', 'warning'); return; }
  STATE.undoStack.push(JSON.stringify(STATE.loadedAssets));
  STATE.loadedAssets = JSON.parse(STATE.redoStack.pop());
  pushVersion('Redo');
  renderModule(STATE.activeModule);
  toast('Redo', 'success');
}

function rollbackTo(id) {
  const idx = STATE.versionHistory.findIndex(v => v.id === id);
  if (idx >= 0) {
    pushVersion(`Rollback to: ${STATE.versionHistory[idx].label}`);
    toast(`Rolled back to version: ${STATE.versionHistory[idx].label}`, 'success');
  }
}

function runAITool(name) {
  if (STATE.aiProcessing) { toast('AI is already processing...', 'warning'); return; }
  STATE.aiProcessing = true;
  toast(`🤖 ${name} running...`, 'info');
  setTimeout(() => {
    STATE.aiProcessing = false;
    pushVersion(`AI: ${name}`);
    toast(`✅ ${name} complete`, 'success');
  }, 1500 + Math.random() * 1000);
}

function saveProject() {
  const data = JSON.stringify({
    version: '1.0.0',
    project: STATE.project,
    assets: STATE.loadedAssets,
    savedAt: new Date().toISOString()
  });
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'yosava-project.json';
  a.click(); URL.revokeObjectURL(url);
  pushVersion('Project Saved');
  toast('Project saved!', 'success');
}

function newProject() {
  showModal({
    title: '✨ New Project',
    body: `
      <div class="form-group">
        <label class="label">Project Name</label>
        <input class="input" id="new-proj-name" value="My RTS Project" placeholder="Enter project name...">
      </div>
      <div class="form-group">
        <label class="label">Description</label>
        <textarea class="textarea" placeholder="Optional description..."></textarea>
      </div>
    `,
    actions: `
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createNewProject()">Create Project</button>
    `
  });
}

function createNewProject() {
  const name = $('#new-proj-name')?.value || 'New Project';
  pushUndo();
  STATE.loadedAssets = [];
  STATE.project.name = name;
  STATE.totalAssets = 0;
  closeModal();
  renderModule('asset-manager');
  pushVersion('New Project Created');
  toast(`Project "${name}" created`, 'success');
}

function exportAll() {
  toast('Preparing export...', 'info');
  setTimeout(() => {
    pushVersion('Exported All Assets');
    toast(`Exported ${STATE.totalAssets} assets successfully`, 'success');
  }, 1200);
}

function exportSelected() {
  if (!STATE.selectedAssets.length) { toast('No assets selected', 'warning'); return; }
  toast(`Exporting ${STATE.selectedAssets.length} selected assets...`, 'info');
  setTimeout(() => toast('Export complete', 'success'), 1000);
}

function exportSpriteSheet() {
  const canvas = $('#sprite-canvas');
  if (!canvas) { toast('No sprite sheet to export', 'warning'); return; }
  renderSpriteSheetCanvas();
  const link = document.createElement('a');
  link.download = 'spritesheet.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
  pushVersion('Exported Sprite Sheet');
  toast('Sprite sheet exported as PNG', 'success');
}

function exportJSON() {
  const ss = STATE.spriteSheet;
  const data = {
    meta: { app: 'YOSAVA ASSET STUDIO', version: '1.0.0', format: 'RGBA8888', size: { w: ss.cols * ss.frameW, h: ss.rows * ss.frameH }, scale: '1' },
    frames: Array.from({ length: ss.cols * ss.rows }, (_, i) => ({
      filename: `frame_${String(i).padStart(3,'0')}.png`,
      frame: { x: (i%ss.cols)*(ss.frameW+ss.spacing)+ss.padding, y: Math.floor(i/ss.cols)*(ss.frameH+ss.spacing)+ss.padding, w: ss.frameW, h: ss.frameH },
      rotated: false, trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: ss.frameW, h: ss.frameH },
      sourceSize: { w: ss.frameW, h: ss.frameH },
    }))
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'spritesheet.json';
  a.click(); URL.revokeObjectURL(url);
  toast('JSON data exported', 'success');
}

// ─── IMPORT ───────────────────────────────────────────────────────
function showImportModal() {
  showModal({
    title: '📂 Import Assets',
    cls: 'modal-lg',
    body: `
      <div class="drop-zone" id="drop-zone" onclick="$('#file-input').click()">
        <div class="drop-zone-icon">📁</div>
        <div class="drop-zone-text">Drop your game project folder here</div>
        <div class="drop-zone-sub">Or click to browse — Supports PNG, folders, project files</div>
        <div class="drop-zone-sub mt-1" style="color:var(--accent-light)">Auto-detects: Characters · Buildings · Effects · Icons · Environment</div>
      </div>
      <input type="file" id="file-input" multiple accept=".png,.jpg,.jpeg,.gif,.webp,.json,.xml" style="display:none">
      <div class="separator"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div class="panel">
          <div class="panel-title mb-2">Auto Detect</div>
          <div class="flex-col gap-1">
            ${['Character Name','Animation Type','Direction','Frame Number'].map(d=>`
              <div class="flex items-center gap-2 text-xs">
                <span class="text-success">✓</span>
                <span>${d}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="panel">
          <div class="panel-title mb-2">Supported Formats</div>
          <div class="flex-col gap-1">
            ${['PNG (recommended)','JPG / JPEG','WebP','GIF','JSON atlas','XML atlas'].map(f=>`
              <div class="flex items-center gap-2 text-xs">
                <span class="text-accent">◆</span>
                <span>${f}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
      <div id="import-progress" class="hidden">
        <div class="text-xs text-muted mb-2">Scanning...</div>
        <div class="progress-bar"><div class="progress-fill" id="import-progress-fill" style="width:0%"></div></div>
        <div id="import-log" class="mt-2" style="max-height:100px;overflow-y:auto;font-size:10px;color:var(--text-muted)"></div>
      </div>
    `,
    actions: `
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-secondary" onclick="loadDemoAssets()">Load Demo Assets</button>
      <button class="btn btn-primary" onclick="$('#file-input').click()">📂 Browse Files</button>
    `
  });

  setTimeout(() => {
    const dropZone = $('#drop-zone');
    const fileInput = $('#file-input');
    if (!dropZone || !fileInput) return;

    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragover'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', e => {
      e.preventDefault(); dropZone.classList.remove('dragover');
      handleFileImport(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', e => handleFileImport(e.target.files));
  }, 100);
}

function handleFileImport(files) {
  if (!files || !files.length) return;
  const progressDiv = $('#import-progress');
  const progressFill = $('#import-progress-fill');
  const logDiv = $('#import-log');
  if (progressDiv) progressDiv.classList.remove('hidden');

  const fileArr = [...files];
  let processed = 0;
  const imported = [];

  const namePatterns = {
    character: /character|char|warrior|archer|mage|knight|hero|unit/i,
    building: /building|tower|barracks|castle|house|wall|mine/i,
    effect: /effect|fx|fire|explosion|spell|magic|hit|slash/i,
    environment: /tree|rock|grass|water|mountain|terrain|tile|env/i,
    icon: /icon|ui|button|hud/i,
  };

  const animPatterns = {
    Idle: /idle/i, Run: /run|walk|move/i, Attack: /attack|hit|slash/i,
    Death: /death|die/i, Hurt: /hurt|damage/i, Skill: /skill|spell|cast/i,
  };

  const dirPatterns = {
    North: /north|_n_|_n\./i, NorthEast: /northeast|ne/i, East: /east|_e_|_e\./i,
    SouthEast: /southeast|se/i, South: /south|_s_|_s\./i, SouthWest: /southwest|sw/i,
    West: /west|_w_|_w\./i, NorthWest: /northwest|nw/i,
  };

  fileArr.forEach((file, idx) => {
    setTimeout(() => {
      processed++;
      const pct = Math.round(processed / fileArr.length * 100);
      if (progressFill) progressFill.style.width = pct + '%';

      let type = 'character';
      for (const [t, pat] of Object.entries(namePatterns)) {
        if (pat.test(file.name)) { type = t; break; }
      }

      let anim = 'Idle';
      for (const [a, pat] of Object.entries(animPatterns)) {
        if (pat.test(file.name)) { anim = a; break; }
      }

      let dir = 'South';
      for (const [d, pat] of Object.entries(dirPatterns)) {
        if (pat.test(file.name)) { dir = d; break; }
      }

      const name = file.name.replace(/\.\w+$/, '').replace(/[_-]/g, ' ');
      const typeEmojis = { character:'🧙', building:'🏰', effect:'✨', environment:'🌲', icon:'🎨' };

      const asset = {
        id: Date.now() + idx,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        type, anim, dir, frames: 1, favorite: false,
        tags: [type], emoji: typeEmojis[type] || '📄',
        file: file, color: '#7c3aed',
      };

      imported.push(asset);
      if (logDiv) logDiv.innerHTML += `<div>✓ ${file.name} → ${type} / ${anim} / ${dir}</div>`;

      if (processed === fileArr.length) {
        setTimeout(() => {
          pushUndo();
          STATE.loadedAssets.push(...imported);
          STATE.totalAssets = STATE.loadedAssets.length;
          pushVersion(`Imported ${imported.length} files`);
          closeModal();
          renderModule('asset-manager');
          toast(`Imported ${imported.length} assets`, 'success');
        }, 400);
      }
    }, idx * 50);
  });
}

function loadDemoAssets() {
  pushUndo();
  const extra = [
    { id: Date.now()+1, name: 'Paladin', type: 'character', tags: ['tank'], frames: 32, favorite: false, anim: 'Idle', dir: 'South', emoji: '⚔️', color: '#f59e0b' },
    { id: Date.now()+2, name: 'Castle Gate', type: 'building', tags: ['defense'], frames: 4, favorite: false, anim: 'Idle', dir: 'South', emoji: '🏯', color: '#6b7280' },
    { id: Date.now()+3, name: 'Magic Circle', type: 'effect', tags: ['magic'], frames: 24, favorite: true, anim: 'Skill', dir: 'South', emoji: '🌀', color: '#7c3aed' },
    { id: Date.now()+4, name: 'Mountain', type: 'environment', tags: ['terrain'], frames: 1, favorite: false, anim: 'Idle', dir: 'South', emoji: '⛰️', color: '#78716c' },
  ];
  STATE.loadedAssets.push(...extra);
  STATE.totalAssets = STATE.loadedAssets.length;
  pushVersion(`Loaded demo assets`);
  closeModal();
  renderModule('asset-manager');
  toast(`Loaded ${extra.length} demo assets`, 'success');
}

function showBatchModal(op) {
  const titles = { rename: 'Batch Rename', resize: 'Batch Resize', convert: 'Batch Convert PNG' };
  showModal({
    title: `🔄 ${titles[op]}`,
    body: op === 'rename' ? `
      <div class="form-group">
        <label class="label">Pattern (use {name}, {type}, {index}, {dir}, {anim})</label>
        <input class="input" value="{name}_{anim}_{dir}_{index:03d}" placeholder="Filename pattern">
      </div>
      <div class="form-group">
        <label class="label">Start Index</label>
        <input class="input" type="number" value="1" min="0">
      </div>
    ` : op === 'resize' ? `
      <div class="form-row">
        <div class="form-group"><label class="label">Width</label><input class="input" type="number" value="64" min="1"></div>
        <div class="form-group"><label class="label">Height</label><input class="input" type="number" value="64" min="1"></div>
      </div>
      <label class="checkbox-label"><input type="checkbox" checked><div class="checkbox-custom"></div>Keep aspect ratio</label>
    ` : `
      <div class="form-group">
        <label class="label">Convert to PNG</label>
        <div class="text-xs text-muted">All selected assets will be converted to transparent PNG</div>
      </div>
    `,
    actions: `
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="applyBatch('${op}')">Apply to ${STATE.selectedAssets.length || 'all'} Assets</button>
    `
  });
}

function applyBatch(op) {
  pushUndo();
  pushVersion(`Batch ${op}`);
  closeModal();
  toast(`Batch ${op} complete`, 'success');
}

// ─── MODAL SYSTEM ─────────────────────────────────────────────────
function showModal({ title, body, actions, cls = '' }) {
  const root = $('#modal-root');
  root.innerHTML = `
    <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
      <div class="modal ${cls}">
        <div class="modal-header">
          <div class="modal-title">${title}</div>
          <button class="modal-close" onclick="closeModal()">×</button>
        </div>
        <div>${body}</div>
        <div class="modal-footer">${actions}</div>
      </div>
    </div>
  `;
}

function closeModal() {
  const root = $('#modal-root');
  if (root) root.innerHTML = '';
}

// ─── EXPOSE GLOBALS ───────────────────────────────────────────────
Object.assign(window, {
  renderModule, selectAsset, openAssetEditor, togglePlay, nextFrame, prevFrame, gotoFrame,
  setAnimation, setDirection, setViewMode, setPivot, toggleRightPanel, closeModuleTab,
  setLightDir, toggleBg, toggleBuildingGrid, setBuildingSize, toggleTile,
  applyTool, batchOp, selectColor, addPaletteColor, showAddTagModal,
  selectExportFormat, selectPreset, addFrame, removeFrame,
  undoAction, redoAction, rollbackTo, runAITool, saveProject, newProject, createNewProject,
  exportAll, exportSelected, exportSpriteSheet, exportJSON,
  showImportModal, handleFileImport, loadDemoAssets, showBatchModal, applyBatch,
  showModal, closeModal, renderSpriteSheetCanvas, renderCameraCanvas, renderWorldCanvas,
  renderBuildingPreviewCanvas, $, $$, STATE,
});
