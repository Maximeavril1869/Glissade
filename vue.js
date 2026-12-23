/* Glissade — affichage. */
(function () {
  'use strict';
  var J = window.Jeu, FL = { g: '→', d: '←', h: '↓', b: '↑' }, NOM = { g: 'gauche', d: 'droite', h: 'le haut', b: 'le bas' };
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function carte(v, x, at) { var t = at ? 'button' : 'div'; return '<' + t + ' class="c g' + v + ' ' + (x || '') + '"' + (at || '') + '>' + v + '</' + t + '>'; }
  function grille(g, o) {
    var an = J.annulees(g);
    return '<div class="grille' + (o.mini ? ' mini' : '') + '">' + g.map(function (k, i) {
      if (!k) return '<div class="c vide"></div>';
      if (!k.u) return o.rev ? '<button class="c dos can" aria-label="Révéler la carte ' + (i + 1) + '"' + A({ t: 'rev', i: i }) + '>?</button>' : '<div class="c dos"></div>';
      return carte(k.v, (an.indexOf(i) >= 0 ? 'annule ' : '') + (o.der && o.der.indexOf(i) >= 0 ? 'neuf' : '')); }).join('') + '</div>';
  }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, o = '', t, mine = '', ins = c.actif && R.phase === 'inserer';
    G.seats.forEach(function (s, p) { if (p !== me) o += '<div class="opp' + (c.attend.indexOf(p) >= 0 ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + J.score(R.grille[p]) + (G.opt.duree === 'cent' ? ' (' + G.totals[p] + ')' : '') + '</em></div>' + grille(R.grille[p], { mini: 1, der: R.der[p] }) + '</div>'; });
    if (ins && S.k == null && R.centre.length === 1) S.k = 0;
    t = R.phase === 'over' ? '' : '<div class="rang centre">' + (R.phase === 'reveler' ? '<span class="puce">' + R.centre.length + ' / ' + G.n + ' cartes révélées</span>' : R.centre.map(function (k, i) { return '<div class="pose">' + carte(k.v, (ins ? 'can ' : '') + (S.k === i ? 'on' : ''), ins ? Se(i) : '') + '<small>' + c.nom(k.p) + '</small></div>'; }).join('')) + '</div>';
    if (me >= 0) {
      var fl = function (co, n) { if (!ins || S.k == null) return '<span class="fl"></span>'; var ch = J.chemin(R.trou[me], co), l = co === 'g' || co === 'd' ? R.trou[me] >> 2 : R.trou[me] % 4; return ch && l === n ? '<button class="fl can" aria-label="Pousser depuis ' + NOM[co] + '"' + A({ t: 'ins', k: S.k, c: co }) + '>' + FL[co] + '</button>' : '<span class="fl"></span>'; };
      var q = [0, 1, 2, 3];
      mine = '<div class="titreMain">Ta grille : <b>' + J.score(R.grille[me]) + '</b> points visibles' + (G.opt.duree === 'cent' ? ' · total ' + G.totals[me] : '') + '</div><div class="cadre"><div class="fh">' + q.map(function (n) { return fl('h', n); }).join('') + '</div><div class="fg">' + q.map(function (n) { return fl('g', n); }).join('') + '</div>' + grille(R.grille[me], { rev: c.actif && R.phase === 'reveler', der: R.der[me] }) + '<div class="fd">' + q.map(function (n) { return fl('d', n); }).join('') + '</div><div class="fb">' + q.map(function (n) { return fl('b', n); }).join('') + '</div></div>';
    }
    return { sous: 'Tour ' + R.no + ' sur 16', opps: o, table: t, mine: mine, actions: '', msg: R.phase === 'over' ? 'Manche terminée' : !c.actif ? (R.phase === 'reveler' ? 'On attend les autres…' : 'Au tour de ' + c.nom(R.turn) + '…') : R.phase === 'reveler' ? 'Révèle une de tes cartes cachées' : S.k == null ? 'Choisis une carte du centre' : 'Touche une flèche pour la glisser',
      bilan: R.phase === 'over' ? '<div class="bilan">' + G.seats.map(function (s, p) { return '<div><b>' + c.nom(p) + ' : ' + J.score(R.grille[p]) + '</b>' + grille(R.grille[p], { mini: 1 }) + '</div>'; }).join('') + '</div>' : '' };
  }
  window.Vue = { rend: rend, sel: function (S, s) { S.k = +s; }, hero: function () { return [3, 3, 8, 1].map(function (v, i) { return carte(v, i < 2 ? 'annule' : ''); }).join(''); },
    regles: '<h4>But</h4><p>Avoir le moins de points dans sa grille de 16 cartes (valeurs de 1 à 10, dix fois chacune).</p><h4>Chaque tour</h4><ul><li>Tout le monde révèle une de ses cartes cachées et la met au centre : cela laisse un trou dans sa grille.</li><li>À tour de rôle, chacun prend une carte du centre et la fait entrer par un bord, en poussant une ligne ou une colonne pour combler le trou.</li><li>Poser directement la carte dans le trou est interdit : il faut toujours pousser au moins une carte.</li></ul><p>Au premier tour, la carte la plus basse désigne qui commence ; ensuite, le premier joueur tourne.</p><h4>Fin</h4><p>Après 16 tours, les cartes de même valeur qui se touchent par un côté s\'annulent. On additionne le reste ; le plus petit score gagne. À égalité, celui qui a le moins de cartes restantes.</p>' };
})();
