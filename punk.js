/* The landing page's punk: a text-art skeleton with a spiked mohawk, a big tee,
   jorts and high-tops, bobbing to the beat while music notes buzz around his head. */
(function () {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // colour for each part of him
  var C = { m: '#f39abb', b: '#e6e9ee', t: '#b884f0', z: '#b4dc68', j: '#7fa2d6', s: '#e3a33b', k: '#8d939c' };

  // one frame is a grid of characters, each with a colour key.
  // sway moves the head a column left or right; open drops the jaw;
  // tap lifts the right sneaker; up raises one arm ('l' or 'r') in rock horns.
  var W = 21;
  function frame(sway, open, tap, up) {
    var g = [];
    function put(y, x, text, c) {
      while (g.length <= y) g.push([]);
      for (var i = 0; i < text.length; i++) if (text[i] !== ' ') g[y][x + i] = [text[i], c];
    }
    // head
    put(0, 6 + sway, '/\\/\\/\\/\\', 'm');
    put(1, 4 + sway, ".-''''''''-.", 'b');
    put(2, 3 + sway, '/  .-.  .-.  \\', 'b');
    put(3, 3 + sway, '|  (_)  (_)  |', 'b');
    put(4, 3 + sway, '\\     /\\     /', 'b');
    put(5, 4 + sway, open ? '\\ |_|_|_|_| /' : "\\ |'|'|'|'| /", 'b');
    put(6, 5 + sway, "'-.____.-'", 'b');
    // neck and the big tee
    put(7, 8, '|::|', 'k');
    put(8, 1, ".------'  '------.", 't');
    put(9, 0, '/  /   ', 't'); put(9, 7, '~(zb)~', 'z'); put(9, 13, '   \\  \\', 't');
    put(10, 0, '|__|', 't'); put(10, 16, '|__|', 't');
    put(11, 4, '|          |', 't');
    put(12, 4, '|          |', 't');
    put(13, 4, '|__________|', 't');
    // arms: bones hanging from the sleeves, or one thrown up in rock horns
    if (up !== 'l') { put(11, 1, '||', 'b'); put(12, 1, '||', 'b'); put(13, 1, "''", 'b'); }
    if (up !== 'r') { put(11, 17, '||', 'b'); put(12, 17, '||', 'b'); put(13, 17, "''", 'b'); }
    if (up === 'r') { put(1, 17, '\\m/', 'b'); for (var y = 2; y < 8; y++) put(y, 18, '|', 'b'); }
    if (up === 'l') { put(1, 0, '\\m/', 'b'); for (var y = 2; y < 8; y++) put(y, 1, '|', 'b'); }
    // jorts, legs, high-tops
    put(14, 4, '|    ||    |', 'j');
    put(15, 4, '|~~~~||~~~~|', 'j');
    put(16, 6, '||    ||', 'b');
    if (tap) { put(17, 5, '_||_', 's'); put(17, 11, '(___#)', 's'); put(18, 3, '(#___)', 's'); }
    else { put(17, 5, '_||_  _||_', 's'); put(18, 3, '(#___)  (___#)', 's'); }
    while (g.length < 19) g.push([]);
    return g;
  }

  function html(g) {
    return g.map(function (row) {
      var out = '', run = '', col = null;
      for (var x = 0; x < W; x++) {
        var c = row[x] ? row[x][1] : null, ch = row[x] ? row[x][0] : ' ';
        if (c !== col) { if (run) out += col ? '<span style="color:' + C[col] + '">' + run + '</span>' : run; run = ''; col = c; }
        run += ch.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      }
      if (run) out += col ? '<span style="color:' + C[col] + '">' + run + '</span>' : run;
      return out.replace(/\s+$/, '');
    }).join('\n');
  }

  // a four-beat loop: head sways left, centre, right, centre; the arm on the far side
  // throws up horns, and the jaw drops and the foot taps on the off-beats
  var beats = [frame(-1, false, false, 'r'), frame(0, true, true, null), frame(1, false, false, 'l'), frame(0, true, true, null)];

  var css = '.punk{position:fixed;right:clamp(14px,4vw,56px);bottom:44px;z-index:1;pointer-events:none;font-family:"Cascadia Mono",Consolas,"SF Mono",Menlo,"DejaVu Sans Mono",monospace;font-size:13px;line-height:1.1}' +
    '.punk pre{margin:0;font:inherit;white-space:pre;width:21ch}' +
    '.punk .nt{position:absolute;font-size:1.35em;line-height:1;animation:nt-float 2.4s linear infinite,nt-buzz .18s steps(2) infinite;opacity:0}' +
    '@keyframes nt-float{0%{opacity:0;transform:translate(0,6px)}15%{opacity:1}75%{opacity:1}100%{opacity:0;transform:translate(var(--dx),-34px)}}' +
    '@keyframes nt-buzz{0%{margin-left:-1px;rotate:-8deg}100%{margin-left:1px;rotate:8deg}}' +
        '@media(max-width:700px){.punk{right:auto;left:50%;transform:translateX(-50%)}}' +
    '@media(prefers-reduced-motion:reduce){.punk .nt{animation:none;opacity:1}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = document.createElement('div');
  box.className = 'punk';
  box.setAttribute('aria-hidden', 'true');
  var pre = document.createElement('pre');
  pre.innerHTML = html(beats[0]);
  box.appendChild(pre);
  // notes around his head: [glyph, left in ch, top in em, colour, drift, delay]
  [['♪', 1, 1.2, '#d6b26a', '-14px', 0], ['♫', 18, 0.4, '#b4dc68', '12px', .6], ['♬', 0, 4.2, '#7fa2d6', '-10px', 1.2],
   ['♩', 19, 3.6, '#f39abb', '14px', 1.8], ['♪', 10, -1.6, '#b884f0', '4px', .9]].forEach(function (n) {
    var s = document.createElement('span');
    s.className = 'nt'; s.textContent = n[0];
    s.style.cssText = 'left:' + n[1] + 'ch;top:' + n[2] + 'em;color:' + n[3] + ';--dx:' + n[4] + ';animation-delay:' + n[5] + 's,' + (n[5] / 3).toFixed(2) + 's';
    box.appendChild(s);
  });
  document.body.appendChild(box);

  // shrink him until he clears the menu links; if even the smallest size would cover them, hide him
  function hits(r) {
    var links = document.querySelectorAll('#doors a, .hint, .logo');
    for (var k = 0; k < links.length; k++) {
      var q = links[k].getBoundingClientRect();
      if (q.width && r.left < q.right + 8 && r.right > q.left - 8 && r.top < q.bottom + 8 && r.bottom > q.top - 8) return true;
    }
    return r.top < 0;
  }
  function fit() {
    var sizes = innerWidth <= 700 ? [9, 8] : [13, 11.5, 10, 8.5];
    box.style.visibility = 'hidden';
    for (var k = 0; k < sizes.length; k++) {
      box.style.fontSize = sizes[k] + 'px';
      if (!hits(box.getBoundingClientRect())) { box.style.visibility = ''; return; }
    }
  }
  fit();
  addEventListener('resize', fit);
  setTimeout(fit, 600);   // again once the menu has settled into place

  if (still) return;
  var i = 0;
  setInterval(function () { i = (i + 1) % beats.length; pre.innerHTML = html(beats[i]); }, 300);
})();
