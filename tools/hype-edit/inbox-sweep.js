// Messenger chat-list grab. Run once to define, then after every mouse scroll of the list:
//   'n '+window.__grab()
// Then read back: Object.values(window.__threads).map(t=>[t.name,t.preview.slice(0,50)].join(' ~ ')).join('\n')
// (10-13 rows per call; the tool truncates ~1000 chars; never put '=' or '&' in the output)
window.__threads = window.__threads || {};
window.__grab = function () {
  for (const a of document.querySelectorAll('a[href*="/messages/t/"]')) {
    const id = (a.getAttribute('href').match(/\/messages\/t\/([^\/?]+)/) || ['', ''])[1]; if (!id) continue;
    const lines = a.innerText.split('\n').map(s => s.trim()).filter(Boolean); if (lines.length < 2) continue;
    window.__threads[id] = { id, name: lines[0], preview: lines[1] };
  }
  return Object.keys(window.__threads).length;
};
'inbox-sweep ready';
