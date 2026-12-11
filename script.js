//TEMP Reformated with Shift Option F
//TEMP Changed theme-color light mode from a white to yellow

// ===== ICONS (utility) =====
window.Vault = window.Vault || {};
Vault.icons = {
    bulb: '<path d="M9 18h6m-5 4h4M8.1 14.5A6 6 0 1 1 16 14.5c-1 .8-1 1.5-1 2.5H9c0-1 0-1.7-.9-2.5Z"/>',
    home: '<path d="m3 10 9-7 9 7v10H3zM9 20v-6h6v6"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10H3Z"/>', archive: '<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v12h14V8m-9 4h4"/>', settings: '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>', active: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>', paused: '<circle cx="12" cy="12" r="9"/><path d="M10 8v8m4-8v8"/>', completed: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', chevron: '<path d="m9 18 6-6-6-6"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 17 5-5 4 4 3-3 6 6"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', restore: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/>', edit: '<path d="m4 16 12-12 4 4L8 20H4zm10-10 4 4"/>', download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>', upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>', arrow: '<path d="M19 12H5m7-7-7 7 7 7"/>', dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>'
};
Vault.icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Vault.icons[name] || ''}</svg>`;
Vault.hydrateIcons = (root = document) => root.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = Vault.icon(el.dataset.icon));

;

// ===== STORAGE (utility) =====
(() => {
    const V = Vault, KEY = 'idea-vault.v1';
    const defaults = { activeLimit: 2, completedDays: 7, untouchedDays: 14, theme: "light" };
    const empty = () => ({ version: 1, ideas: [], projects: [], settings: { ...defaults } });
    const statuses = ['backlog', 'active', 'paused', 'completed'];
    const str = (v) => typeof v === 'string' ? v : '';
    const date = (v, fallback) => Number.isFinite(v) && v >= 0 ? v : fallback;
    const id = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const integer = (v, d, max) => Number.isInteger(v) && v >= 1 && v <= max ? v : d;
    function normalize(raw) {
        if (!raw || raw.version !== 1 || !Array.isArray(raw.ideas) || !Array.isArray(raw.projects)) throw Error('This is not a supported Idea Vault backup.');
        const now = Date.now(), unique = new Set();
        const ident = v => { let k = str(v); if (!k || unique.has(k)) k = id(); unique.add(k); return k; };
        const projects = raw.projects.filter(p => p && typeof p === 'object').map(p => ({ id: ident(p.id), title: str(p.title) || 'Untitled project', description: str(p.description), createdAt: date(p.createdAt, now), updatedAt: date(p.updatedAt, now), completed: !!p.completed, archivedAt: p.archivedAt == null ? null : date(p.archivedAt, now) }));
        const projectIds = new Set(projects.map(p => p.id));
        const ideas = raw.ideas.filter(i => i && typeof i === 'object').map(i => ({ id: ident(i.id), title: str(i.title) || 'Untitled idea', subtitle: str(i.subtitle), category: str(i.category), description: str(i.description), priority: ['low', 'medium', 'high'].includes(i.priority) ? i.priority : 'medium', status: statuses.includes(i.status) ? i.status : 'backlog', projectId: projectIds.has(i.projectId) ? i.projectId : '', createdAt: date(i.createdAt, now), updatedAt: date(i.updatedAt, now), statusAt: date(i.statusAt, now), archiveClock: date(i.archiveClock, date(i.updatedAt, now)), archivedAt: i.archivedAt == null ? null : date(i.archivedAt, now), archiveReason: str(i.archiveReason), images: Array.isArray(i.images) ? i.images.filter(x => x && typeof x.src === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(x.src)).map(x => ({ id: str(x.id) || id(), src: x.src, name: str(x.name) })) : [] }));
        const s = raw.settings || {};
        return { version: 1, ideas, projects, settings: { activeLimit: integer(s.activeLimit, defaults.activeLimit, 999), completedDays: integer(s.completedDays, defaults.completedDays, 3650), untouchedDays: integer(s.untouchedDays, defaults.untouchedDays, 3650), theme: ["light", "dark", "system"].includes(s.theme) ? s.theme : defaults.theme } };
    }
    let state = empty(), loadError = '', writeBlocked = false;
    try { const saved = localStorage.getItem(KEY); if (saved) state = normalize(JSON.parse(saved)); } catch (e) { loadError = 'Saved data could not be read. Export a backup or import a valid backup before continuing.'; writeBlocked = true; }
    V.store = { get: () => state, id, defaults, loadError, normalize, commit(mutator, { replace = false } = {}) { if (writeBlocked && !replace) throw Error('Storage is unavailable or unreadable. Import a valid backup to recover.'); const next = JSON.parse(JSON.stringify(state)); const result = mutator(next); const data = replace ? normalize(result) : next; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { throw Error('Could not save. Browser storage may be full or unavailable. Export a backup or remove large images and try again.'); } state = data; writeBlocked = false; return data; }, export() { const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = `idea-vault-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }, import(raw) { return this.commit(() => raw, { replace: true }); } };
})();

;

// ===== APPEARANCE (utility) =====
Vault.systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
Vault.applyTheme = () => {
    const preference = Vault.store.get().settings.theme || 'light';
    const dark = preference === 'dark' || (preference === 'system' && Vault.systemTheme.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#e8bb42' : '#f7f8fa');
};
Vault.systemTheme.addEventListener('change', Vault.applyTheme);
Vault.applyTheme();

// ===== NOTIFICATIONS (utility) =====
Vault.notify = (message, type = 'info') => { const root = document.getElementById('notifications'); const item = document.createElement('div'); item.className = `toast ${type}`; const text = document.createElement('span'); text.textContent = message; const close = document.createElement('button'); close.className = 'icon-button'; close.setAttribute('aria-label', 'Dismiss notification'); close.innerHTML = Vault.icon('close'); close.onclick = () => item.remove(); item.append(text, close); root.append(item); while (root.children.length > 2) root.firstElementChild.remove(); if (type !== 'error') setTimeout(() => item.remove(), 4500); };
Vault.safe = (fn) => { try { return fn(); } catch (e) { Vault.notify(e.message || 'Something went wrong.', 'error'); return false; } };

;

// ===== ARCHIVE (utility) =====
(() => {
    const V = Vault, DAY = 86400000;
    V.archiveDue = (now = Date.now()) => { const { ideas, settings } = V.store.get(); const due = ideas.filter(i => !i.archivedAt && ((i.status === 'completed' && now - i.archiveClock >= settings.completedDays * DAY) || (i.status === 'backlog' && now - i.archiveClock >= settings.untouchedDays * DAY))); if (!due.length) return 0; const ids = new Set(due.map(i => i.id)); V.store.commit(s => s.ideas.forEach(i => { if (ids.has(i.id)) { i.archivedAt = now; i.archiveReason = i.status === 'completed' ? 'Completed retention' : 'Not started retention'; } })); return due.length; };
    V.checkArchive = () => { const n = V.safe(() => V.archiveDue()); if (n) { V.notify(`${n} idea${n === 1 ? '' : 's'} moved to Archive.`); V.render?.(); } return n; };
    V.activeCount = (s = V.store.get()) => s.ideas.filter(i => !i.archivedAt && i.status === 'active').length;
    V.ensureActive = (s, i) => { if (i.status === 'active' && !i.archivedAt && s.ideas.filter(x => x.id !== i.id && !x.archivedAt && x.status === 'active').length >= s.settings.activeLimit) throw Error('Active idea limit reached. Pause or complete an idea, or change your limit in Settings.'); };
})();

;

// ===== UI (utility) =====
(() => {
    const V = Vault;
    V.esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    V.statuses = { backlog: { label: 'Not started', icon: 'bulb' }, active: { label: 'In progress', icon: 'active' }, paused: { label: 'Paused', icon: 'paused' }, completed: { label: 'Completed', icon: 'completed' } };
    V.date = n => new Date(n).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    V.plain = html => { const t = document.createElement('template'); t.innerHTML = html || ''; t.content.querySelectorAll('script,style').forEach(n => n.remove()); return t.content.textContent || ''; };
    V.visibleIdeas = () => V.store.get().ideas.filter(i => !i.archivedAt);
    V.sortIdeas = ideas => [...ideas].sort((a, b) => b.updatedAt - a.updatedAt);
    V.modal = document.getElementById('modal'); V.modalContent = document.getElementById('modal-content');
    V.openModal = (html, wide = false) => { V.modal.classList.toggle('wide', wide); V.modalContent.innerHTML = html; if (!V.modal.open) { document.getElementById('notifications').replaceChildren(); V.modal.showModal(); } V.modal.append(document.getElementById('notifications')); };
    V.closeModal = () => { document.getElementById('notifications').replaceChildren(); document.body.append(document.getElementById('notifications')); V.modal.close(); V.modalContent.innerHTML = ''; V.editorDirty = false; };
    V.modalHeader = (title, desc = '') => `<div class="modal-header"><div><h2>${V.esc(title)}</h2>${desc ? `<p>${V.esc(desc)}</p>` : ''}</div><button type="button" class="icon-button" aria-label="Close dialog" data-action="close-modal">${V.icon('close')}</button></div>`;
    V.requestClose = () => { if (V.editorDirty && !confirm('Discard unsaved changes?')) return; V.closeModal(); };
    V.modal.addEventListener('cancel', e => { e.preventDefault(); V.requestClose(); });
    V.modal.addEventListener('click', e => { if (e.target === V.modal) { const r = V.modal.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) V.requestClose(); } });
})();

;

// ===== EDITOR (utility) =====
(() => {
    const V = Vault;
    // Only allow formatting elements we support. Never preserve scripts, styles or attributes from pasted/imported HTML.
    V.cleanHtml = html => { const t = document.createElement('template'); t.innerHTML = html || ''; const allowed = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'P', 'DIV', 'BR', 'H2', 'H3', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'CODE', 'TABLE', 'TBODY', 'THEAD', 'TR', 'TD', 'TH']); const blocked = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'IMG', 'LINK', 'META', 'FORM', 'INPUT', 'BUTTON']); function clean(parent) { for (const n of [...parent.childNodes]) { if (n.nodeType === Node.COMMENT_NODE) { n.remove(); continue; } if (n.nodeType !== Node.ELEMENT_NODE) continue; if (blocked.has(n.tagName)) { n.remove(); continue; } clean(n); if (!allowed.has(n.tagName)) { n.replaceWith(...n.childNodes); continue; } for (const a of [...n.attributes]) n.removeAttribute(a.name); } } clean(t.content); return t.innerHTML; };
    function compress(file) { return new Promise((resolve, reject) => { if (!/^image\/(png|jpeg|webp|gif|bmp|avif)$/.test(file.type)) return reject(Error('Choose a PNG, JPEG, WebP, GIF, BMP or AVIF image.')); if (file.size > 30 * 1024 * 1024) return reject(Error('Choose an image smaller than 30 MB.')); const url = URL.createObjectURL(file), img = new Image(); img.onload = () => { try { const scale = Math.min(1, 1400 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * scale)); c.height = Math.max(1, Math.round(img.height * scale)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); resolve({ id: V.store.id(), src: c.toDataURL('image/webp', 0.78), name: file.name }); } catch (e) { reject(Error('This image could not be processed.')); } finally { URL.revokeObjectURL(url); } }; img.onerror = () => { URL.revokeObjectURL(url); reject(Error('Could not open this image.')); }; img.src = url; }); }
    V.openEditor = (id = '', projectId = '') => {
        const s = V.store.get(), original = s.ideas.find(i => i.id === id); if (id && !original) return; const now = Date.now(); const draft = original ? JSON.parse(JSON.stringify(original)) : { id: V.store.id(), title: '', subtitle: '', category: '', description: '', status: 'backlog', priority: 'medium', projectId, createdAt: now, updatedAt: now, statusAt: now, archiveClock: now, archivedAt: null, archiveReason: '', images: [] };
        const archived = !!draft.archivedAt, projects = s.projects.filter(p => !p.archivedAt || p.id === draft.projectId), categories = [...new Set(s.ideas.map(i => i.category).filter(Boolean))].sort();
        V.openModal(`${V.modalHeader(original ? 'Idea document' : 'New idea', archived ? 'Archived idea · Restore to make it visible again.' : 'Give your idea a place to live.')}<form id="idea-form" class="editor-form"><div class="document"><label class="sr-only" for="idea-title">Heading</label><input class="document-title" id="idea-title" name="title" placeholder="Idea heading" value="${V.esc(draft.title)}" required maxlength="180"><label class="sr-only" for="idea-subtitle">Subheading</label><input class="document-subtitle" id="idea-subtitle" name="subtitle" placeholder="Add a subheading..." value="${V.esc(draft.subtitle)}" maxlength="300"><div class="fields-grid"><label>Category<input name="category" list="categories" placeholder="e.g. Business" value="${V.esc(draft.category)}" maxlength="80"><datalist id="categories">${categories.map(c => `<option value="${V.esc(c)}">`).join('')}</datalist></label><label>Status<select name="status">${Object.entries(V.statuses).map(([k, v]) => `<option value="${k}" ${draft.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label><label>Project<select name="projectId"><option value="">No project</option>${projects.map(p => `<option value="${V.esc(p.id)}" ${p.id === draft.projectId ? 'selected' : ''}>${V.esc(p.title)}${p.archivedAt ? ' (archived)' : ''}</option>`).join('')}</select></label><label>Priority<select name="priority">${['low', 'medium', 'high'].map(p => `<option value="${p}" ${draft.priority === p ? 'selected' : ''}>${p[0].toUpperCase() + p.slice(1)}</option>`).join('')}</select></label></div><div class="description-label">Description</div><div class="editor-frame"><div class="toolbar" role="toolbar" aria-label="Text formatting"><button type="button" data-format="bold" title="Bold"><b>B</b></button><button type="button" data-format="italic" title="Italic"><i>I</i></button><button type="button" data-format="underline" title="Underline"><u>U</u></button><span class="tool-divider"></span><button type="button" data-format="formatBlock" data-value="h2" title="Heading">H2</button><button type="button" data-format="formatBlock" data-value="p" title="Paragraph">¶</button><button type="button" data-format="insertUnorderedList" title="Bullet list">${V.icon('list')}</button><button type="button" data-format="insertOrderedList" title="Numbered list">1.</button><button type="button" id="insert-table" title="Insert a 3×3 table">▦</button></div><div id="description-editor" contenteditable="true" role="textbox" aria-label="Description" aria-multiline="true" data-placeholder="Write your thoughts, plans, links, and other details here...">${V.cleanHtml(draft.description)}</div></div><div class="attachment-header"><div><strong>Images</strong><small>Reference pictures, sketches or screenshots.</small></div><label class="button secondary small upload-label">${V.icon('image')} Add images<input id="image-upload" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif" multiple hidden></label></div><div id="attachment-grid" class="attachment-grid"></div></div><div class="modal-footer"><div class="footer-left">${original && !archived ? `<button type="button" class="button ghost" id="archive-current">${V.icon('archive')} Archive</button>` : ''}${archived ? `<button type="button" class="button secondary" id="restore-current">${V.icon('restore')} Restore</button>` : ''}</div><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button type="submit" class="button primary">Save idea</button></div></form>`, true);
        V.editorDirty = false; const form = document.getElementById('idea-form'), editor = document.getElementById('description-editor'), grid = document.getElementById('attachment-grid'), upload = document.getElementById('image-upload'); let busy = false, selection = null;
        function showImages() { grid.innerHTML = draft.images.length ? draft.images.map(x => `<figure class="attachment"><img src="${V.esc(x.src)}" alt="${V.esc(x.name || 'Attached image')}"><figcaption>${V.esc(x.name || 'Image')}</figcaption><button type="button" class="image-remove icon-button" data-remove-image="${V.esc(x.id)}" aria-label="Remove image">${V.icon('close')}</button></figure>`).join('') : '<p class="muted small-text">No images attached.</p>'; }
        showImages(); form.addEventListener('input', () => V.editorDirty = true); form.addEventListener('change', () => V.editorDirty = true); grid.onclick = e => { const b = e.target.closest('[data-remove-image]'); if (b) { draft.images = draft.images.filter(x => x.id !== b.dataset.removeImage); V.editorDirty = true; showImages(); } };
        upload.onchange = async () => { if (busy) return; busy = true; try { for (const f of upload.files) { try { draft.images.push(await compress(f)); V.editorDirty = true; } catch (e) { V.notify(e.message, 'error'); } } showImages(); } finally { busy = false; upload.value = ''; } };
        editor.addEventListener('paste', e => { e.preventDefault(); const text = e.clipboardData.getData('text/plain'); if (text) document.execCommand('insertText', false, text); const pics = [...e.clipboardData.files].filter(f => f.type.startsWith('image/')); if (pics.length) { busy = true; Promise.allSettled(pics.map(compress)).then(results => { results.forEach(r => { if (r.status === 'fulfilled') draft.images.push(r.value); else V.notify(r.reason.message, 'error'); }); showImages(); V.editorDirty = true; busy = false; }); } V.editorDirty = true; });
        editor.addEventListener('drop', e => e.preventDefault());
        const saveSelection = () => { const sel = window.getSelection(); if (sel.rangeCount && editor.contains(sel.anchorNode)) selection = sel.getRangeAt(0).cloneRange(); }; editor.addEventListener('keyup', saveSelection); editor.addEventListener('mouseup', saveSelection); editor.addEventListener('focusout', saveSelection);
        const focusEditor = () => { editor.focus(); if (selection) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(selection); } };
        form.querySelectorAll('[data-format]').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => { focusEditor(); document.execCommand(b.dataset.format, false, b.dataset.value || null); saveSelection(); V.editorDirty = true; }; }); const table = form.querySelector('#insert-table'); table.onmousedown = e => e.preventDefault(); table.onclick = () => { focusEditor(); document.execCommand('insertHTML', false, '<table><tbody><tr><th>Heading</th><th>Heading</th><th>Heading</th></tr><tr><td> </td><td> </td><td> </td></tr><tr><td> </td><td> </td><td> </td></tr></tbody></table><p><br></p>'); V.editorDirty = true; };
        form.onsubmit = e => {
            e.preventDefault(); if (busy) return V.notify('Images are still being processed.'); const fields = Object.fromEntries(new FormData(form)); const title = fields.title.trim(); if (!title) { document.getElementById('idea-title').focus(); return V.notify('Enter a heading for your idea.', 'error'); } const time = Date.now(), statusChanged = fields.status !== draft.status; const next = { ...draft, ...fields, title, subtitle: fields.subtitle.trim(), category: fields.category.trim(), description: V.cleanHtml(editor.innerHTML), updatedAt: time }; delete next['']; if (statusChanged) { next.statusAt = time; next.archiveClock = time; } else if (next.status === 'backlog' && (!original || V.editorDirty)) next.archiveClock = time; if (!original) { next.createdAt = time; next.statusAt = time; next.archiveClock = time; }
            const ok = V.safe(() => { V.store.commit(state => { if (!original || original.status !== 'active' || original.archivedAt) V.ensureActive(state, next); const index = state.ideas.findIndex(i => i.id === next.id); if (index >= 0) state.ideas[index] = next; else state.ideas.push(next); }); return true; }); if (ok) { V.closeModal(); V.render(); V.notify(original ? 'Idea saved.' : 'New idea captured.', 'success'); }
        };
        const arc = document.getElementById('archive-current'); if (arc) arc.onclick = () => { if (V.editorDirty && !confirm('Archive this idea and discard unsaved changes?')) return; V.archiveIdea(id); }; const restore = document.getElementById('restore-current'); if (restore) restore.onclick = () => { if (V.editorDirty && !confirm('Restore this idea and discard unsaved changes?')) return; V.restoreIdea(id); };
        if (!original) document.getElementById('idea-title').focus();
    };
})();

;
// ===== PAGE COMPONENTS (shared rendering functions) =====
// Page layouts and card markup live in index.html.
(() => {
    const V = Vault;
    const byId = id => document.getElementById(id);
    const clone = id => byId(id).content.firstElementChild.cloneNode(true);
    const field = (card, name) => card.querySelector(`[data-field="${name}"]`);

    // Populate an existing status badge with its icon, color and label.
    function setStatus(badge, status, icon, label) {
        badge.className = `status-chip ${status}`;
        badge.querySelector('[data-status-icon], [data-icon]').innerHTML = V.icon(icon);
        badge.querySelector('[data-status-label]').textContent = label;
    }

    // Clone one HTML idea card, then fill it with the saved idea's data.
    V.ideaCard = (idea, { archived = false, showStatus = false } = {}) => {
        const card = clone('idea-card-template');
        const project = V.store.get().projects.find(p => p.id === idea.projectId);
        field(card, 'title').textContent = idea.title;
        card.querySelector('[data-action="open-idea"]').dataset.id = idea.id;

        const status = field(card, 'status');
        status.hidden = !showStatus;
        if (showStatus) {
            const info = V.statuses[idea.status];
            setStatus(status, idea.status, info.icon, info.label);
        }

        // Keep the original separator styling; textContent prevents HTML injection.
        const meta = [
            idea.category || 'Uncategorized',
            project && !project.archivedAt ? project.title : '',
            idea.priority === 'high' ? 'High priority' : ''
        ].filter(Boolean);
        const metaNode = field(card, 'meta');
        meta.forEach((text, index) => {
            if (index) {
                const separator = document.createElement('span');
                separator.textContent = '·';
                metaNode.append(' ', separator, ' ');
            }
            metaNode.append(text);
        });

        const preview = idea.subtitle || V.plain(idea.description).trim().slice(0, 130);
        field(card, 'preview').textContent = preview;
        field(card, 'preview').hidden = !preview;

        const images = field(card, 'images');
        images.hidden = !idea.images.length;
        images.querySelector('[data-image-count]').textContent = idea.images.length;

        if (archived) {
            const info = field(card, 'archive-info');
            info.hidden = false;
            info.textContent = `Archived ${V.date(idea.archivedAt)} · ${idea.archiveReason || 'Manual'}`;
            card.querySelector('.row-actions').hidden = false;
            const restore = card.querySelector('[data-action="restore-idea"]');
            const remove = card.querySelector('[data-action="delete-idea"]');
            restore.dataset.id = remove.dataset.id = idea.id;
            restore.setAttribute('aria-label', `Restore ${idea.title}`);
            remove.setAttribute('aria-label', `Delete ${idea.title} permanently`);
        }
        return card;
    };

    // Clone one HTML project card, then fill it with the project data.
    V.projectCard = (project, archived = false) => {
        const card = clone('project-card-template');
        const count = V.store.get().ideas.filter(i => i.projectId === project.id && !i.archivedAt).length;
        card.querySelector('[data-action="open-project"]').dataset.id = project.id;
        field(card, 'title').textContent = project.title;
        field(card, 'summary').textContent = `${count} visible idea${count === 1 ? '' : 's'} · ${project.completed ? 'Completed' : 'Open'}`;
        field(card, 'description').textContent = project.description;
        field(card, 'description').hidden = !project.description;
        if (archived) {
            card.querySelector('.row-actions').hidden = false;
            card.querySelector('[data-action="restore-project"]').dataset.id = project.id;
            card.querySelector('[data-action="delete-project"]').dataset.id = project.id;
        }
        return card;
    };

    // Refresh a list without replacing its surrounding page or empty-state HTML.
    V.fillList = (root, items, makeCard) => {
        const list = root.querySelector('[data-list]');
        const empty = root.querySelector('[data-empty]');
        list.replaceChildren(...items.map(makeCard));
        list.hidden = items.length === 0;
        empty.hidden = items.length !== 0;
        const count = root.querySelector('[data-count]');
        if (count) count.textContent = items.length;
    };
    V.setStatus = setStatus;
})();

// ===== HOME (screen) =====
Vault.home = () => {
    const V = Vault;
    const ideas = V.visibleIdeas();
    const { settings } = V.store.get();
    const groups = Object.fromEntries(
        Object.keys(V.statuses).map(status => [status, ideas.filter(i => i.status === status)])
    );
    const counts = {
        all: ideas.filter(i => i.status !== 'completed').length,
        active: groups.active.length,
        paused: groups.paused.length,
        completed: groups.completed.length
    };

    // Dashboard statistics and retention settings.
    document.querySelectorAll('#home .stat-card').forEach(card => {
        card.querySelector('.stat-value').textContent = counts[card.dataset.filter];
    });
    document.getElementById('home-active-limit').textContent = settings.activeLimit;
    document.getElementById('home-capacity').textContent = `${groups.active.length} / ${settings.activeLimit} active`;
    document.getElementById('home-completed-days').textContent = settings.completedDays;

    // Fill each permanent status section with its matching ideas.
    document.querySelectorAll('#home [data-home-group]').forEach(section => {
        const items = V.sortIdeas(groups[section.dataset.homeGroup]);
        V.fillList(section, items, idea => V.ideaCard(idea));
    });
};

// ===== IDEAS (screen) =====
(() => {
    const V = Vault;
    V.ideaFilters = { status: 'all', search: '', category: '', sort: 'recent' };

    V.ideaResults = () => {
        const f = V.ideaFilters;
        const q = f.search.trim().toLowerCase();
        let items = V.visibleIdeas().filter(i =>
            (f.status === 'all' ? i.status !== 'completed' : f.status === 'every' || i.status === f.status)
            && (!f.category || i.category === f.category)
            && (!q || [i.title, i.subtitle, i.category, V.plain(i.description),
                V.store.get().projects.find(p => p.id === i.projectId)?.title || '']
                .join(' ').toLowerCase().includes(q))
        );
        if (f.sort === 'title') items.sort((a, b) => a.title.localeCompare(b.title));
        else if (f.sort === 'oldest') items.sort((a, b) => a.createdAt - b.createdAt);
        else if (f.sort === 'priority') {
            const ranks = { high: 0, medium: 1, low: 2 };
            items.sort((a, b) => ranks[a.priority] - ranks[b.priority] || b.updatedAt - a.updatedAt);
        } else items = V.sortIdeas(items);

        document.getElementById('idea-result-count').textContent = `${items.length} idea${items.length === 1 ? '' : 's'}`;
        V.fillList(document.getElementById('idea-results'), items, idea => V.ideaCard(idea, { showStatus: true }));
    };

    V.ideas = () => {
        const f = V.ideaFilters;
        const cats = [...new Set(V.visibleIdeas().map(i => i.category).filter(Boolean))].sort();
        document.getElementById('idea-search').value = f.search;
        document.querySelectorAll('#ideas .filter-tab').forEach(tab => {
            const selected = tab.dataset.filter === f.status;
            tab.classList.toggle('selected', selected);
            tab.setAttribute('aria-pressed', String(selected));
        });
        const category = document.getElementById('category-filter');
        // The first option is static HTML; only saved categories are created here.
        while (category.options.length > 1) category.remove(1);
        cats.forEach(c => category.add(new Option(c, c)));
        category.value = cats.includes(f.category) ? f.category : '';
        document.getElementById('sort-filter').value = f.sort;
        V.ideaResults();
    };

    // These controls stay in the DOM, so their event handlers only need binding once.
    V.bindIdeas = () => {
        document.getElementById('idea-search').oninput = e => {
            V.ideaFilters.search = e.target.value;
            V.ideaResults();
        };
        document.getElementById('category-filter').onchange = e => {
            V.ideaFilters.category = e.target.value;
            V.ideaResults();
        };
        document.getElementById('sort-filter').onchange = e => {
            V.ideaFilters.sort = e.target.value;
            V.ideaResults();
        };
    };
})();

// ===== PROJECTS (screen) =====
(() => {
    const V = Vault;
    V.selectedProject = '';

    V.projects = () => {
        const s = V.store.get();
        const p = s.projects.find(p => p.id === V.selectedProject);
        const overview = document.getElementById('project-overview');
        const detail = document.getElementById('project-detail');
        overview.hidden = !!p;
        detail.hidden = !p;

        if (!p) {
            const projects = s.projects.filter(p => !p.archivedAt).sort((a, b) => b.updatedAt - a.updatedAt);
            V.fillList(overview, projects, project => V.projectCard(project));
            return;
        }

        // Populate the selected project's permanent detail view.
        const ideas = V.sortIdeas(s.ideas.filter(i => i.projectId === p.id && !i.archivedAt));
        document.getElementById('project-detail-eyebrow').textContent = p.archivedAt ? 'ARCHIVED PROJECT' : 'PROJECT COLLECTION';
        document.getElementById('project-detail-title').textContent = p.title;
        document.getElementById('project-detail-description').textContent = p.description || 'A collection of related ideas.';
        document.getElementById('edit-project-button').dataset.id = p.id;
        V.setStatus(document.getElementById('project-detail-status'),
            p.completed ? 'completed' : 'active',
            p.completed ? 'completed' : 'folder',
            p.completed ? 'Completed' : 'Open project');
        document.getElementById('project-visible-count').textContent = `${ideas.length} visible ideas`;
        document.getElementById('project-archived-count').textContent = `${s.ideas.filter(i => i.projectId === p.id && i.archivedAt).length} archived ideas`;
        const newIdea = document.getElementById('new-project-idea-button');
        newIdea.hidden = !!p.archivedAt;
        newIdea.dataset.id = p.id;
        V.fillList(detail, ideas, idea => V.ideaCard(idea, { showStatus: true }));
    };

    // Project editor dialog is intentionally unchanged in this refactor.
    V.openProjectEditor = (id = '') => { const p = V.store.get().projects.find(p => p.id === id); V.openModal(`${V.modalHeader(p ? 'Edit project' : 'New project', 'Group related ideas in a shared collection.')}<form id="project-form" class="simple-form"><label>Project heading<input name="title" value="${V.esc(p?.title || '')}" required maxlength="180" placeholder="Project name"></label><label>Description<textarea name="description" rows="4" placeholder="What connects these ideas?">${V.esc(p?.description || '')}</textarea></label><label>Status<select name="completed"><option value="false" ${!p?.completed ? 'selected' : ''}>Open</option><option value="true" ${p?.completed ? 'selected' : ''}>Completed</option></select></label><p class="muted small-text">Project status is independent of the ideas inside it. Archiving a project keeps its individual ideas in their current locations.</p><div class="modal-footer"><div class="footer-left">${p && !p.archivedAt && p.completed ? `<button type="button" class="button ghost" data-action="archive-project" data-id="${V.esc(p.id)}">${V.icon('archive')} Archive</button>` : ''}${p?.archivedAt ? `<button type="button" class="button secondary" data-action="restore-project" data-id="${V.esc(p.id)}">${V.icon('restore')} Restore</button>` : ''}</div><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button type="submit" class="button primary">Save project</button></div></form>`); V.editorDirty = false; const form = document.getElementById('project-form'); form.oninput = () => V.editorDirty = true; form.onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(form)); if (!f.title.trim()) return V.notify('Enter a project heading.', 'error'); const now = Date.now(), next = { id: p?.id || V.store.id(), title: f.title.trim(), description: f.description.trim(), completed: f.completed === 'true', createdAt: p?.createdAt || now, updatedAt: now, archivedAt: p?.archivedAt || null }; if (V.safe(() => { V.store.commit(s => { const i = s.projects.findIndex(x => x.id === next.id); if (i < 0) s.projects.push(next); else s.projects[i] = next; }); return true; })) { V.closeModal(); V.selectedProject = next.id; V.navigate('projects'); V.notify('Project saved.', 'success'); } }; };
})();

// ===== ARCHIVE (screen) =====
(() => {
    const V = Vault;
    V.archiveSearch = '';

    V.archiveResults = () => {
        const q = V.archiveSearch.toLowerCase().trim();
        const s = V.store.get();
        const ideas = s.ideas.filter(i => i.archivedAt && (!q ||
            [i.title, i.subtitle, i.category, V.plain(i.description)].join(' ').toLowerCase().includes(q)))
            .sort((a, b) => b.archivedAt - a.archivedAt);
        const projects = s.projects.filter(p => p.archivedAt && (!q ||
            [p.title, p.description].join(' ').toLowerCase().includes(q)));
        V.fillList(document.getElementById('archived-ideas'), ideas,
            idea => V.ideaCard(idea, { archived: true, showStatus: true }));
        V.fillList(document.getElementById('archived-projects'), projects,
            project => V.projectCard(project, true));
    };

    V.archive = () => {
        const s = V.store.get().settings;
        document.getElementById('archive-completed-days').textContent = s.completedDays;
        document.getElementById('archive-untouched-days').textContent = s.untouchedDays;
        document.getElementById('archive-search').value = V.archiveSearch;
        V.archiveResults();
    };

    V.bindArchive = () => {
        document.getElementById('archive-search').oninput = e => {
            V.archiveSearch = e.target.value;
            V.archiveResults();
        };
    };
})();

// ===== APP (main application) =====
(() => {
    const V = Vault, routes = [['home', 'Home', 'home'], ['ideas', 'Ideas', 'bulb'], ['projects', 'Projects', 'folder'], ['archive', 'Archive', 'archive']];
    V.route = 'home'; const screen = document.getElementById('screen');
    V.render = () => {
        V.applyTheme();
        document.getElementById('navigation').innerHTML = routes.map(([key, label, icon]) =>
            `<a href="#${key}" class="nav-item ${key === V.route ? 'current' : ''}" ${key === V.route ? 'aria-current="page"' : ''} data-route="${key}">${V.icon(icon, key === 'ideas' ? 'yellow-icon' : '')}<span>${label}</span></a>`
        ).join('');
        document.getElementById('breadcrumb').textContent = routes.find(r => r[0] === V.route)?.[1] || 'Home';

        // Show the current HTML page; never replace the screen container.
        screen.querySelectorAll('[data-page]').forEach(page => {
            page.hidden = page.dataset.page !== V.route;
        });
        V[V.route]();
    };
    V.navigate = (route) => { if (!routes.some(r => r[0] === route)) route = 'home'; V.route = route; if (location.hash !== `#${route}`) history.pushState(null, '', `#${route}`); V.render(); window.scrollTo(0, 0); };
    function fromHash() { const route = location.hash.slice(1); if (route === 'projects') V.selectedProject = ''; V.navigate(route || 'home'); } window.addEventListener('popstate', fromHash); window.addEventListener('hashchange', fromHash);
    function mutate(fn, message, after) { const ok = V.safe(() => { V.store.commit(fn); return true; }); if (ok) { if (V.modal.open) V.closeModal(); after?.(); V.render(); V.notify(message, 'success'); } return ok; }
    V.archiveIdea = id => { const i = V.store.get().ideas.find(x => x.id === id); if (!i || i.archivedAt) return; if (!confirm(`Archive “${i.title}”? You can restore it later.`)) return; mutate(s => { const x = s.ideas.find(i => i.id === id); x.archivedAt = Date.now(); x.archiveReason = 'Manually archived'; }, 'Idea moved to Archive.'); };
    V.restoreIdea = id => { const i = V.store.get().ideas.find(x => x.id === id); if (!i?.archivedAt) return; mutate(s => { const x = s.ideas.find(i => i.id === id); x.archivedAt = null; x.archiveReason = ''; x.archiveClock = Date.now(); V.ensureActive(s, x); }, 'Idea restored. Archive timer restarted.'); };
    function deleteIdea(id) { const i = V.store.get().ideas.find(x => x.id === id); if (!i?.archivedAt || !confirm(`Permanently delete “${i.title}”? This cannot be undone.`)) return; mutate(s => { s.ideas = s.ideas.filter(i => i.id !== id); }, 'Idea deleted.'); }
    function archiveProject(id) { const p = V.store.get().projects.find(x => x.id === id); if (!p || p.archivedAt || !p.completed) return; if (!confirm(`Archive “${p.title}”? Its ideas keep their current statuses and locations.`)) return; mutate(s => { s.projects.find(x => x.id === id).archivedAt = Date.now(); }, 'Project archived.', () => { V.selectedProject = ''; V.navigate('projects'); }); }
    function restoreProject(id) { if (!V.store.get().projects.find(p => p.id === id)?.archivedAt) return; mutate(s => { s.projects.find(x => x.id === id).archivedAt = null; }, 'Project restored.', () => { V.selectedProject = ''; }); }
    function deleteProject(id) { const p = V.store.get().projects.find(x => x.id === id); if (!p?.archivedAt || !confirm(`Permanently delete “${p.title}”? Its ideas will be kept, but ungrouped.`)) return; mutate(s => { s.projects = s.projects.filter(p => p.id !== id); s.ideas.forEach(i => { if (i.projectId === id) i.projectId = ''; }); }, 'Project deleted. Ideas were kept.', () => { V.selectedProject = ''; }); }
    function settings() { const s = V.store.get(), a = s.settings; V.openModal(`${V.modalHeader('Settings', 'Make your vault work the way you do.')}<form id="settings-form" class="simple-form"><div class="settings-section"><h3>Appearance</h3><label>Color theme<select name="theme"><option value="light" ${a.theme === 'light' ? 'selected' : ''}>Light</option><option value="dark" ${a.theme === 'dark' ? 'selected' : ''}>Dark</option><option value="system" ${a.theme === 'system' ? 'selected' : ''}>Use device setting</option></select><small>Saved on this device. Applies to every screen and the idea editor.</small></label></div><div class="settings-section"><h3>Project focus</h3><label>Maximum active ideas<input type="number" name="activeLimit" min="1" max="999" step="1" required value="${a.activeLimit}"><small>Applies to in-progress ideas, not project collections. Currently ${V.activeCount()} active.</small></label></div><div class="settings-section"><h3>Automatic archiving</h3><label>Completed ideas (days)<input type="number" name="completedDays" min="1" max="3650" step="1" required value="${a.completedDays}"><small>Counted from the date an idea was marked completed.</small></label><label>Never-started ideas (days)<input type="number" name="untouchedDays" min="1" max="3650" step="1" required value="${a.untouchedDays}"><small>Counted from creation or the last meaningful edit. Paused and active ideas do not auto-archive.</small></label><p class="muted small-text">Shorter retention settings may immediately archive existing ideas. Nothing is automatically deleted.</p></div><div class="settings-section"><h3>Local data &amp; backups</h3><p class="muted small-text">Ideas and images are saved in this browser. Export a backup before clearing browser data or switching devices.</p><div class="backup-actions"><button type="button" class="button secondary" data-action="export">${V.icon('download')} Export JSON</button><label class="button secondary upload-label">${V.icon('upload')} Import JSON<input type="file" id="import-file" accept=".json,application/json" hidden></label></div><p class="muted small-text">Import replaces your current vault.</p></div><div class="modal-footer"><div class="footer-left"></div><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button type="submit" class="button primary">Save settings</button></div></form>`); V.editorDirty = false; const form = document.getElementById('settings-form'); form.oninput = e => { if (e.target.type !== 'file') V.editorDirty = true; }; form.onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(form)); const next = { activeLimit: Number(f.activeLimit), completedDays: Number(f.completedDays), untouchedDays: Number(f.untouchedDays), theme: f.theme }; if (next.activeLimit < V.activeCount() && !confirm('The limit is below the number of active ideas. Existing active ideas will stay active, but no new ones can be started until a slot is free. Continue?')) return; const ok = mutate(s => { s.settings = next; }, 'Settings saved.'); if (ok) V.checkArchive(); }; document.getElementById('import-file').onchange = async e => { const file = e.target.files[0]; if (!file) return; try { const raw = JSON.parse(await file.text()); const data = V.store.normalize(raw); if (!confirm(`Replace this vault with ${data.ideas.length} ideas and ${data.projects.length} projects from this backup? Export the current vault first if you need it.`)) return; V.store.import(data); V.closeModal(); V.selectedProject = ''; V.navigate('home'); V.notify('Backup imported.', 'success'); V.checkArchive(); } catch (err) { V.notify(err.message || 'Invalid backup.', 'error'); } finally { e.target.value = ''; } }; }
    document.addEventListener('click', e => { const route = e.target.closest('[data-route]'); if (route) { e.preventDefault(); if (route.dataset.route === 'projects') V.selectedProject = ''; if (route.dataset.route === 'ideas') V.ideaFilters = { status: 'all', search: '', category: '', sort: 'recent' }; V.navigate(route.dataset.route); return; } const b = e.target.closest('[data-action]'); if (!b) return; const id = b.dataset.id || ''; switch (b.dataset.action) { case 'settings': settings(); break; case 'new-idea': V.openEditor(); break; case 'open-idea': V.openEditor(id); break; case 'new-project-idea': V.openEditor('', id); break; case 'close-modal': V.requestClose(); break; case 'filter-ideas': if (V.route !== 'ideas') V.ideaFilters = { status: b.dataset.filter, search: '', category: '', sort: 'recent' }; else V.ideaFilters.status = b.dataset.filter; V.navigate('ideas'); break; case 'search': V.ideaFilters = { status: 'every', search: '', category: '', sort: 'recent' }; V.navigate('ideas'); document.getElementById('idea-search').focus(); break; case 'new-project': V.openProjectEditor(); break; case 'edit-project': V.openProjectEditor(id); break; case 'open-project': V.selectedProject = id; V.navigate('projects'); break; case 'project-back': V.selectedProject = ''; V.navigate('projects'); break; case 'archive-project': archiveProject(id); break; case 'restore-project': restoreProject(id); break; case 'delete-project': deleteProject(id); break; case 'restore-idea': V.restoreIdea(id); break; case 'delete-idea': deleteIdea(id); break; case 'export': V.safe(() => V.store.export()); break; } });
    V.hydrateIcons(); V.bindIdeas(); V.bindArchive(); fromHash(); if (V.store.loadError) V.notify(V.store.loadError, 'error'); else V.checkArchive(); setInterval(() => { if (!V.modal.open) V.checkArchive(); }, 60000); window.addEventListener('focus', () => { if (!V.modal.open) V.checkArchive(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && !V.modal.open) V.checkArchive(); }); window.addEventListener('beforeunload', e => { if (V.editorDirty) { e.preventDefault(); e.returnValue = ''; } });
})();
