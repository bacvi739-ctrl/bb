/* ==========================================================================
   裝甲誌 · 主力戰車機體資料庫 — 單頁式應用程式核心邏輯（Pure Vanilla JS）
   ========================================================================== */

import { TANKS, GENERATIONS, GLOSSARY } from './tanks-data.js';
import { renderBattleView, cleanupBattleView, setSelectedBattleTank } from './battle.js';

const STORAGE_COMPARE_KEY = 'armored_journal_compare_v1';
const STORAGE_SAVED_KEY = 'armored_journal_saved_v1';
const DEFAULT_COMPARE_IDS = ['m1a2-sepv3', 'leopard-2a7v', 'k2-black-panther'];
const SPOTLIGHT_IDS = ['m1a2-sepv3', 'leopard-2a7v', 'k2-black-panther', 'merkava-mk4m', 'type-10', 't90m'];

const state = {
  route: 'catalog',
  tankId: null,
  search: '',
  country: '全部',
  generation: '全部',
  sortBy: 'year-desc',
  viewMode: 'grid',
  onlySaved: false,
  heroIndex: 0,
  glossaryCategory: '全部',
  compareIds: loadStoredArray(STORAGE_COMPARE_KEY, DEFAULT_COMPARE_IDS, 3),
  savedIds: loadStoredArray(STORAGE_SAVED_KEY, [], 20)
};

const appMain = document.getElementById('app-main');
const headerCompareBtn = document.getElementById('header-compare-btn');
const headerCompareCount = document.getElementById('header-compare-count');
const backToTopBtn = document.getElementById('back-to-top-btn');
const lightboxEl = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
const toastEl = document.getElementById('toast');

let toastTimer = null;

/* ==========================================================================
   Storage & Utilities
   ========================================================================== */

function loadStoredArray(key, fallback, maxLen) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [...fallback];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...fallback];
    const validIds = parsed.filter((id) => TANKS.some((t) => t.id === id)).slice(0, maxLen);
    return validIds.length > 0 || fallback.length === 0 ? validIds : [...fallback];
  } catch {
    return [...fallback];
  }
}

function saveStoredArray(key, arr) {
  try {
    localStorage.setItem(key, JSON.stringify(arr));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

function getTankById(id) {
  return TANKS.find((t) => t.id === id) || null;
}

function getFallbackSvg(tankName) {
  return `
    <div class="tank-image-fallback">
      <svg width="72" height="36" viewBox="0 0 120 60" fill="none" aria-hidden="true">
        <rect x="18" y="34" width="84" height="14" rx="7" stroke="#5C584F" stroke-width="2.5"/>
        <path d="M24 34L32 24H82L92 34" stroke="#5C584F" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M40 24L46 14H74L80 24" stroke="#5C584F" stroke-width="2.5" stroke-linejoin="round"/>
        <line x1="80" y1="18" x2="114" y2="18" stroke="#5C584F" stroke-width="3" stroke-linecap="round"/>
      </svg>
      <span>${escapeHtml(tankName)}</span>
    </div>
  `;
}

function attachImageFallbacks(container) {
  const images = container.querySelectorAll('img[data-fallback-name]');
  images.forEach((img) => {
    img.addEventListener('error', () => {
      const parent = img.parentElement;
      if (!parent) return;
      const name = img.getAttribute('data-fallback-name') || '裝甲載具影像';
      parent.innerHTML = getFallbackSvg(name);
    });
  });
}

/* ==========================================================================
   Actions: Compare, Save, Lightbox, Routing
   ========================================================================== */

function updateHeaderCompareCount() {
  if (headerCompareCount) {
    headerCompareCount.textContent = String(state.compareIds.length);
  }
}

function toggleCompare(id) {
  const tank = getTankById(id);
  if (!tank) return;
  const idx = state.compareIds.indexOf(id);
  if (idx !== -1) {
    state.compareIds.splice(idx, 1);
    saveStoredArray(STORAGE_COMPARE_KEY, state.compareIds);
    updateHeaderCompareCount();
    showToast(`已從對比清單移除：${tank.nameZh}`);
  } else {
    if (state.compareIds.length >= 3) {
      showToast('戰力對比最多同時容納 3 型戰車，請先移除其中一型。');
      return;
    }
    state.compareIds.push(id);
    saveStoredArray(STORAGE_COMPARE_KEY, state.compareIds);
    updateHeaderCompareCount();
    showToast(`已納入戰力對比：${tank.nameZh}`);
  }
  renderCurrentView();
}

function toggleSaved(id) {
  const tank = getTankById(id);
  if (!tank) return;
  const idx = state.savedIds.indexOf(id);
  if (idx !== -1) {
    state.savedIds.splice(idx, 1);
    saveStoredArray(STORAGE_SAVED_KEY, state.savedIds);
    showToast(`已取消收藏：${tank.nameZh}`);
  } else {
    state.savedIds.push(id);
    saveStoredArray(STORAGE_SAVED_KEY, state.savedIds);
    showToast(`已加入收藏清單：${tank.nameZh}`);
  }
  renderCurrentView();
}

function openLightbox(src, caption, alt) {
  if (!lightboxEl || !lightboxImg || !lightboxCaption) return;
  lightboxImg.src = src;
  lightboxImg.alt = alt;
  lightboxCaption.textContent = caption;
  lightboxEl.hidden = false;
  lightboxCloseBtn.focus();
}

function closeLightbox() {
  if (!lightboxEl) return;
  lightboxEl.hidden = true;
  if (lightboxImg) lightboxImg.src = '';
}

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === 'catalog') {
    state.route = 'catalog';
    state.tankId = null;
  } else if (raw.startsWith('tank/')) {
    const id = decodeURIComponent(raw.slice(5));
    const found = getTankById(id);
    if (found) {
      state.route = 'tank';
      state.tankId = found.id;
    } else {
      state.route = 'catalog';
      state.tankId = null;
    }
  } else if (raw === 'compare' || raw === 'timeline' || raw === 'glossary' || raw === 'battle') {
    state.route = raw;
    state.tankId = null;
  } else {
    state.route = 'catalog';
    state.tankId = null;
  }
}

function navigateTo(hash) {
  if (window.location.hash === hash) {
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    window.location.hash = hash;
  }
}

function updateNavActiveState() {
  const navLinks = document.querySelectorAll('.nav-link[data-nav]');
  const activeKey = state.route === 'tank' ? 'catalog' : state.route;
  navLinks.forEach((link) => {
    const key = link.getAttribute('data-nav');
    if (key === activeKey) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('is-active');
      link.removeAttribute('aria-current');
    }
  });
}

/* ==========================================================================
   Filtering & Sorting Engine
   ========================================================================== */

function getFilteredTanks() {
  const q = state.search.trim().toLowerCase();
  const list = TANKS.filter((tank) => {
    if (state.country !== '全部' && tank.countryGroup !== state.country) {
      return false;
    }
    if (state.generation !== '全部' && tank.generation !== state.generation) {
      return false;
    }
    if (state.onlySaved && !state.savedIds.includes(tank.id)) {
      return false;
    }
    if (q) {
      const haystack = [
        tank.nameZh,
        tank.nameEn,
        tank.country,
        tank.archiveCode,
        tank.mainGun,
        tank.engine,
        tank.manufacturer,
        tank.summary
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...list];
  switch (state.sortBy) {
    case 'year-desc':
      sorted.sort((a, b) => b.year - a.year || a.archiveCode.localeCompare(b.archiveCode));
      break;
    case 'year-asc':
      sorted.sort((a, b) => a.year - b.year);
      break;
    case 'weight-desc':
      sorted.sort((a, b) => b.weightTons - a.weightTons);
      break;
    case 'weight-asc':
      sorted.sort((a, b) => a.weightTons - b.weightTons);
      break;
    case 'speed-desc':
      sorted.sort((a, b) => b.maxSpeedKmh - a.maxSpeedKmh);
      break;
    case 'ptw-desc':
      sorted.sort((a, b) => b.powerToWeight - a.powerToWeight);
      break;
    case 'caliber-desc':
      sorted.sort((a, b) => b.caliberMm - a.caliberMm || b.year - a.year);
      break;
    default:
      break;
  }
  return sorted;
}

/* ==========================================================================
   View 1: Catalog & Exhibition Hero
   ========================================================================== */

function renderCatalogView() {
  const spotlightId = SPOTLIGHT_IDS[state.heroIndex % SPOTLIGHT_IDS.length];
  const heroTank = getTankById(spotlightId) || TANKS[0];
  const countries = ['全部', '美國', '德國', '英國', '法國', '韓國', '日本', '以色列', '俄羅斯 / 蘇聯', '中國', '義大利'];
  const generations = ['全部', '第一代', '第二代', '第三代', '第三代半', '第四代'];
  const filtered = getFilteredTanks();

  const heroInCompare = state.compareIds.includes(heroTank.id);
  const nationCount = new Set(TANKS.map((t) => t.countryGroup)).size;

  const cardsOrTableHtml =
    filtered.length === 0
      ? `
        <div class="empty-state">
          <h3>查無符合條件的戰車機體</h3>
          <p>請嘗試調整國家分類、世代篩選或關鍵字搜尋條件。</p>
          <button type="button" class="btn btn-primary" data-action="reset-filters">重設全部篩選條件</button>
        </div>
      `
      : state.viewMode === 'table'
        ? renderCatalogTable(filtered)
        : `<div class="tank-grid">${filtered.map(renderTankCard).join('')}</div>`;

  appMain.innerHTML = `
    <section class="hero-exhibition" aria-label="特展焦點機體">
      <div class="hero-grid">
        <div class="hero-copy">
          <div>
            <p class="hero-meta-line">
              ${escapeHtml(heroTank.archiveCode)} · ${escapeHtml(heroTank.country)} · ${escapeHtml(heroTank.generation)} · ${heroTank.year} 年構型
            </p>
            <h1 class="hero-headline">${escapeHtml(heroTank.nameZh)}</h1>
            <p class="hero-lead">${escapeHtml(heroTank.summary)}</p>
          </div>

          <div class="hero-spotlight-specs">
            <div class="hero-spec-item">
              <span class="hero-spec-label">主要武裝</span>
              <span class="hero-spec-val">${heroTank.caliberMm} mm</span>
            </div>
            <div class="hero-spec-item">
              <span class="hero-spec-label">戰鬥全重</span>
              <span class="hero-spec-val">${heroTank.weightTons.toFixed(1)} 噸</span>
            </div>
            <div class="hero-spec-item">
              <span class="hero-spec-label">引擎出力</span>
              <span class="hero-spec-val">${heroTank.horsepower} hp</span>
            </div>
          </div>

          <div class="hero-actions">
            <a href="#tank/${heroTank.id}" class="btn btn-primary">查閱完整機體檔案</a>
            <button type="button" class="btn ${heroInCompare ? 'btn-active' : ''}" data-action="toggle-compare" data-id="${heroTank.id}">
              ${heroInCompare ? '已納入戰力對比' : '加入戰力對比'}
            </button>
          </div>
        </div>

        <div class="hero-media">
          <img
            src="${escapeHtml(heroTank.image)}"
            alt="${escapeHtml(heroTank.nameZh)} 實車照片"
            referrerpolicy="no-referrer"
            data-fallback-name="${escapeHtml(heroTank.nameZh)}"
          />
          <div class="hero-media-scrim">
            <div>
              <p class="hero-media-title">${escapeHtml(heroTank.nameEn)}</p>
              <p class="hero-media-caption">${escapeHtml(heroTank.imageCaption)}</p>
            </div>
            <button type="button" class="hero-cycle-btn" data-action="cycle-hero">
              下一款焦點機體
            </button>
          </div>
        </div>
      </div>

      <div class="archive-kpi-strip" aria-label="資料庫館藏摘要">
        <div class="kpi-cell">
          <span class="kpi-label">收錄主力戰車</span>
          <span class="kpi-value">${TANKS.length} 型</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">涵蓋研製國別</span>
          <span class="kpi-value">${nationCount} 國</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">服役時間跨度</span>
          <span class="kpi-value">1958–2021</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">主砲口徑範圍</span>
          <span class="kpi-value">100–125 mm</span>
        </div>
      </div>
    </section>

    <section aria-label="主力戰車機體目錄">
      <div class="section-header">
        <div>
          <p class="section-kicker">裝甲誌館藏索引 · MAIN BATTLE TANK CATALOG</p>
          <h2 class="section-title">主力戰車機體圖鑑</h2>
        </div>
      </div>

      <div class="toolbar-panel">
        <div class="toolbar-top-row">
          <div class="search-box">
            <label for="catalog-search" class="skip-link">搜尋戰車名稱、國家、主砲或引擎</label>
            <input
              id="catalog-search"
              type="search"
              class="search-input"
              placeholder="搜尋戰車型號、國別、主砲或發動機（例如：艾布蘭、125mm、燃氣渦輪）"
              value="${escapeHtml(state.search)}"
            />
            ${
              state.search
                ? '<button type="button" class="search-clear-btn" data-action="clear-search">清除</button>'
                : ''
            }
          </div>

          <div class="toolbar-controls-right">
            <button
              type="button"
              class="btn btn-sm ${state.onlySaved ? 'btn-active' : ''}"
              data-action="toggle-only-saved"
            >
              僅看收藏 (${state.savedIds.length})
            </button>

            <label class="select-label">
              <span>排序</span>
              <select id="catalog-sort" class="select-control">
                <option value="year-desc" ${state.sortBy === 'year-desc' ? 'selected' : ''}>年代由新至舊</option>
                <option value="year-asc" ${state.sortBy === 'year-asc' ? 'selected' : ''}>年代由舊至新</option>
                <option value="weight-desc" ${state.sortBy === 'weight-desc' ? 'selected' : ''}>戰鬥全重由重至輕</option>
                <option value="weight-asc" ${state.sortBy === 'weight-asc' ? 'selected' : ''}>戰鬥全重由輕至重</option>
                <option value="ptw-desc" ${state.sortBy === 'ptw-desc' ? 'selected' : ''}>推重比由高至低</option>
                <option value="speed-desc" ${state.sortBy === 'speed-desc' ? 'selected' : ''}>公路極速由快至慢</option>
                <option value="caliber-desc" ${state.sortBy === 'caliber-desc' ? 'selected' : ''}>主砲口徑由大至小</option>
              </select>
            </label>

            <div class="segmented-group" role="group" aria-label="檢視模式切換">
              <button
                type="button"
                class="segmented-btn ${state.viewMode === 'grid' ? 'is-active' : ''}"
                data-action="set-view"
                data-view="grid"
              >
                圖鑑卡片
              </button>
              <button
                type="button"
                class="segmented-btn ${state.viewMode === 'table' ? 'is-active' : ''}"
                data-action="set-view"
                data-view="table"
              >
                規格總表
              </button>
            </div>
          </div>
        </div>

        <div class="filter-rows">
          <div class="filter-row">
            <span class="filter-row-label">研製國別</span>
            <div class="filter-tabs" role="group" aria-label="依國家篩選">
              ${countries
                .map(
                  (c) => `
                  <button
                    type="button"
                    class="filter-tab ${state.country === c ? 'is-active' : ''}"
                    data-action="filter-country"
                    data-value="${escapeHtml(c)}"
                  >
                    ${escapeHtml(c)}
                  </button>
                `
                )
                .join('')}
            </div>
          </div>

          <div class="filter-row">
            <span class="filter-row-label">技術世代</span>
            <div class="filter-tabs" role="group" aria-label="依世代篩選">
              ${generations
                .map(
                  (g) => `
                  <button
                    type="button"
                    class="filter-tab ${state.generation === g ? 'is-active' : ''}"
                    data-action="filter-generation"
                    data-value="${escapeHtml(g)}"
                  >
                    ${escapeHtml(g)}
                  </button>
                `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="results-bar">
        <span>顯示 <strong class="tabular-nums">${filtered.length}</strong> / <span class="tabular-nums">${TANKS.length}</span> 型戰車檔案</span>
        ${
          state.country !== '全部' || state.generation !== '全部' || state.search || state.onlySaved
            ? '<button type="button" class="btn btn-sm" data-action="reset-filters">清除所有篩選</button>'
            : ''
        }
      </div>

      ${cardsOrTableHtml}
    </section>
  `;

  attachImageFallbacks(appMain);
  wireCatalogHandlers();
}

function renderTankCard(tank) {
  const inCompare = state.compareIds.includes(tank.id);
  const isSaved = state.savedIds.includes(tank.id);

  return `
    <article class="tank-card">
      <div class="tank-card-media" data-action="open-tank" data-id="${tank.id}">
        <img
          src="${escapeHtml(tank.image)}"
          alt="${escapeHtml(tank.nameZh)}（${escapeHtml(tank.nameEn)}）實車照片"
          loading="lazy"
          referrerpolicy="no-referrer"
          data-fallback-name="${escapeHtml(tank.nameZh)}"
        />
      </div>

      <div class="tank-card-body">
        <p class="tank-card-meta">
          <span>${escapeHtml(tank.country)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(tank.generation)}</span>
          <span aria-hidden="true">·</span>
          <span class="tabular-nums">${tank.year}</span>
        </p>

        <div class="tank-card-title-group">
          <h3 class="tank-card-title">
            <a href="#tank/${tank.id}">${escapeHtml(tank.nameZh)}</a>
          </h3>
          <p class="tank-card-en">${escapeHtml(tank.nameEn)}</p>
        </div>

        <p class="tank-card-summary">${escapeHtml(tank.summary)}</p>

        <div class="tank-card-specs">
          <div class="spec-mini">
            <span class="spec-mini-label">戰鬥全重</span>
            <span class="spec-mini-value">${tank.weightTons.toFixed(1)} t</span>
          </div>
          <div class="spec-mini">
            <span class="spec-mini-label">主砲口徑</span>
            <span class="spec-mini-value">${tank.caliberMm} mm</span>
          </div>
          <div class="spec-mini">
            <span class="spec-mini-label">推重比</span>
            <span class="spec-mini-value">${tank.powerToWeight.toFixed(1)} hp/t</span>
          </div>
        </div>

        <div class="tank-card-actions">
          <a href="#tank/${tank.id}" class="btn btn-sm btn-detail">檢視檔案</a>
          <button
            type="button"
            class="btn btn-sm ${inCompare ? 'btn-active' : ''}"
            data-action="toggle-compare"
            data-id="${tank.id}"
          >
            ${inCompare ? '已納入對比' : '加入對比'}
          </button>
          <button
            type="button"
            class="btn btn-sm ${isSaved ? 'btn-active' : ''}"
            data-action="toggle-saved"
            data-id="${tank.id}"
            aria-label="${isSaved ? '取消收藏' : '收藏'} ${escapeHtml(tank.nameZh)}"
          >
            ${isSaved ? '已收藏' : '收藏'}
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderCatalogTable(list) {
  return `
    <div class="table-scroll-wrap">
      <table class="spec-table">
        <thead>
          <tr>
            <th>機體名稱</th>
            <th>研製國</th>
            <th>世代</th>
            <th>年代</th>
            <th>戰鬥全重</th>
            <th>主砲口徑</th>
            <th>引擎馬力</th>
            <th>推重比</th>
            <th>極速</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${list
            .map((t) => {
              const inCompare = state.compareIds.includes(t.id);
              return `
                <tr>
                  <td>
                    <a href="#tank/${t.id}" class="table-tank-link">${escapeHtml(t.nameZh)}</a>
                    <span class="table-sub">${escapeHtml(t.nameEn)}</span>
                  </td>
                  <td>${escapeHtml(t.country)}</td>
                  <td>${escapeHtml(t.generation)}</td>
                  <td class="tabular-nums">${t.year}</td>
                  <td class="tabular-nums">${t.weightTons.toFixed(1)} t</td>
                  <td class="tabular-nums">${t.caliberMm} mm</td>
                  <td class="tabular-nums">${t.horsepower} hp</td>
                  <td class="tabular-nums">${t.powerToWeight.toFixed(1)} hp/t</td>
                  <td class="tabular-nums">${t.maxSpeedKmh} km/h</td>
                  <td>
                    <button
                      type="button"
                      class="btn btn-sm ${inCompare ? 'btn-active' : ''}"
                      data-action="toggle-compare"
                      data-id="${t.id}"
                    >
                      ${inCompare ? '移除對比' : '加入對比'}
                    </button>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

function wireCatalogHandlers() {
  const searchInput = document.getElementById('catalog-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      const cursorPos = e.target.selectionStart;
      renderCatalogView();
      const refreshed = document.getElementById('catalog-search');
      if (refreshed) {
        refreshed.focus();
        if (typeof cursorPos === 'number') {
          refreshed.setSelectionRange(cursorPos, cursorPos);
        }
      }
    });
  }

  const sortSelect = document.getElementById('catalog-sort');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalogView();
    });
  }

  appMain.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', () => {
      const action = el.getAttribute('data-action');
      const id = el.getAttribute('data-id');
      const val = el.getAttribute('data-value');

      if (action === 'cycle-hero') {
        state.heroIndex = (state.heroIndex + 1) % SPOTLIGHT_IDS.length;
        renderCatalogView();
      } else if (action === 'clear-search') {
        state.search = '';
        renderCatalogView();
      } else if (action === 'reset-filters') {
        state.search = '';
        state.country = '全部';
        state.generation = '全部';
        state.onlySaved = false;
        renderCatalogView();
      } else if (action === 'toggle-only-saved') {
        state.onlySaved = !state.onlySaved;
        renderCatalogView();
      } else if (action === 'filter-country') {
        state.country = val || '全部';
        renderCatalogView();
      } else if (action === 'filter-generation') {
        state.generation = val || '全部';
        renderCatalogView();
      } else if (action === 'set-view') {
        state.viewMode = el.getAttribute('data-view') || 'grid';
        renderCatalogView();
      } else if (action === 'toggle-compare' && id) {
        toggleCompare(id);
      } else if (action === 'toggle-saved' && id) {
        toggleSaved(id);
      } else if (action === 'open-tank' && id) {
        navigateTo(`#tank/${id}`);
      }
    });
  });
}

/* ==========================================================================
   View 2: Tank Detail Monograph (Museum Accession Layout)
   ========================================================================== */

function renderTankDetailView(tankId) {
  const tank = getTankById(tankId);
  if (!tank) {
    renderCatalogView();
    return;
  }

  const idx = TANKS.findIndex((t) => t.id === tank.id);
  const prevTank = TANKS[(idx - 1 + TANKS.length) % TANKS.length];
  const nextTank = TANKS[(idx + 1) % TANKS.length];
  const inCompare = state.compareIds.includes(tank.id);
  const isSaved = state.savedIds.includes(tank.id);

  const ratingItems = [
    { label: '火力威懾', score: tank.ratings.firepower },
    { label: '防護生存', score: tank.ratings.protection },
    { label: '機動越野', score: tank.ratings.mobility },
    { label: '火控電戰', score: tank.ratings.electronics },
    { label: '後勤可靠', score: tank.ratings.logistics }
  ];

  appMain.innerHTML = `
    <div class="detail-topbar">
      <a href="#catalog" class="breadcrumb-link">← 返回機體圖鑑總覽</a>
      <div class="detail-nav-neighbors">
        <a href="#tank/${prevTank.id}" class="btn btn-sm">上一型：${escapeHtml(prevTank.nameZh)}</a>
        <a href="#tank/${nextTank.id}" class="btn btn-sm">下一型：${escapeHtml(nextTank.nameZh)}</a>
      </div>
    </div>

    <article>
      <div class="detail-hero-grid">
        <figure class="detail-figure">
          <div class="detail-photo-frame" id="detail-photo-trigger" role="button" tabindex="0" aria-label="點擊放大檢視 ${escapeHtml(tank.nameZh)} 圖片">
            <img
              src="${escapeHtml(tank.image)}"
              alt="${escapeHtml(tank.nameZh)}（${escapeHtml(tank.nameEn)}）檔案影像"
              referrerpolicy="no-referrer"
              data-fallback-name="${escapeHtml(tank.nameZh)}"
            />
            <span class="detail-zoom-hint">點擊放大圖檔</span>
          </div>
          <figcaption class="detail-figcaption">
            圖錄編號 ${escapeHtml(tank.archiveCode)} — ${escapeHtml(tank.imageCaption)}
          </figcaption>
        </figure>

        <div class="detail-intro-panel">
          <p class="detail-kicker">${escapeHtml(tank.archiveCode)} · ${escapeHtml(tank.country)} · ${escapeHtml(tank.generation)}</p>
          <h1 class="detail-title">${escapeHtml(tank.nameZh)}</h1>
          <p class="detail-en-subtitle">${escapeHtml(tank.nameEn)}</p>
          <p class="detail-summary">${escapeHtml(tank.summary)}</p>

          <dl class="accession-dl">
            <div class="accession-item">
              <dt>研製與使用國</dt>
              <dd>${escapeHtml(tank.country)}</dd>
            </div>
            <div class="accession-item">
              <dt>主承包商</dt>
              <dd>${escapeHtml(tank.manufacturer)}</dd>
            </div>
            <div class="accession-item">
              <dt>服役年份（初型 / 本構型）</dt>
              <dd class="tabular-nums">${tank.firstServiceYear} / ${tank.year}</dd>
            </div>
            <div class="accession-item">
              <dt>車組編制</dt>
              <dd class="tabular-nums">${tank.crew} 名乘員</dd>
            </div>
            <div class="accession-item">
              <dt>戰鬥全重</dt>
              <dd class="tabular-nums">${tank.weightTons.toFixed(1)} 公噸</dd>
            </div>
            <div class="accession-item">
              <dt>裝填模式</dt>
              <dd>${tank.autoloader ? '自動裝彈機' : '人工裝填'}</dd>
            </div>
          </dl>

          <div class="detail-action-row">
            <button type="button" class="btn btn-primary" id="detail-battle-btn">
              駕駛本車出擊演習
            </button>
            <button type="button" class="btn ${inCompare ? 'btn-active' : ''}" id="detail-compare-btn">
              ${inCompare ? '已納入戰力對比（點擊移除）' : '加入戰力對比'}
            </button>
            <button type="button" class="btn ${isSaved ? 'btn-active' : ''}" id="detail-save-btn">
              ${isSaved ? '已加入收藏' : '收藏機體檔案'}
            </button>
            <a href="#compare" class="btn">前往戰力對比矩陣</a>
          </div>
        </div>
      </div>

      <div class="detail-two-col">
        <div>
          <section class="detail-block">
            <h2 class="detail-block-title">研發沿革與實戰定位</h2>
            <p class="detail-prose">${escapeHtml(tank.history)}</p>
            <p class="detail-prose">${escapeHtml(tank.designNotes)}</p>
          </section>

          <section class="detail-block">
            <h2 class="detail-block-title">主要衍生構型</h2>
            <ul class="variant-list">
              ${tank.variants.map((v) => `<li>${escapeHtml(v)}</li>`).join('')}
            </ul>
          </section>

          <section class="detail-block">
            <h2 class="detail-block-title">五維綜合戰術指標參考</h2>
            <div class="rating-bars-list">
              ${ratingItems
                .map(
                  (item) => `
                  <div class="rating-bar-row">
                    <span class="rating-bar-label">${item.label}</span>
                    <div class="rating-bar-track">
                      <div class="rating-bar-fill" style="width: ${item.score}%"></div>
                    </div>
                    <span class="rating-bar-score">${item.score}</span>
                  </div>
                `
                )
                .join('')}
            </div>
          </section>
        </div>

        <div>
          <section class="detail-block">
            <h2 class="detail-block-title">完整技術規格表</h2>
            <dl class="spec-sheet-dl">
              <div class="spec-sheet-row">
                <dt>車體尺寸</dt>
                <dd class="tabular-nums">${escapeHtml(tank.dimensions)}</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>主砲型號</dt>
                <dd>${escapeHtml(tank.mainGun)}</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>裝填系統</dt>
                <dd>${escapeHtml(tank.loadingType)}</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>主砲備彈量</dt>
                <dd class="tabular-nums">${escapeHtml(tank.ammoCount)}</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>輔助武裝</dt>
                <dd>${escapeHtml(tank.secondaryWeapons)}</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>動力系統</dt>
                <dd>${escapeHtml(tank.engine)}</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>最大輸出 / 推重比</dt>
                <dd class="tabular-nums">${tank.horsepower} hp · ${tank.powerToWeight.toFixed(1)} hp/t</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>公路最大時速</dt>
                <dd class="tabular-nums">${tank.maxSpeedKmh} km/h</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>作戰航程</dt>
                <dd class="tabular-nums">${tank.rangeKm} km</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>裝甲構型</dt>
                <dd>${escapeHtml(tank.armorType)}</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>主動防禦</dt>
                <dd>${escapeHtml(tank.aps)}</dd>
              </div>
              <div class="spec-sheet-row">
                <dt>火控與觀瞄</dt>
                <dd>${escapeHtml(tank.fcs)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </article>
  `;

  attachImageFallbacks(appMain);

  const photoTrigger = document.getElementById('detail-photo-trigger');
  if (photoTrigger) {
    const triggerZoom = () => openLightbox(tank.image, `${tank.nameZh}（${tank.archiveCode}）`, tank.nameZh);
    photoTrigger.addEventListener('click', triggerZoom);
    photoTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerZoom();
      }
    });
  }

  document.getElementById('detail-battle-btn')?.addEventListener('click', () => {
    setSelectedBattleTank(tank.id);
    navigateTo('#battle');
  });
  document.getElementById('detail-compare-btn')?.addEventListener('click', () => toggleCompare(tank.id));
  document.getElementById('detail-save-btn')?.addEventListener('click', () => toggleSaved(tank.id));
}

/* ==========================================================================
   View 3: Side-by-Side Comparison Matrix + Dynamic SVG Radar Chart
   ========================================================================== */

const RADAR_COLORS = [
  { stroke: '#44502c', fill: 'rgba(68, 80, 44, 0.20)', dash: 'none' },
  { stroke: '#9a3412', fill: 'rgba(154, 52, 18, 0.16)', dash: '6 3' },
  { stroke: '#1e3a8a', fill: 'rgba(30, 58, 138, 0.14)', dash: '2 3' }
];

function buildRadarSvg(tanks) {
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 112;
  const axes = [
    { key: 'firepower', label: '火力威懾' },
    { key: 'protection', label: '防護生存' },
    { key: 'mobility', label: '機動越野' },
    { key: 'electronics', label: '火控電戰' },
    { key: 'logistics', label: '後勤可靠' }
  ];

  const angleFor = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / axes.length;

  const gridLevels = [20, 40, 60, 80, 100];
  const gridPolygons = gridLevels
    .map((lvl) => {
      const r = (lvl / 100) * maxR;
      const pts = axes
        .map((_, i) => {
          const a = angleFor(i);
          return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
        })
        .join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(26, 25, 22, 0.14)" stroke-width="1" />`;
    })
    .join('');

  const axisLines = axes
    .map((axis, i) => {
      const a = angleFor(i);
      const x2 = cx + maxR * Math.cos(a);
      const y2 = cy + maxR * Math.sin(a);
      const lx = cx + (maxR + 28) * Math.cos(a);
      const ly = cy + (maxR + 24) * Math.sin(a);
      return `
        <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(26, 25, 22, 0.16)" stroke-width="1" />
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="#4A473F">${axis.label}</text>
      `;
    })
    .join('');

  const tankPolygons = tanks
    .map((tank, idx) => {
      const style = RADAR_COLORS[idx % RADAR_COLORS.length];
      const pts = axes
        .map((axis, i) => {
          const val = tank.ratings[axis.key] || 50;
          const r = (val / 100) * maxR;
          const a = angleFor(i);
          return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
        })
        .join(' ');
      const dashAttr = style.dash !== 'none' ? `stroke-dasharray="${style.dash}"` : '';
      return `
        <polygon
          points="${pts}"
          fill="${style.fill}"
          stroke="${style.stroke}"
          stroke-width="2.25"
          ${dashAttr}
        />
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${size} ${size}" width="340" height="340" role="img" aria-label="主力戰車五維戰術指標雷達圖">
      ${gridPolygons}
      ${axisLines}
      ${tankPolygons}
    </svg>
  `;
}

function renderCompareView() {
  const selectedTanks = state.compareIds.map((id) => getTankById(id)).filter(Boolean);

  const presets = [
    { label: '當代三強：M1A2 vs Leopard 2A7V vs K2', ids: ['m1a2-sepv3', 'leopard-2a7v', 'k2-black-panther'] },
    { label: '東西重裝對決：M1A2 vs T-90M vs ZTZ-99A', ids: ['m1a2-sepv3', 't90m', 'ztz-99a'] },
    { label: '自動裝彈機動派：K2 vs 10式 vs 勒克萊爾', ids: ['k2-black-panther', 'type-10', 'leclerc'] },
    { label: '跨世代演進：T-55 vs M60A3 vs T-14', ids: ['t-55', 'm60a3-patton', 't14-armata'] }
  ];

  const rows = [
    { label: '研製國別', render: (t) => escapeHtml(t.country) },
    { label: '技術世代', render: (t) => escapeHtml(t.generation) },
    { label: '構型年代', numeric: (t) => t.year, mode: 'max', render: (t) => `<span class="tabular-nums">${t.year}</span>` },
    { label: '車組乘員', numeric: (t) => t.crew, mode: 'none', render: (t) => `<span class="tabular-nums">${t.crew} 人</span>` },
    { label: '戰鬥全重', numeric: (t) => t.weightTons, mode: 'min', render: (t) => `<span class="tabular-nums">${t.weightTons.toFixed(1)} t</span>` },
    { label: '主砲型號', render: (t) => escapeHtml(t.mainGun) },
    { label: '主砲口徑', numeric: (t) => t.caliberMm, mode: 'max', render: (t) => `<span class="tabular-nums">${t.caliberMm} mm</span>` },
    { label: '裝填方式', render: (t) => (t.autoloader ? '自動裝彈機' : '人工裝填') },
    { label: '引擎出力', numeric: (t) => t.horsepower, mode: 'max', render: (t) => `<span class="tabular-nums">${t.horsepower} hp</span>` },
    { label: '推重比', numeric: (t) => t.powerToWeight, mode: 'max', render: (t) => `<span class="tabular-nums">${t.powerToWeight.toFixed(1)} hp/t</span>` },
    { label: '最大時速', numeric: (t) => t.maxSpeedKmh, mode: 'max', render: (t) => `<span class="tabular-nums">${t.maxSpeedKmh} km/h</span>` },
    { label: '作戰航程', numeric: (t) => t.rangeKm, mode: 'max', render: (t) => `<span class="tabular-nums">${t.rangeKm} km</span>` },
    { label: '裝甲系統', render: (t) => escapeHtml(t.armorType) },
    { label: '主動防禦', render: (t) => escapeHtml(t.aps) }
  ];

  const matrixTableHtml =
    selectedTanks.length === 0
      ? `
        <div class="empty-state">
          <h3>目前對比清單為空</h3>
          <p>請從上方下拉選單選擇戰車，或套用預設對比組合。</p>
        </div>
      `
      : `
        <div class="compare-visual-grid">
          <div class="radar-card">
            <h3 class="radar-title">五維戰術指標雷達圖</h3>
            <p class="radar-note">依火力口徑、防護構型、單位馬力與數位火控整理之比較基準</p>
            <div class="radar-svg-wrap">
              ${buildRadarSvg(selectedTanks)}
            </div>
            <div class="radar-legend">
              ${selectedTanks
                .map((t, i) => {
                  const style = RADAR_COLORS[i % RADAR_COLORS.length];
                  return `
                    <div class="radar-legend-item">
                      <span class="radar-swatch" style="background:${style.stroke}"></span>
                      <span>${escapeHtml(t.nameZh)}（${escapeHtml(t.country)}）</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="compare-cards-row">
            ${selectedTanks
              .map(
                (t) => `
                <article class="compare-preview-card">
                  <div class="compare-preview-media">
                    <img
                      src="${escapeHtml(t.image)}"
                      alt="${escapeHtml(t.nameZh)}"
                      referrerpolicy="no-referrer"
                      data-fallback-name="${escapeHtml(t.nameZh)}"
                    />
                  </div>
                  <div class="compare-preview-body">
                    <p class="tank-card-meta">${escapeHtml(t.country)} · ${escapeHtml(t.generation)}</p>
                    <h3><a href="#tank/${t.id}">${escapeHtml(t.nameZh)}</a></h3>
                    <p class="tank-card-en">${escapeHtml(t.mainGun)}</p>
                    <div style="margin-top:8px;display:flex;gap:8px;">
                      <a href="#tank/${t.id}" class="btn btn-sm">檔案</a>
                      <button type="button" class="btn btn-sm" data-action="remove-compare" data-id="${t.id}">移除</button>
                    </div>
                  </div>
                </article>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="table-scroll-wrap">
          <table class="spec-table compare-table">
            <thead>
              <tr>
                <th>規格項目</th>
                ${selectedTanks.map((t) => `<th>${escapeHtml(t.nameZh)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows
                .map((row) => {
                  let bestVal = null;
                  if (row.numeric && row.mode !== 'none' && selectedTanks.length > 1) {
                    const vals = selectedTanks.map(row.numeric);
                    bestVal = row.mode === 'max' ? Math.max(...vals) : Math.min(...vals);
                  }
                  return `
                    <tr>
                      <th>${row.label}</th>
                      ${selectedTanks
                        .map((t) => {
                          const isBest =
                            bestVal !== null && row.numeric(t) === bestVal && new Set(selectedTanks.map(row.numeric)).size > 1;
                          return `<td class="${isBest ? 'is-best' : ''}">${row.render(t)}</td>`;
                        })
                        .join('')}
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;

  appMain.innerHTML = `
    <div class="section-header">
      <div>
        <p class="section-kicker">多車規格併排檢定 · TACTICAL COMPARISON MATRIX</p>
        <h1 class="section-title">主力戰車戰力對比矩陣</h1>
        <p class="section-subtitle">最多可同時選擇三型主力戰車，進行火砲、機動推重比、防禦構型與戰術雷達併排對照。</p>
      </div>
      <button type="button" class="btn btn-sm" id="clear-compare-btn">清空對比清單</button>
    </div>

    <div class="compare-controls-card">
      <div class="compare-presets">
        <span class="filter-row-label">快速組合</span>
        ${presets
          .map(
            (p, idx) => `
            <button type="button" class="filter-tab" data-action="apply-preset" data-preset="${idx}">
              ${escapeHtml(p.label)}
            </button>
          `
          )
          .join('')}
      </div>

      <div class="compare-slots-grid">
        ${[0, 1, 2]
          .map((slotIdx) => {
            const currentId = state.compareIds[slotIdx] || '';
            return `
              <div class="compare-slot-box">
                <label for="compare-slot-${slotIdx}" class="compare-slot-label">對比席位 0${slotIdx + 1}</label>
                <select id="compare-slot-${slotIdx}" class="select-control" data-slot="${slotIdx}">
                  <option value="">（未指定機體）</option>
                  ${TANKS.map(
                    (t) => `
                    <option value="${t.id}" ${currentId === t.id ? 'selected' : ''}>
                      ${escapeHtml(t.nameZh)}（${escapeHtml(t.country)} · ${t.year}）
                    </option>
                  `
                  ).join('')}
                </select>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>

    ${matrixTableHtml}
  `;

  attachImageFallbacks(appMain);

  document.getElementById('clear-compare-btn')?.addEventListener('click', () => {
    state.compareIds = [];
    saveStoredArray(STORAGE_COMPARE_KEY, state.compareIds);
    updateHeaderCompareCount();
    renderCompareView();
  });

  appMain.querySelectorAll('[data-action="apply-preset"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pIdx = Number(btn.getAttribute('data-preset'));
      if (presets[pIdx]) {
        state.compareIds = [...presets[pIdx].ids];
        saveStoredArray(STORAGE_COMPARE_KEY, state.compareIds);
        updateHeaderCompareCount();
        renderCompareView();
      }
    });
  });

  appMain.querySelectorAll('select[data-slot]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const slot = Number(sel.getAttribute('data-slot'));
      const newVal = e.target.value;
      const nextIds = [...state.compareIds];
      if (!newVal) {
        nextIds.splice(slot, 1);
      } else {
        const existingIdx = nextIds.indexOf(newVal);
        if (existingIdx !== -1 && existingIdx !== slot) {
          nextIds.splice(existingIdx, 1);
        }
        nextIds[slot] = newVal;
      }
      state.compareIds = nextIds.filter(Boolean).slice(0, 3);
      saveStoredArray(STORAGE_COMPARE_KEY, state.compareIds);
      updateHeaderCompareCount();
      renderCompareView();
    });
  });

  appMain.querySelectorAll('[data-action="remove-compare"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      if (id) toggleCompare(id);
    });
  });
}

/* ==========================================================================
   View 4: Generational Evolution Timeline
   ========================================================================== */

function renderTimelineView() {
  appMain.innerHTML = `
    <div class="section-header">
      <div>
        <p class="section-kicker">戰後裝甲兵器史脈絡 · GENERATIONAL TIMELINE</p>
        <h1 class="section-title">主力戰車世代演進年表</h1>
        <p class="section-subtitle">從二戰後第一代均質鋼戰車到現代數位化主動防禦與無人砲塔構型，梳理火力、裝甲與機動性三角平衡的演變軌跡。</p>
      </div>
    </div>

    <div class="timeline-list">
      ${GENERATIONS.map((era) => {
        const eraTanks = TANKS.filter((t) => t.generationRank === era.rank).sort((a, b) => a.year - b.year);
        return `
          <section class="era-section">
            <div class="era-header">
              <h2 class="era-title">${escapeHtml(era.label)}</h2>
              <span class="era-years">${escapeHtml(era.period)}</span>
            </div>
            <p class="era-desc">${escapeHtml(era.doctrine)}</p>
            <p class="hero-meta-line" style="margin-bottom:16px;">代表車型脈絡：${escapeHtml(era.milestones)}</p>
            <div class="era-tanks-row">
              ${eraTanks
                .map(
                  (t) => `
                  <a href="#tank/${t.id}" class="era-tank-item">
                    <div class="era-tank-thumb">
                      <img
                        src="${escapeHtml(t.image)}"
                        alt="${escapeHtml(t.nameZh)}"
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        data-fallback-name="${escapeHtml(t.nameZh)}"
                      />
                    </div>
                    <div class="era-tank-info">
                      <h4>${escapeHtml(t.nameZh)}</h4>
                      <p class="era-tank-meta">${escapeHtml(t.country)} · <span class="tabular-nums">${t.year}</span> · <span class="tabular-nums">${t.caliberMm} mm</span></p>
                    </div>
                  </a>
                `
                )
                .join('')}
            </div>
          </section>
        `;
      }).join('')}
    </div>
  `;

  attachImageFallbacks(appMain);
}

/* ==========================================================================
   View 5: Armored Engineering Glossary
   ========================================================================== */

function renderGlossaryView() {
  const categories = ['全部', '裝甲防護', '火力彈藥', '動力懸吊', '火控與電戰'];
  const items = GLOSSARY.filter(
    (item) => state.glossaryCategory === '全部' || item.category === state.glossaryCategory
  );

  appMain.innerHTML = `
    <div class="section-header">
      <div>
        <p class="section-kicker">工程技術辭典 · ARMORED ENGINEERING GLOSSARY</p>
        <h1 class="section-title">裝甲與戰車技術百科</h1>
        <p class="section-subtitle">解析主力戰車核心子系統的物理原理與戰術意義，並連結至資料庫中對應的實車代表機體。</p>
      </div>
    </div>

    <div class="toolbar-panel" style="margin-bottom:24px;">
      <div class="filter-row">
        <span class="filter-row-label">技術分類</span>
        <div class="filter-tabs" role="group" aria-label="技術分類篩選">
          ${categories
            .map(
              (c) => `
              <button
                type="button"
                class="filter-tab ${state.glossaryCategory === c ? 'is-active' : ''}"
                data-action="filter-glossary"
                data-value="${escapeHtml(c)}"
              >
                ${escapeHtml(c)}
              </button>
            `
            )
            .join('')}
        </div>
      </div>
    </div>

    <div class="glossary-grid">
      ${items
        .map((item) => {
          const relatedLinks = item.relatedIds
            .map((id) => getTankById(id))
            .filter(Boolean)
            .map((t) => `<a href="#tank/${t.id}" class="glossary-tank-link">${escapeHtml(t.nameZh)}</a>`)
            .join(' · ');

          return `
            <article class="glossary-card">
              <p class="glossary-cat">${escapeHtml(item.category)}</p>
              <div>
                <h2 class="glossary-term">${escapeHtml(item.term)}</h2>
                <p class="glossary-en">${escapeHtml(item.enTerm)}</p>
              </div>
              <p class="glossary-def">${escapeHtml(item.definition)}</p>
              <div class="glossary-examples">
                <span>實車代表：</span>
                <span>${relatedLinks}</span>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;

  appMain.querySelectorAll('[data-action="filter-glossary"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.glossaryCategory = btn.getAttribute('data-value') || '全部';
      renderGlossaryView();
    });
  });
}

/* ==========================================================================
   Main Render Dispatcher & Global Events
   ========================================================================== */

function renderCurrentView() {
  updateNavActiveState();
  updateHeaderCompareCount();

  if (state.route !== 'battle') {
    cleanupBattleView();
  }

  if (state.route === 'tank' && state.tankId) {
    renderTankDetailView(state.tankId);
  } else if (state.route === 'compare') {
    renderCompareView();
  } else if (state.route === 'timeline') {
    renderTimelineView();
  } else if (state.route === 'glossary') {
    renderGlossaryView();
  } else if (state.route === 'battle') {
    renderBattleView(appMain);
  } else {
    renderCatalogView();
  }
}

window.addEventListener('hashchange', () => {
  parseHash();
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'auto' });
});

headerCompareBtn?.addEventListener('click', () => {
  navigateTo('#compare');
});

backToTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

lightboxCloseBtn?.addEventListener('click', closeLightbox);
lightboxEl?.querySelectorAll('[data-close-lightbox]').forEach((el) => {
  el.addEventListener('click', closeLightbox);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightboxEl && !lightboxEl.hidden) {
    closeLightbox();
  }
});

// Boot Application
parseHash();
renderCurrentView();
