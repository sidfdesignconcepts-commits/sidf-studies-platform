/* ---------- Task detail v4 helpers ----------
   • Read a dependency report straight from the task (Library reader), with a way to open the dependency's task.
   • Library reports opened from a task return to that task. */
function depLibId(dep) {
  const id = 'LIB-' + dep.id; if (LIB.some(x => x.id === id)) return id;
  const c = CLIENTS[dep.client];
  LIB.push({ id, type: SB_TYPE[dep.type] || TYPES[dep.type].short, title: dep.title ? dep.title.replace(/^.*?—\s*/, '') : c.en, sector: c.sector, client: dep.client, year: String(new Date(dep.stepDates[7] || dep.due).getFullYear()), by: dep.officer, rel: 99, approved: dep.stepDates[7] || dep.due, ver: dep.version || 'v1.0', task: dep.id, doc: finalDoc(dep), tl: dep.tl || dep.tlPlanned, dm: dep.dm, hidden: true });
  return id;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rdep],[data-lwtask],[data-depmenu]'); if (!b) return;
  e.stopPropagation();
  if (b.dataset.depmenu) { const id = b.dataset.depmenu, p = pop(b.closest('.split-g'), `<div class="menu"><button data-open="${id}">${ic('tasks', 's')}${esc(L3('View task details', 'عرض تفاصيل المهمة'))}</button></div>`, 210); p.querySelector('[data-open]').addEventListener('click', () => p.remove()); return; }
  if (b.dataset.lwtask) { const t0 = b.dataset.lwtask; if (S.lwFrom && S.lwFrom.task === t0) S.lwFrom = null; S.tab = 'overview'; go('task-' + t0); return; }
  const dep = byId(b.dataset.rdep), r = route(); if (!dep) return;
  if (dep.status !== 'approved') { go('word-' + dep.id); return; }
  S.lwFrom = { task: r.name === 'task' ? r.id : null, dep: dep.id };
  go('lib-' + depLibId(dep));
}, true);
/* a library report opened from a task page remembers the task */
const _libPreviewTD = libPreview;
libPreview = function (id) { const r = route(); if (r.name === 'task') S.lwFrom = { task: r.id, dep: null }; _libPreviewTD(id); };
const _lwPageTD = lwPage;
lwPage = function (id) {
  let h = _lwPageTD(id); const f = S.lwFrom; if (!f || !f.task || !h) return h;
  const x = LIB.find(r => r.id === id), dep = f.dep && byId(f.dep);
  h = h.replace(/<button class="wb" data-lwback title="[^"]*">[\s\S]*?<\/button>/, `<button class="wb" data-lwtask="${f.task}" title="${esc(L3('Back to ', 'العودة إلى ') + f.task)}">${ic('back')}<span>${esc(L3('Back to ', 'العودة إلى ') + f.task)}</span></button>`);
  if (dep && x && x.task === dep.id) h = h.replace('<span class="grow"></span><label class="w-search">', `<button class="wb lw-task" data-lwtask="${dep.id}">${ic('tasks', 's')}<span>${esc(L3('View ' + TYPES[dep.type].short + ' task details', 'تفاصيل مهمة ' + TYPES[dep.type].ar))}</span></button><span class="grow"></span><label class="w-search">`);
  return h;
};
/* hidden reader entries never show in the Library list */
const _libPageTD = libPage;
libPage = function () { const keep = LIB.slice(); const vis = keep.filter(x => !x.hidden); LIB.length = 0; vis.forEach(x => LIB.push(x)); try { return _libPageTD(); } finally { LIB.length = 0; keep.forEach(x => LIB.push(x)); } };
/* leaving the reader clears the context */
const _renderTD = render;
render = function () { const r = route(); if (r.name !== 'lib' && r.name !== 'task') S.lwFrom = null; return _renderTD.apply(this, arguments); };
