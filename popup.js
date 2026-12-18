// ─── Constants ──────────────────────────────────────────────────────
const STORAGE_KEY = 'tabSaver_sessions';
const STORAGE_VERSION = 2;
const VERSION_KEY = 'tabSaver_version';
const TOAST_DURATION = 3000;
const MAX_NAME_LENGTH = 50;
const MAX_FAVICONS = 6;
const STORAGE_QUOTA_WARNING = 0.9; // 90% of quota
const BROWSER_URLS = ['chrome://', 'chrome-extension://', 'about:', 'edge://', 'opera://', 'brave://'];
const SANDBOXED_PROTOCOLS = ['javascript:', 'data:', 'vbscript:', 'file:'];

// ─── State ────────────────────────────────────────────────────────────
let currentEditingId = null;
let pendingConfirm = null;
let toastTimer = null;
let isOperationInProgress = false;
let checklistTabs = []; // tabs shown in the save checklist, indexed by checkbox data-i
let sessionsCache = null; // parsed sessions; filled on first read, kept in step by saveSessions

// ─── Icons & Favicons ─────────────────────────────────────────────────

// Material Symbols Outlined (Apache-2.0), bundled as SVG so the popup needs no network.
const ICONS = {
  power_settings_new: 'M440-440v-400h80v400h-80Zm40 320q-74 0-139.5-28.5T226-226q-49-49-77.5-114.5T120-480q0-80 33-151t93-123l56 56q-48 40-75 97t-27 121q0 116 82 198t198 82q117 0 198.5-82T760-480q0-64-26.5-121T658-698l56-56q60 52 93 123t33 151q0 74-28.5 139.5t-77 114.5q-48.5 49-114 77.5T480-120Z',
  save: 'M840-680v480q0 33-23.5 56.5T760-120H200q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h480l160 160Zm-80 34L646-760H200v560h560v-446ZM480-240q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35ZM240-560h360v-160H240v160Zm-40-86v446-560 114Z',
  edit: 'M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z',
  restore: 'M480-120q-138 0-240.5-91.5T122-440h82q14 104 92.5 172T480-200q117 0 198.5-81.5T760-480q0-117-81.5-198.5T480-760q-69 0-129 32t-101 88h110v80H120v-240h80v94q51-64 124.5-99T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480q0 75-28.5 140.5t-77 114q-48.5 48.5-114 77T480-120Zm112-192L440-464v-216h80v184l128 128-56 56Z',
  close: 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z',
  delete: 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z',
  add_circle: 'M440-280h80v-160h160v-80H520v-160h-80v160H280v80h160v160Zm40 200q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z',
  refresh: 'M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z',
  download: 'M480-320 280-520l56-58 104 104v-326h80v326l104-104 56 58-200 200ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z',
  upload: 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z',
  hourglass_empty: 'M320-160h320v-120q0-66-47-113t-113-47q-66 0-113 47t-47 113v120Zm160-360q66 0 113-47t47-113v-120H320v120q0 66 47 113t113 47ZM160-80v-80h80v-120q0-61 28.5-114.5T348-480q-51-32-79.5-85.5T240-680v-120h-80v-80h640v80h-80v120q0 61-28.5 114.5T612-480q51 32 79.5 85.5T720-280v120h80v80H160Z'
};

const SVG_NS = 'http://www.w3.org/2000/svg';

function icon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('viewBox', '0 -960 960 960');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', ICONS[name] || '');
  svg.appendChild(path);
  return svg;
}

// Chrome's local favicon cache (needs the "favicon" permission): no network requests.
function faviconSrc(pageUrl) {
  return chrome.runtime.getURL(`/_favicon/?pageUrl=${encodeURIComponent(pageUrl || '')}&size=32`);
}

function faviconImg(pageUrl) {
  const img = document.createElement('img');
  img.className = 'favicon';
  img.src = faviconSrc(pageUrl);
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.onerror = function () { this.style.visibility = 'hidden'; };
  return img;
}

function checkItem(cb, pageUrl, text) {
  const label = document.createElement('label');
  label.className = 'check-item';
  const span = document.createElement('span');
  span.className = 'item-title';
  span.textContent = text;
  label.append(cb, faviconImg(pageUrl), span);
  return label;
}

const DATE_FMT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const TIME_FMT = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit' });

function formatDateTime(d, sep = ' ') {
  return `${DATE_FMT.format(d)}${sep}${TIME_FMT.format(d)}`;
}

// ─── Security & Validation ─────────────────────────────────────────────

function isValidUrl(url) {
  if (!url || typeof url !== 'string') return false;
  
  try {
    const parsed = new URL(url);
    
    // Block sandboxed protocols
    if (SANDBOXED_PROTOCOLS.includes(parsed.protocol)) {
      return false;
    }
    
    // Allow http, https, and other safe protocols
    const safeProtocols = ['http:', 'https:', 'ftp:', 'mailto:', 'tel:', 'ws:', 'wss:'];
    return safeProtocols.includes(parsed.protocol);
  } catch {
    return false;
  }
}

function isBrowserUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return BROWSER_URLS.some(prefix => url.startsWith(prefix));
}

function unescapeText(str) {
  if (!str || typeof str !== 'string') return '';
  // Older versions escaped on every read+save cycle, so undo repeatedly until stable.
  let prev;
  do {
    prev = str;
    str = str
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, '&');
  } while (str !== prev);
  return str;
}

function newId() {
  return (crypto.randomUUID && crypto.randomUUID()) || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// ─── Storage with Versioning & Quota Management ─────────────────────────────────

// localStorage is typically capped at 5-10MB; 5MB is the conservative estimate.
const STORAGE_LIMIT_BYTES = 5 * 1024 * 1024;

function isNearQuota(serializedLength) {
  return (serializedLength * 2) / STORAGE_LIMIT_BYTES > STORAGE_QUOTA_WARNING; // UTF-16: 2 bytes/char
}

function migrateStorage() {
  const currentVersion = parseInt(localStorage.getItem(VERSION_KEY) || '0');
  
  if (currentVersion < STORAGE_VERSION) {
    console.log(`Migrating storage from version ${currentVersion} to ${STORAGE_VERSION}`);
    
    if (currentVersion < 2) {
      // v2: store raw (unescaped) text and stable string IDs
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const sessions = raw ? JSON.parse(raw) : [];
        if (Array.isArray(sessions)) {
          const seen = new Set();
          const migrated = sessions
            .filter(s => s && typeof s === 'object')
            .map(s => {
              let id = s.id != null ? String(s.id) : newId();
              if (seen.has(id)) id = newId();
              seen.add(id);
              return {
                ...s,
                id,
                name: unescapeText(s.name || 'Untitled'),
                tabs: (Array.isArray(s.tabs) ? s.tabs : []).map(t => ({
                  ...t,
                  title: unescapeText((t && t.title) || '')
                }))
              };
            });
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        }
      } catch (e) {
        console.error('Storage migration failed:', e);
        return; // leave version unchanged so it retries next time
      }
    }
    
    localStorage.setItem(VERSION_KEY, STORAGE_VERSION.toString());
  }
}

// Returns a fresh copy each call, so callers can mutate it before saveSessions().
function getSessions() {
  if (!sessionsCache) sessionsCache = readSessions();
  return sessionsCache.map(s => ({ ...s, tabs: s.tabs.map(t => ({ ...t })) }));
}

function readSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const sessions = JSON.parse(raw);

    if (!Array.isArray(sessions)) {
      console.warn('Invalid sessions data format, resetting');
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }

    return sessions.map(s => {
      if (!s || typeof s !== 'object') return null;
      
      const tabs = (s.tabs || [])
        .filter(t => t && typeof t === 'object' && isValidUrl(t.url))
        .map(t => ({
          url: t.url || '',
          title: typeof t.title === 'string' ? t.title : '',
          favIconUrl: t.favIconUrl || ''
        }));
      
      if (s.id == null) return null;
      
      return {
        id: String(s.id),
        name: typeof s.name === 'string' && s.name ? s.name : 'Untitled',
        savedAt: s.savedAt || Date.now(),
        version: s.version || 1,
        tabs
      };
    }).filter(s => s !== null && s.tabs.length > 0);
    
  } catch (e) {
    console.error('Error reading sessions:', e);
    showToast('Error reading sessions. Please refresh.', 'error');
    return [];
  }
}

function saveSessions(sessions) {
  try {
    const serialized = JSON.stringify(sessions);

    // Try to save and catch quota errors
    localStorage.setItem(STORAGE_KEY, serialized);
    sessionsCache = null; // re-read (and re-validate) on next getSessions()

    if (isNearQuota(serialized.length)) {
      showWarningToast('Storage almost full. Consider deleting old sessions.');
    }
    return true;
  } catch (e) {
    console.error('Error saving sessions:', e);
    
    if (e.name === 'QuotaExceededError') {
      showToast('Storage full. Delete some sessions first.', 'error');
    } else {
      showToast('Error saving sessions. Please try again.', 'error');
    }
    
    return false;
  }
}

// ─── Error Handling & User Feedback ──────────────────────────────────────

function handleChromeError(context = '') {
  if (chrome.runtime.lastError) {
    console.error(`Chrome API Error (${context}):`, chrome.runtime.lastError);
    showToast(`Error: ${chrome.runtime.lastError.message}`, 'error');
    return true;
  }
  return false;
}

function showErrorToast(message) {
  showToast(message, 'error');
}

function showWarningToast(message) {
  showToast(message, 'warning');
}

function showSuccessToast(message) {
  showToast(message, 'success');
}

// ─── Toast Notification System ────────────────────────────────────────────

function showToast(message, type = 'success') {
  const el = document.getElementById('toast');
  if (!el) return;
  
  // Sanitize message
  el.textContent = message;
  
  el.className = `toast toast-${type === 'error' || type === 'warning' ? type : 'success'}`;
  
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, TOAST_DURATION);
}

// ─── Modal Dialog System ──────────────────────────────────────────────────

function showModal(title, name, confirmText, onConfirm, isDangerous = false) {
  const titleEl = document.getElementById('modalTitle');
  const nameEl = document.getElementById('modalName');
  const confirmBtn = document.getElementById('modalConfirmBtn');
  const modal = document.getElementById('modal');
  
  if (!titleEl || !nameEl || !confirmBtn || !modal) return;
  
  titleEl.textContent = title;
  nameEl.textContent = name || '';
  confirmBtn.textContent = confirmText;
  
  // Style based on danger level
  if (isDangerous) {
    confirmBtn.className = 'btn btn-danger';
  } else {
    confirmBtn.className = 'btn btn-primary';
  }
  
  pendingConfirm = onConfirm;
  modal.classList.remove('hidden');
  
  // Focus management for accessibility
  setTimeout(() => {
    const cancelButton = document.getElementById('modalCancelBtn');
    if (cancelButton) cancelButton.focus();
  }, 100);
}

function hideModal() {
  const modal = document.getElementById('modal');
  if (modal) {
    modal.classList.add('hidden');
  }
  pendingConfirm = null;
  
  // Return focus to last focused element
  const saveBtn = document.getElementById('saveBtn');
  if (saveBtn) saveBtn.focus();
}

// ─── Tab Management with Proper Error Handling ──────────────────────────────

function getCurrentTabs() {
  return new Promise((resolve) => {
    chrome.tabs.query({ currentWindow: true }, (tabs) => {
      if (handleChromeError('getCurrentTabs')) {
        resolve([]);
        return;
      }
      resolve(tabs || []);
    });
  });
}

function closeTabIds(ids) {
  return new Promise((resolve) => {
    if (!ids || !ids.length) {
      resolve([]);
      return;
    }
    
    chrome.tabs.remove(ids, () => {
      if (handleChromeError('closeTabIds')) {
        resolve([]);
        return;
      }
      resolve(ids);
    });
  });
}

function createTab(options) {
  return new Promise((resolve) => {
    chrome.tabs.create(options, (tab) => {
      if (handleChromeError('createTab')) {
        resolve(null);
        return;
      }
      resolve(tab);
    });
  });
}

function closedMessage(count) {
  return `${count} tab${count !== 1 ? 's' : ''} closed`;
}

function updateTab(tabId, props) {
  return new Promise((resolve) => {
    chrome.tabs.update(tabId, props, (tab) => {
      if (handleChromeError('updateTab')) {
        resolve(null);
        return;
      }
      resolve(tab);
    });
  });
}

// ─── Loading States ──────────────────────────────────────────────────────────

// Original children of buttons swapped to "Loading...", restored afterwards.
const savedButtonContent = new WeakMap();

function setLoadingState(loading, context = '') {
  isOperationInProgress = loading;
  
  const buttons = document.querySelectorAll('.btn:not(.btn-secondary)');
  buttons.forEach(btn => {
    btn.disabled = loading;
    if (loading) {
      if (!savedButtonContent.has(btn)) {
        savedButtonContent.set(btn, [...btn.childNodes]);
      }
      btn.replaceChildren(icon('hourglass_empty'), ' Loading...');
    } else if (savedButtonContent.has(btn)) {
      btn.replaceChildren(...savedButtonContent.get(btn));
      savedButtonContent.delete(btn);
    }
  });
}

// ─── Duplicate Detection ────────────────────────────────────────────────────

function findDuplicateSession(sessionName, excludeId = null) {
  const sessions = getSessions();
  return sessions.find(s => 
    s.name.toLowerCase() === sessionName.toLowerCase() && 
    s.id !== excludeId
  );
}

// ─── Import/Export Functionality ─────────────────────────────────────────────

function exportSessions() {
  try {
    const sessions = getSessions();
    const data = {
      version: STORAGE_VERSION,
      exportedAt: new Date().toISOString(),
      sessions
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `nestab-sessions-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
    showSuccessToast('Sessions exported successfully');
  } catch (e) {
    console.error('Export error:', e);
    showErrorToast('Failed to export sessions');
  }
}

function importSessions(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        if (!data.sessions || !Array.isArray(data.sessions)) {
          throw new Error('Invalid import format');
        }
        
        // Validate and sanitize imported sessions
        const validSessions = data.sessions
          .filter(s => s && typeof s === 'object' && s.tabs && Array.isArray(s.tabs))
          .map(s => ({
            id: newId(),
            name: String(s.name || 'Imported Session').slice(0, MAX_NAME_LENGTH),
            savedAt: Date.now(),
            version: s.version || 1,
            tabs: s.tabs
              .filter(t => t && isValidUrl(t.url))
              .map(t => ({
                url: t.url,
                title: typeof t.title === 'string' ? t.title : '',
                favIconUrl: t.favIconUrl || ''
              }))
          }))
          .filter(s => s.tabs.length > 0);
        
        if (validSessions.length === 0) {
          throw new Error('No valid sessions found');
        }
        
        const currentSessions = getSessions();
        const mergedSessions = [...currentSessions, ...validSessions];
        
        if (saveSessions(mergedSessions)) {
          renderSessionList();
          showSuccessToast(`Imported ${validSessions.length} session(s)`);
          resolve(validSessions.length);
        } else {
          throw new Error('Failed to save imported sessions');
        }
      } catch (error) {
        console.error('Import error:', error);
        showErrorToast('Failed to import sessions: ' + error.message);
        reject(error);
      }
    };
    
    reader.onerror = () => {
      showErrorToast('Failed to read import file');
      reject(new Error('File read error'));
    };
    
    reader.readAsText(file);
  });
}



// ─── Close All Tabs with Improved Error Handling ─────────────────────────────

async function handleCloseAll() {
  if (isOperationInProgress) return;
  
  showModal(
    'Close all tabs in this window?',
    'A new blank tab will open.',
    'Close',
    async () => {
      setLoadingState(true, 'closeAll');
      
      try {
        // Create the replacement tab inactive: activating it would close the
        // popup and kill this script before the other tabs are removed.
        const newTab = await createTab({ active: false });
        const newTabId = newTab ? newTab.id : null;
        
        const tabs = await getCurrentTabs();
        
        if (!tabs || !tabs.length) {
          showSuccessToast('No tabs to close');
          return;
        }
        
        const newTabUrls = new Set(['chrome://newtab/', '', 'about:newtab', 'about:blank']);
        const ids = tabs
          .filter(t => t.id !== newTabId && t.id !== chrome.tabs.TAB_ID_NONE && !newTabUrls.has(t.url))
          .map(t => t.id);
        
        if (ids.length === 0) {
          showSuccessToast('No tabs to close');
          return;
        }
        
 showSuccessToast(closedMessage(ids.length));
        // Close the active tab (and so the popup) last.
        await closeTabIds(ids);
        if (newTabId !== null) await updateTab(newTabId, { active: true });
        
      } catch (error) {
        console.error('Error closing tabs:', error);
        showErrorToast('Failed to close tabs');
      } finally {
        setLoadingState(false);
      }
    },
    true
  );
}

// ─── Save Flow with Improved Validation ──────────────────────────────────────

function showSaveFlow() {
  if (isOperationInProgress) return;
  
  const saveFlow = document.getElementById('saveFlow');
  const saveChecklistStep = document.getElementById('saveChecklistStep');
  const saveNameStep = document.getElementById('saveNameStep');
  const saveNameInput = document.getElementById('saveNameInput');
  
  if (saveFlow && saveChecklistStep && saveNameStep && saveNameInput) {
    saveFlow.classList.remove('hidden');
    saveChecklistStep.classList.add('hidden');
    saveNameStep.classList.remove('hidden');
    saveNameInput.value = '';
    
    setTimeout(() => saveNameInput.focus(), 50);
  }
}

function hideSaveFlow() {
  const saveFlow = document.getElementById('saveFlow');
  if (saveFlow) {
    saveFlow.classList.add('hidden');
  }
}

async function confirmSaveName() {
  const input = document.getElementById('saveNameInput');
  if (!input) return;
  
  let name = input.value.trim();
  
  if (!name) {
    name = formatDateTime(new Date(), ', ');
  }
  
  if (findDuplicateSession(name)) {
    showModal('A session with this name already exists. Save anyway?', name, 'Save', () => loadSaveChecklist(name));
    return;
  }
  
  await loadSaveChecklist(name);
}

async function loadSaveChecklist(name) {
  try {
    const tabs = await getCurrentTabs();
    
    if (!tabs || !tabs.length) {
      showErrorToast('No tabs to save');
      return;
    }
    
    // Filter out browser URLs and invalid URLs
    const validTabs = tabs.filter(t => !isBrowserUrl(t.url) && isValidUrl(t.url));
    
    if (validTabs.length === 0) {
      showErrorToast('No valid tabs to save (browser/internal URLs are excluded)');
      return;
    }
    
    checklistTabs = validTabs;
    renderChecklist(validTabs);
    
    const saveChecklistStep = document.getElementById('saveChecklistStep');
    const saveNameStep = document.getElementById('saveNameStep');
    
    if (saveChecklistStep && saveNameStep) {
      saveNameStep.classList.add('hidden');
      saveChecklistStep.classList.remove('hidden');
      saveChecklistStep.dataset.name = name;
    }
    
  } catch (error) {
    console.error('Error loading tabs:', error);
    showErrorToast('Failed to load tabs');
  }
}

function renderChecklist(tabs) {
  const container = document.getElementById('tabChecklist');
  if (!container) return;
  
  const frag = document.createDocumentFragment();

  tabs.forEach((tab, i) => {
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = true;
    cb.dataset.i = i;
    cb.setAttribute('aria-label', `Select ${tab.title || tab.url}`);

    frag.appendChild(checkItem(cb, tab.url, tab.title || tab.url || 'Untitled'));
  });

  container.replaceChildren(frag);
}

async function confirmSaveChecklist() {
  if (isOperationInProgress) return;
  
  const saveChecklistStep = document.getElementById('saveChecklistStep');
  if (!saveChecklistStep) return;
  
  const name = saveChecklistStep.dataset.name || 'Untitled';
  const checkboxes = document.querySelectorAll('#tabChecklist .check-item input[type="checkbox"]:checked');
  
  if (!checkboxes.length) {
    showErrorToast('Please select at least one tab');
    return;
  }
  
  setLoadingState(true, 'save');
  
  try {
    // Look up selected tabs in the same list the checklist was rendered from,
    // then only close those that are still open.
    const openTabs = await getCurrentTabs();
    const openIds = new Set(openTabs.map(t => t.id));
    const currentId = openTabs.find(t => t.active)?.id;
    const tabData = [];
    const closeIds = [];
    
    checkboxes.forEach(cb => {
      const tab = checklistTabs[parseInt(cb.dataset.i, 10)];
      if (!tab || !tab.url || !isValidUrl(tab.url) || isBrowserUrl(tab.url)) return;
      
      tabData.push({ 
        url: tab.url, 
        title: tab.title || '', 
        favIconUrl: tab.favIconUrl || '' 
      });
      
      if (openIds.has(tab.id) && tab.id !== chrome.tabs.TAB_ID_NONE && tab.id !== currentId) {
        closeIds.push(tab.id);
      }
    });
    
    if (tabData.length === 0) {
      showErrorToast('No valid tabs to save');
      return;
    }
    
    const sessions = getSessions();
    sessions.push({ 
      id: newId(), 
      name, 
      savedAt: Date.now(), 
      version: STORAGE_VERSION,
      tabs: tabData 
    });
    
    if (!saveSessions(sessions)) {
      showErrorToast('Failed to save session');
      return;
    }
    
    hideSaveFlow();
    checklistTabs = [];
    renderSessionList();
    
    if (closeIds.length > 0) {
      await closeTabIds(closeIds);
      showSuccessToast(`Session saved · ${closedMessage(closeIds.length)}`);
    } else {
      showSuccessToast('Session saved successfully');
    }
    
  } catch (error) {
    console.error('Error saving session:', error);
    showErrorToast('Failed to save session');
  } finally {
    setLoadingState(false);
  }
}

// ─── Render Sessions ─────────────────────────────────────────────────────────

function renderSessionList() {
  const list = document.getElementById('sessionList');
  const empty = document.getElementById('emptyMsg');
  
  if (!list || !empty) return;
  
  const sessions = getSessions();
  
  if (!sessions.length) {
    list.replaceChildren();
    empty.style.display = 'block';
    empty.textContent = 'No saved sessions';
    return;
  }
  
  empty.style.display = 'none';
  
  // Sort by savedAt descending (newest first)
  sessions.sort((a, b) => b.savedAt - a.savedAt);
  
  const frag = document.createDocumentFragment();
  sessions.forEach(s => frag.appendChild(createSessionCard(s)));
  list.replaceChildren(frag);
}

function iconButton(iconName, title, ariaLabel, onClick, danger = false) {
  const btn = document.createElement('button');
  btn.className = danger ? 'icon-btn danger' : 'icon-btn';
  btn.title = title;
  btn.setAttribute('aria-label', ariaLabel);
  btn.appendChild(icon(iconName));
  btn.addEventListener('click', e => { e.stopPropagation(); onClick(); });
  return btn;
}

// The card holds only the summary; the edit panel is built by buildEditPanel() when opened.
function createSessionCard(session) {
  const card = document.createElement('div');
  card.className = 'session-card';
  card.dataset.id = session.id;
  card.setAttribute('role', 'article');
  card.setAttribute('aria-label', `Session: ${session.name}`);
  
  const header = document.createElement('div');
  header.className = 'session-header';
  
  const info = document.createElement('div');
  info.className = 'session-info';
  
  const nameEl = document.createElement('div');
  nameEl.className = 'session-name';
  nameEl.textContent = session.name;
  nameEl.title = session.name;
  nameEl.setAttribute('tabindex', '0');
  
  const meta = document.createElement('div');
  meta.className = 'session-meta';
  const count = session.tabs.length;
  meta.textContent = `${formatDateTime(new Date(session.savedAt))} · ${count} tab${count !== 1 ? 's' : ''}`;
  
  const favRow = document.createElement('div');
  favRow.className = 'session-favicons';
  renderFavicons(session.tabs, favRow);
  
  info.append(nameEl, meta, favRow);
  
  const actions = document.createElement('div');
  actions.className = 'session-actions';
  actions.setAttribute('role', 'toolbar');
  actions.setAttribute('aria-label', `Actions for ${session.name}`);
  
  actions.append(
    iconButton('edit', 'Edit session', `Edit ${session.name}`, () => toggleEdit(session.id)),
    iconButton('restore', 'Restore tabs', `Restore ${session.name}`, () => restoreSession(session)),
    iconButton('close', 'Close matching open tabs', `Close tabs matching ${session.name}`, () => closeMatchingTabs(session), true),
    iconButton('delete', 'Delete session', `Delete ${session.name}`, () => deleteSession(session), true)
  );
  
  header.append(info, actions);
  card.appendChild(header);
  
  return card;
}

function buildEditPanel(session) {
  const editPanel = document.createElement('div');
  editPanel.className = 'edit-panel';
  editPanel.setAttribute('role', 'region');
  editPanel.setAttribute('aria-label', `Edit ${session.name}`);
  
  const nameInput = document.createElement('input');
  nameInput.className = 'input';
  nameInput.type = 'text';
  nameInput.value = session.name;
  nameInput.maxLength = MAX_NAME_LENGTH;
  nameInput.placeholder = 'Session name';
  nameInput.setAttribute('aria-label', 'Session name');
  
  const editList = document.createElement('div');
  editList.className = 'edit-checklist';
  editList.setAttribute('role', 'group');
  editList.setAttribute('aria-label', 'Select tabs to keep');
  
  session.tabs.forEach((t, i) => {
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = true;
    cb.dataset.i = i;
    cb.setAttribute('aria-label', `Keep ${t.title || t.url}`);
    editList.appendChild(checkItem(cb, t.url, t.title || t.url || 'Untitled'));
  });
  
  // ── Add New Tabs Section ──
  const addSection = document.createElement('div');
  addSection.className = 'edit-add-section';

  const addHeader = document.createElement('div');
  addHeader.className = 'edit-section-header';
  addHeader.append(icon('add_circle'), ' Add open tabs');

  const addTabsList = document.createElement('div');
  addTabsList.className = 'edit-checklist add-tabs-checklist';
  addTabsList.setAttribute('role', 'group');
  addTabsList.setAttribute('aria-label', 'Select tabs to add');

  const addRefresh = document.createElement('button');
  addRefresh.className = 'btn btn-secondary add-refresh-btn';
  addRefresh.append(icon('refresh'), ' Refresh');
  addRefresh.setAttribute('aria-label', 'Refresh list of open tabs');
  addRefresh.addEventListener('click', () => populateAddTabs(session.id));

  addSection.append(addHeader, addTabsList, addRefresh);

  const editActions = document.createElement('div');
  editActions.className = 'edit-actions';
  
  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'btn btn-secondary';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.setAttribute('aria-label', 'Cancel editing');
  cancelBtn.addEventListener('click', () => cancelEdit(session.id));
  
  const saveBtn = document.createElement('button');
  saveBtn.className = 'btn btn-primary-sm';
  saveBtn.textContent = 'Save Changes';
  saveBtn.setAttribute('aria-label', 'Save changes');
  saveBtn.addEventListener('click', () => saveEdit(session.id));
  
  editActions.append(cancelBtn, saveBtn);
  editPanel.append(nameInput, editList, addSection, editActions);
  
  nameInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') saveEdit(session.id);
    if (e.key === 'Escape') cancelEdit(session.id);
  });
  
  return editPanel;
}

function renderFavicons(tabs, container) {
  const show = Math.min(tabs.length, MAX_FAVICONS);
  
  for (let i = 0; i < show; i++) {
    container.appendChild(faviconImg(tabs[i].url));
  }
  
  if (tabs.length > MAX_FAVICONS) {
    const more = document.createElement('span');
    more.className = 'more-text';
    more.textContent = `+${tabs.length - MAX_FAVICONS}`;
    container.appendChild(more);
  }
}

// ─── Edit Mode with Improved Validation ───────────────────────────────────────

async function populateAddTabs(id) {
  const card = findCard(id);
  if (!card) return;

  const addTabsList = card.querySelector('.add-tabs-checklist');
  if (!addTabsList) return;

  const sessions = getSessions();
  const session = sessions.find(s => s.id === id);
  if (!session) return;

  const existingUrls = new Set(session.tabs.map(t => t.url));

  try {
    const tabs = await getCurrentTabs();
    const validTabs = tabs.filter(t => !isBrowserUrl(t.url) && isValidUrl(t.url));
    const newTabs = validTabs.filter(t => !existingUrls.has(t.url));

    if (newTabs.length === 0) {
      addTabsList.replaceChildren(listNote('No new tabs to add'));
      return;
    }

    const frag = document.createDocumentFragment();
    newTabs.forEach(tab => {
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = false;
      cb.dataset.addUrl = tab.url;
      cb.dataset.addTitle = tab.title || '';
      cb.dataset.addFavicon = tab.favIconUrl || '';
      cb.setAttribute('aria-label', `Add ${tab.title || tab.url}`);
      frag.appendChild(checkItem(cb, tab.url, tab.title || tab.url || 'Untitled'));
    });
    addTabsList.replaceChildren(frag);
  } catch (error) {
    console.error('Error loading tabs for add:', error);
    addTabsList.replaceChildren(listNote('Failed to load tabs', true));
  }
}

function listNote(text, isError = false) {
  const msg = document.createElement('div');
  msg.className = isError ? 'list-note list-note-error' : 'list-note';
  msg.textContent = text;
  return msg;
}

function toggleEdit(id) {
  if (currentEditingId === id) {
    cancelEdit(id);
  } else {
    if (currentEditingId !== null) cancelEdit(currentEditingId);
    currentEditingId = id;
    
    const card = findCard(id);
    const session = getSessions().find(s => s.id === id);
    if (!card || !session) {
      currentEditingId = null;
      return;
    }

    // Built fresh on every open, so a cancelled edit never leaves stale state behind.
    const panel = buildEditPanel(session);
    card.appendChild(panel);
    panel.querySelector('.input').focus();

    // Load open tabs for adding
    populateAddTabs(id);
  }
}

function findCard(id) {
  return document.querySelector(`.session-card[data-id="${CSS.escape(id)}"]`);
}

function cancelEdit(id) {
  if (currentEditingId !== id) return;
  currentEditingId = null;

  const panel = findCard(id)?.querySelector('.edit-panel');
  if (panel) panel.remove();
}

function saveEdit(id, skipDuplicateCheck = false) {
  if (isOperationInProgress) return;
  
  const card = findCard(id);
  if (!card) return;
  
  const panel = card.querySelector('.edit-panel');
  if (!panel) return;
  
  const nameInput = panel.querySelector('.input');
  const existingChecks = panel.querySelectorAll('.edit-checklist:not(.add-tabs-checklist) .check-item input[type="checkbox"]');
  const addChecks = panel.querySelectorAll('.add-tabs-checklist .check-item input[type="checkbox"]:checked');
  
  const sessions = getSessions();
  const session = sessions.find(s => s.id === id);
  
  if (!session) {
    showErrorToast('Session not found');
    return;
  }
  
  const newName = nameInput.value.trim();
  
  // Validate name
  if (!newName) {
    showErrorToast('Session name cannot be empty');
    return;
  }
  
 if (!skipDuplicateCheck && findDuplicateSession(newName, id)) {
    showModal('A session with this name already exists. Save anyway?', newName, 'Save', () => saveEdit(id, true));
    return;
  }
  
  const newTabs = [];
  
  // Collect kept existing tabs
  existingChecks.forEach(cb => {
    if (cb.checked) {
      const idx = parseInt(cb.dataset.i);
      if (idx < session.tabs.length) {
        newTabs.push(session.tabs[idx]);
      }
    }
  });
  
  // Collect newly added tabs
  addChecks.forEach(cb => {
    newTabs.push({
      url: cb.dataset.addUrl,
      title: cb.dataset.addTitle || '',
      favIconUrl: cb.dataset.addFavicon || ''
    });
  });
  
  if (newTabs.length === 0) {
    // A session with no tabs can't exist, so make the deletion explicit.
    deleteSession(session, 'No tabs selected. Delete this session?');
    return;
  }
  
  session.name = newName;
  session.tabs = newTabs;
  session.savedAt = Date.now();
  
  if (saveSessions(sessions)) {
    currentEditingId = null;
    renderSessionList();
    showSuccessToast('Session updated successfully');
  } else {
    showErrorToast('Failed to update session');
  }
}

// ─── Session Actions with Improved Error Handling ─────────────────────────────

async function restoreSession(session) {
  if (isOperationInProgress) return;
  
  if (!session.tabs || session.tabs.length === 0) {
    showErrorToast('No tabs to restore');
    return;
  }
  
  setLoadingState(true, 'restore');
  
  try {
    let restoredCount = 0;
    
    for (const tab of session.tabs) {
      if (tab.url && isValidUrl(tab.url)) {
        await createTab({ url: tab.url, active: false });
        restoredCount++;
      }
    }
    
    if (restoredCount > 0) {
      showSuccessToast(`Restored ${restoredCount} tab${restoredCount !== 1 ? 's' : ''}`);
    } else {
      showErrorToast('No valid tabs to restore');
    }
    
  } catch (error) {
    console.error('Error restoring session:', error);
    showErrorToast('Failed to restore session');
  } finally {
    setLoadingState(false);
  }
}

async function closeMatchingTabs(session) {
  if (isOperationInProgress) return;
  
  const urls = new Set(session.tabs.map(t => t.url));
  const tabs = await getCurrentTabs();
  
  const newTabUrls = new Set(['chrome://newtab/', '', 'about:newtab', 'about:blank']);
  const ids = tabs
    .filter(t => urls.has(t.url) && !newTabUrls.has(t.url))
    .map(t => t.id)
    .filter(id => id !== chrome.tabs.TAB_ID_NONE);
  
  if (ids.length === 0) {
    showWarningToast('No matching open tabs found');
    return;
  }
  
  showModal(
    `Close ${ids.length} open tab${ids.length !== 1 ? 's' : ''} matching this session?`,
    session.name,
    'Close',
    async () => {
      const closed = await closeTabIds(ids);
      if (closed.length) showSuccessToast(closedMessage(closed.length));
    },
    true
  );
}

function deleteSession(session, title = 'Delete session?') {
  showModal(
    title,
    session.name,
    'Delete',
    () => {
      const sessions = getSessions();
      const filtered = sessions.filter(s => s.id !== session.id);
      
      if (saveSessions(filtered)) {
        if (currentEditingId === session.id) currentEditingId = null;
        renderSessionList();
        showSuccessToast('Session deleted');
      } else {
        showErrorToast('Failed to delete session');
      }
    },
    true
  );
}

// ─── Import/Export UI Setup ───────────────────────────────────────────────────

function setupImportExport() {
  const header = document.querySelector('.header');
  if (!header) return;
  
  const exportBtn = iconButton('download', 'Export sessions', 'Export all sessions', exportSessions);
  exportBtn.classList.add('header-export');
  
  const importBtn = iconButton('upload', 'Import sessions', 'Import sessions from file', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      if (e.target.files[0]) {
        importSessions(e.target.files[0]).catch(() => {}); // errors already shown as a toast
      }
    };
    input.click();
  });
  importBtn.classList.add('header-import');
  
  header.append(exportBtn, importBtn);
}

// ─── Accessibility Enhancements ───────────────────────────────────────────────

function setupAccessibility() {
  // Add keyboard navigation for session cards
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideModal();
      hideSaveFlow();
      if (currentEditingId !== null) {
        cancelEdit(currentEditingId);
      }
    }
  });

}

// ─── Initialize ─────────────────────────────────────────────────────────────

function init() {
  migrateStorage();
  
  // Static icons in popup.html
  document.querySelectorAll('[data-icon]').forEach(el => el.prepend(icon(el.dataset.icon)));
  
  // Setup UI components
  setupImportExport();
  setupAccessibility();
  
  // Setup event listeners
  document.getElementById('closeAllBtn').addEventListener('click', handleCloseAll);
  document.getElementById('saveBtn').addEventListener('click', showSaveFlow);
  document.getElementById('saveNameCancelBtn').addEventListener('click', hideSaveFlow);
  document.getElementById('saveNameConfirmBtn').addEventListener('click', confirmSaveName);
  
  document.getElementById('saveNameInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') confirmSaveName();
    if (e.key === 'Escape') hideSaveFlow();
  });
  
  document.getElementById('saveChecklistCancelBtn').addEventListener('click', hideSaveFlow);
  document.getElementById('saveChecklistBtn').addEventListener('click', confirmSaveChecklist);
  
  document.getElementById('modalCancelBtn').addEventListener('click', hideModal);
  document.getElementById('modalConfirmBtn').addEventListener('click', () => {
    const action = pendingConfirm;
    hideModal();
    if (action) action();
  });
  
  const modal = document.getElementById('modal');
  if (modal) {
    modal.addEventListener('click', e => {
      if (e.target === e.currentTarget) hideModal();
    });
    
    // Trap focus in modal
    modal.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const focusable = [...modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter(el => !el.disabled);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }
  
  // Render initial state
  renderSessionList();
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}