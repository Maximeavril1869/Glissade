/* Glissade — moteur pur. Grille 4×4 : on insère une carte par un bord en poussant une ligne ou une colonne. */
(function (root, f) { var x = f(); if (typeof module !== 'undefined' && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function newRound(G) {
    var d = melange(serie(100).map(function (i) { return 1 + i % 10; }));
    G.R = { phase: 'reveler', turn: -1, no: 1, prem: -1, grille: G.seats.map(function () { return d.splice(0, 16).map(function (v) { return { v: v, u: 0 }; }); }), trou: G.seats.map(function () { return -1; }), centre: [], pio: d, der: G.seats.map(function () { return []; }) };
  }
  function attend(G) { var R = G.R; return R.phase === 'over' ? [] : R.phase === 'reveler' ? serie(G.n).filter(function (p) { return R.trou[p] < 0; }) : [R.turn]; }
  /* Chemin de l'entrée au trou, pour un côté g/d/h/b ; null si l'entrée est le trou lui-même (interdit). */
  function chemin(t, c) { var l = t >> 2, k = t % 4, o = [], i; if (c === 'g') for (i = 0; i <= k; i++) o.push(l * 4 + i); if (c === 'd') for (i = 3; i >= k; i--) o.push(l * 4 + i); if (c === 'h') for (i = 0; i <= l; i++) o.push(i * 4 + k); if (c === 'b') for (i = 3; i >= l; i--) o.push(i * 4 + k); return o.length > 1 ? o : null; }
  function glisse(g, ch, v) { var r = g.slice(), i; for (i = ch.length - 1; i > 0; i--) r[ch[i]] = g[ch[i - 1]]; r[ch[0]] = { v: v, u: 1 }; return r; }
  function voisins(i) { var o = []; if (i % 4) o.push(i - 1); if (i % 4 < 3) o.push(i + 1); if (i > 3) o.push(i - 4); if (i < 12) o.push(i + 4); return o; }
  function annulees(g) { return serie(16).filter(function (i) { return g[i] && g[i].u && voisins(i).some(function (j) { return g[j] && g[j].u && g[j].v === g[i].v; }); }); }
  function score(g) { var a = annulees(g); return g.reduce(function (s, c, i) { return s + (c && c.u && a.indexOf(i) < 0 ? c.v : 0); }, 0); }
  function act(G, p, a) {
    var R = G.R, g = R.grille[p];
    if (!a) return false;
    if (R.phase === 'reveler' && a.t === 'rev') {
      if (!g[a.i] || g[a.i].u) return false;
      R.trou[p] = a.i; R.centre.push({ p: p, v: g[a.i].v }); g[a.i] = null;
      if (R.trou.indexOf(-1) < 0) {
        if (R.no === 1) {
          var m = Math.min.apply(null, R.centre.map(function (c) { return c.v; })), ex = R.centre.filter(function (c) { return c.v === m; }).map(function (c) { return c.p; });
          while (ex.length > 1 && R.pio.length >= ex.length) { var t = ex.map(function () { return R.pio.pop(); }), n = Math.min.apply(null, t); ex = ex.filter(function (x, i) { return t[i] === n; }); }
          R.prem = ex[0]; G.note = G.seats[R.prem].name.replace(/[<&]/g, '') + ' commence (carte la plus basse).';
        } else { R.prem = (R.prem + 1) % G.n; G.note = ''; }
        R.turn = R.prem; R.phase = 'inserer';
      }
      return true;
    }
    if (R.phase === 'inserer' && a.t === 'ins') {
      var ch = chemin(R.trou[p], a.c), c = R.centre[a.k]; if (!ch || !c) return false;
      R.grille[p] = glisse(g, ch, c.v); R.der[p] = [ch[0]]; R.centre.splice(a.k, 1); R.trou[p] = -2;
      if (R.centre.length) { R.turn = (R.turn + 1) % G.n; return true; }
      R.trou = R.trou.map(function () { return -1; });
      if (R.no++ < 16) { R.phase = 'reveler'; return true; }
      R.no = 16; R.phase = 'over'; var s = R.grille.map(score); G.rounds.push(s); G.totals = G.totals.map(function (t, q) { return t + s[q]; });
      R.reste = R.grille.map(function (x) { return 16 - annulees(x).length; });
      G.mem.reste = (G.mem.reste || G.seats.map(function () { return 0; })).map(function (t, q) { return t + R.reste[q]; });
      G.over = G.opt.duree === 'une' || Math.max.apply(null, G.totals) >= 100; return true;
    }
    return false;
  }
  function eval_(g, niv) {      // points non annulés, avec un bonus pour les cartes identiques encore rapprochables
    var a = annulees(g), s = 0;
    g.forEach(function (c, i) { if (!c || !c.u || a.indexOf(i) >= 0) return; s += c.v; if (niv === 3) { var pr = 0; g.forEach(function (d, j) { if (j !== i && d && d.u && d.v === c.v) { var q = Math.abs((i >> 2) - (j >> 2)) + Math.abs(i % 4 - j % 4); if (q === 2) pr = Math.max(pr, .3); else if (q === 3) pr = Math.max(pr, .12); } }); s -= c.v * pr; } });
    return s;
  }
  function bot(G, p) {
    var R = G.R, niv = G.seats[p].bot, g = R.grille[p], b = null, bs = 1e9;
    if (R.phase === 'reveler') {
      var l = serie(16).filter(function (i) { return !g[i].u; }); if (niv < 3) return { t: 'rev', i: l[rnd(l.length)] };
      l.forEach(function (i) { var n = 0, k = 0, h = g.slice(); h[i] = null; ['g', 'd', 'h', 'b'].forEach(function (c) { var ch = chemin(i, c); if (ch) { var x = eval_(glisse(h, ch, 5.5), 3); n = k ? Math.min(n, x) : x; k++; } }); n += Math.random(); if (n < bs) { bs = n; b = i; } });
      return { t: 'rev', i: b };
    }
    R.centre.forEach(function (c, k) { ['g', 'd', 'h', 'b'].forEach(function (co) { var ch = chemin(R.trou[p], co); if (!ch) return; var s = eval_(glisse(g, ch, c.v), niv) + Math.random() * (niv === 1 ? 14 : niv === 2 ? 2 : .1); if (s < bs) { bs = s; b = { t: 'ins', k: k, c: co }; } }); });
    return b;
  }
  return { id: 'glissade', nom: 'Glissade', format: 1, bots: function (m) { return m === 'solo' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]; }, botsDefaut: function (m) { return m === 'solo' ? 2 : 1; },
    texteSolo: '2 à 6 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux', options: [{ k: 'duree', titre: 'Durée', choix: [['une', 'Une manche'], ['cent', 'Jusqu\'à 100 points']], def: 'une' }],
    delai: function (G) { return G.R.phase === 'reveler' ? 250 : 1100; }, newRound: newRound, attend: attend, act: act, bot: bot, chemin: chemin, annulees: annulees, score: score,
    winners: function (G) { var m = Math.min.apply(null, G.totals), l = serie(G.n).filter(function (p) { return G.totals[p] === m; }), r = G.mem.reste; if (!r) return l; var k = Math.min.apply(null, l.map(function (p) { return r[p]; })); return l.filter(function (p) { return r[p] === k; }); } };
});
