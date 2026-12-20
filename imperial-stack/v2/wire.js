/* The Imperial Stack v2 · wire.js (Treasury Desk round, 19 Dec 2026)
   How the machinery's lines run. Until now every relation was one curve from box to box, so a line between two far columns was drawn
   straight over the actors in between (the allied savers' money crossed the Treasury, the stablecoins and the 10-year yield on its way
   to the shares). Now a line keeps to the corridors: the gutters between the columns, and the free strips between two rows.
   One function, no state, no page knowledge: the page hands it the columns, the boxes and the relations, and gets one path per relation.

     ISXW.route({ cols: [{ x0, x1, block: [[y0, y1], …] }], box: { key: { c, x, y, hw, up, lo } }, edges: [[from, to, weight], …], y0, y1, rowGap })
       cols   the columns from left to right: their boxes' left and right edge, and the heights a line may not cross (boxes, tags, titles)
       box    an actor: its column, centre, half width, the reach above and below its centre (a box with tags reaches further down)
       returns [d, …], one SVG path per relation, in the order given

   Steps: 1 the cheapest way across the columns in between (shortest climb, fewest bends, no strip twice if another is free) ·
   2 a port for every end, so the lines into one box do not meet in one point · 3 a lane for every stretch that shares a corridor ·
   4 the drawing, with rounded corners. Heavier relations choose first. */
(function () {
  'use strict';
  var R0 = 9, GAP = 3;   /* the corners' radius; the arrowhead stops this far from the box */
  function route(M) {
    var C = M.cols, B = M.box, E = M.edges, n = C.length, used = [], i;
    /* the free strips of a column, from the top of the board to its foot */
    var free = C.map(function (c) {
      var b = c.block.slice().sort(function (a, z) { return a[0] - z[0]; }), out = [], y = M.y0;
      b.forEach(function (q) { if (q[0] - y > 4) out.push([y, q[0]]); y = Math.max(y, q[1]); });
      if (M.y1 - y > 4) out.push([y, M.y1]); return out;
    });
    var strip = function (c, y, pad) { var f = free[c]; for (var j = 0; j < f.length; j++) if (y - pad >= f[j][0] && y + pad <= f[j][1]) return f[j]; return null; };
    /* heights worth trying: the middle of a narrow strip, steps through a wide one, the middle where two neighbours' strips meet */
    var Y = [];
    var add = function (a, b) { if (b - a < 4) return; if (b - a < 26) Y.push((a + b) / 2); else for (var y = a + 7; y <= b - 6; y += 9) Y.push(y); };
    free.forEach(function (f, c) { f.forEach(function (q) { add(q[0], q[1]); if (c + 1 < n) free[c + 1].forEach(function (z) { add(Math.max(q[0], z[0]), Math.min(q[1], z[1])); }); }); });
    Y = Y.map(function (y) { return Math.round(y * 2) / 2; }).filter(function (y, j, a) { return a.indexOf(y) === j; }).sort(function (a, b) { return a - b; });
    var busy = function (c, y) { var k = 0; used.forEach(function (u) { if (u[0] === c && Math.abs(u[1] - y) < 5) k++; }); return k; };

    var P = E.map(function (e, j) { return { i: j, a: B[e[0]], b: B[e[1]], ka: e[0], kb: e[1], w: e[2] || 0 }; });
    var order = P.slice().sort(function (p, q) { return q.w - p.w || p.i - q.i; });
    var back = {}; E.forEach(function (e) { back[e[0] + '>' + e[1]] = 1; });

    order.forEach(function (p) {
      var a = p.a, b = p.b;
      if (a.c === b.c) {
        p.same = true;
        if (Math.abs(a.y - b.y) <= M.rowGap + 1) { p.kind = 'v'; return; }
        /* round one side: the outer side for the outer columns, the emptier one inside */
        var L = a.c, Rr = a.c + 1, load = function (ch) { return P.filter(function (q) { return q.ch && q.ch.indexOf(ch) >= 0; }).length; };
        var side = a.c === 0 ? L : a.c === n - 1 ? Rr : load(L) < load(Rr) ? L : Rr;
        p.kind = 'u'; p.side = side; p.ch = [side]; p.cross = []; return;
      }
      var dir = b.c > a.c ? 1 : -1, cs = []; for (var c = a.c + dir; c !== b.c; c += dir) cs.push(c);
      p.kind = 'h'; p.dir = dir; p.cs = cs;
      /* the cheapest crossing, column by column. ‘s’ and ‘t’ are the heights of the two boxes themselves: a straight line where the row is empty */
      var opts = cs.map(function (c) {
        var o = []; if (strip(c, a.y, 9)) o.push({ k: 's', y: a.y }); if (strip(c, b.y, 9)) o.push({ k: 't', y: b.y });
        Y.forEach(function (y) { if (strip(c, y, 2)) o.push({ k: 'c', y: y }); }); return o;
      });
      var prev = [{ y: a.y, cost: 0, path: [], k: 's' }];
      opts.forEach(function (o, j) {
        var c = cs[j];
        prev = o.map(function (q) {
          var best = null;
          prev.forEach(function (z) { var d = Math.abs(q.y - z.y), k = z.cost + d + (d > .4 ? 34 : 0); if (!best || k < best.cost) best = { cost: k, z: z }; });
          return { y: q.y, k: q.k, cost: best.cost + busy(c, q.y) * 26 + (q.k === 'c' ? 2 : 0), path: best.z.path.concat([q]) };
        });
      });
      var end = null; prev.forEach(function (z) { var d = Math.abs(b.y - z.y), k = z.cost + d + (d > .4 ? 34 : 0); if (!end || k < end.cost) end = { cost: k, path: z.path }; });
      p.cross = end ? end.path.map(function (q) { return { k: q.k, y: q.y }; }) : [];
      p.cross.forEach(function (q, j) { used.push([cs[j], q.y]); });
      p.ch = []; for (c = dir > 0 ? a.c + 1 : a.c; dir > 0 ? c <= b.c : c > b.c; c += dir) p.ch.push(c);
    });

    /* ---------- ports: the ends on one side of a box, ordered by where their lines go ---------- */
    var sides = {};
    var port = function (p, end, box, key, right, goal) { var k = key + (right ? 'R' : 'L'); (sides[k] = sides[k] || { box: box, list: [] }).list.push({ p: p, end: end, goal: goal }); };
    P.forEach(function (p) {
      if (p.kind === 'v') return;
      if (p.kind === 'u') { var r = p.side > p.a.c; port(p, 'a', p.a, p.ka, r, p.b.y); port(p, 'b', p.b, p.kb, r, p.a.y); return; }
      var f = p.cross[0], l = p.cross[p.cross.length - 1];
      port(p, 'a', p.a, p.ka, p.dir > 0, f ? (f.k === 's' ? p.a.y : f.k === 't' ? p.b.y : f.y) : p.b.y);
      port(p, 'b', p.b, p.kb, p.dir < 0, l ? (l.k === 't' ? p.b.y : l.k === 's' ? p.a.y : l.y) : p.a.y);
    });
    Object.keys(sides).forEach(function (k) {
      var S = sides[k], m = S.list.length, room = Math.min(S.box.up, 22) * 2 - 12, s = m > 1 ? Math.min(6, room / (m - 1)) : 0;
      S.list.sort(function (a, b) { return a.goal - b.goal || a.p.i - b.p.i; });
      S.list.forEach(function (q, j) { q.p['o' + q.end] = (j - (m - 1) / 2) * s; });
    });
    /* a line that can run straight does: both ends take one height */
    P.forEach(function (p) {
      if (p.kind !== 'h' || Math.abs(p.a.y - p.b.y) > .5 || p.cross.some(function (q) { return q.k === 'c'; })) return;
      var o = Math.abs(p.oa) < Math.abs(p.ob) ? p.oa : p.ob; p.oa = p.ob = o;
    });

    /* ---------- the stretches: level ones across the columns, upright ones in the gutters ---------- */
    var lev = [], up = [];
    P.forEach(function (p) {
      if (p.kind === 'v') return;
      p.ya = p.a.y + p.oa; p.yb = p.b.y + p.ob;
      if (p.kind === 'u') { up.push({ p: p, ch: p.side, y0: p.ya, y1: p.yb, j: 0 }); return; }
      p.run = []; var r = null;
      p.cross.forEach(function (q, j) { if (r && r.k === q.k && r.y === q.y) { r.to = j; } else { r = { k: q.k, y: q.y, from: j, to: j, p: p }; p.run.push(r); if (q.k === 'c') lev.push(r); } });
    });
    /* lanes for the level stretches that share a strip */
    lev.sort(function (a, b) { return a.y - b.y || b.p.w - a.p.w; });
    var span = function (r) { var a = r.p.cs[r.from], b = r.p.cs[r.to]; return [Math.min(a, b), Math.max(a, b)]; };
    var groups = [];
    lev.forEach(function (r) {
      var s = span(r), g = null;
      groups.forEach(function (q) { if (!g && Math.abs(q.y - r.y) < 5 && q.s[0] <= s[1] && q.s[1] >= s[0]) g = q; });
      if (g) { g.l.push(r); g.s = [Math.min(g.s[0], s[0]), Math.max(g.s[1], s[1])]; } else groups.push({ y: r.y, s: s, l: [r] });
    });
    groups.forEach(function (g) {
      var lo = -1e9, hi = 1e9; g.l.forEach(function (r) { var s = span(r); for (var c = s[0]; c <= s[1]; c++) { var f = strip(c, r.y, 1); if (f) { lo = Math.max(lo, f[0]); hi = Math.min(hi, f[1]); } } });
      var m = g.l.length, gap = m > 1 ? Math.min(5, Math.max(1.2, (hi - lo - 3) / m)) : 0, mid = g.l.reduce(function (t, r) { return t + r.y; }, 0) / m, w = gap * (m - 1) / 2;
      mid = Math.max(lo + 1.5 + w, Math.min(hi - 1.5 - w, mid)); if (hi < lo) mid = g.y;
      g.l.sort(function (a, b) { return a.p.ya - b.p.ya; }); g.l.forEach(function (r, j) { r.yy = mid + (j - (m - 1) / 2) * gap; });
    });
    /* a stretch that ends a few points off its box's port takes the port's height: no small step in front of an arrowhead */
    groups.forEach(function (g) {
      if (g.l.length > 1) return; var r = g.l[0], p = r.p, s = span(r), want = r.to === p.cs.length - 1 && Math.abs(r.yy - p.yb) < 9 ? p.yb : r.from === 0 && Math.abs(r.yy - p.ya) < 9 ? p.ya : null;
      if (want == null) return; for (var c = s[0]; c <= s[1]; c++) if (!strip(c, want, 2)) return; r.yy = want;
    });
    var yOf = function (p, r) { return r.k === 's' ? p.ya : r.k === 't' ? p.yb : r.yy; };
    P.forEach(function (p) {
      if (p.kind !== 'h') return;
      var y = p.ya, at = p.a.c; p.ups = [];
      p.run.forEach(function (r) { var ch = p.dir > 0 ? p.cs[r.from] : p.cs[r.from] + 1, q = { p: p, ch: ch, y0: y, y1: yOf(p, r) }; p.ups.push(q); if (Math.abs(q.y1 - q.y0) > .6) up.push(q); y = q.y1; at = p.cs[r.to]; });
      var z = { p: p, ch: p.dir > 0 ? p.b.c : p.b.c + 1, y0: y, y1: p.yb, last: true }; p.ups.push(z); if (Math.abs(z.y1 - z.y0) > .6) up.push(z);
    });
    /* lanes for the upright stretches of a gutter: the short ones nearest the middle, no two that overlap on one line */
    for (i = 0; i <= n; i++) {
      var list = up.filter(function (u) { return u.ch === i; }); if (!list.length) continue;
      list.sort(function (a, b) { return b.p.w - a.p.w || Math.abs(a.y1 - a.y0) - Math.abs(b.y1 - b.y0); });
      var lanes = [];
      list.forEach(function (u) { var lo = Math.min(u.y0, u.y1) - 3, hi = Math.max(u.y0, u.y1) + 3, k = 0; for (; k < lanes.length; k++) if (!lanes[k].some(function (q) { return q[0] < hi && q[1] > lo; })) break; (lanes[k] = lanes[k] || []).push([lo, hi]); u.k = k; });
      var x0 = i > 0 ? C[i - 1].x1 : C[0].x0 - 30, x1 = i < n ? C[i].x0 : C[n - 1].x1 + 30, L = lanes.length;
      var inR = list.some(function (u) { return u.last && u.p.dir > 0; }), inL = list.some(function (u) { return u.last && u.p.dir < 0; }), a0 = x0 + (inL ? 13 : 6), a1 = x1 - (inR ? 13 : 6);
      if (a1 - a0 < 4) { a0 = (x0 + x1) / 2 - 3; a1 = a0 + 6; }
      var sp = L > 1 ? Math.min(5.5, (a1 - a0) / (L - 1)) : 0, mx = (a0 + a1) / 2;
      /* the outer gutters fill from the box outwards; the inner ones from the middle to both sides */
      list.forEach(function (u) { u.x = i === 0 ? x1 - 7 - u.k * 6 : i === n ? x0 + 9 + u.k * 6 : mx + ((u.k % 2 ? 1 : -1) * Math.ceil(u.k / 2)) * sp - (L % 2 ? 0 : -sp / 2); });
    }

    /* ---------- the drawing ---------- */
    var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
    var draw = function (pts) {
      var q = []; pts.forEach(function (p) { var l = q[q.length - 1]; if (l && Math.abs(l[0] - p[0]) < .3 && Math.abs(l[1] - p[1]) < .3) return; q.push(p); });
      for (var j = q.length - 2; j > 0; j--) { var a = q[j - 1], b = q[j], c = q[j + 1]; if ((Math.abs(a[0] - b[0]) < .3 && Math.abs(b[0] - c[0]) < .3) || (Math.abs(a[1] - b[1]) < .3 && Math.abs(b[1] - c[1]) < .3)) q.splice(j, 1); }
      var d = 'M' + f1(q[0][0]) + ',' + f1(q[0][1]);
      for (j = 1; j < q.length - 1; j++) {
        var p = q[j], u = q[j - 1], v = q[j + 1], l1 = Math.hypot(p[0] - u[0], p[1] - u[1]), l2 = Math.hypot(v[0] - p[0], v[1] - p[1]), r = Math.min(R0, l1 / (j > 1 ? 2 : 1), l2 / (j < q.length - 2 ? 2 : 1.6));
        d += ' L' + f1(p[0] - (p[0] - u[0]) / l1 * r) + ',' + f1(p[1] - (p[1] - u[1]) / l1 * r) + ' Q' + f1(p[0]) + ',' + f1(p[1]) + ' ' + f1(p[0] + (v[0] - p[0]) / l2 * r) + ',' + f1(p[1] + (v[1] - p[1]) / l2 * r);
      }
      return d + ' L' + f1(q[q.length - 1][0]) + ',' + f1(q[q.length - 1][1]);
    };
    return P.map(function (p) {
      var a = p.a, b = p.b;
      if (p.kind === 'v') {   /* neighbours in one column: straight down or up, side by side when there is one each way */
        var s = Math.sign(b.y - a.y), o = back[p.kb + '>' + p.ka] ? (p.ka < p.kb ? -10 : 10) : 0;
        return 'M' + f1(a.x + o) + ',' + f1(a.y + s * (s > 0 ? a.lo : a.up)) + ' L' + f1(b.x + o) + ',' + f1(b.y - s * ((s < 0 ? b.lo : b.up) + GAP));
      }
      if (p.kind === 'u') {
        var rr = p.side > a.c ? 1 : -1, u = up.filter(function (q) { return q.p === p; })[0];
        return draw([[a.x + rr * a.hw, p.ya], [u.x, p.ya], [u.x, p.yb], [b.x + rr * (b.hw + GAP), p.yb]]);
      }
      var pts = [[a.x + p.dir * a.hw, p.ya]];
      p.ups.forEach(function (q) { if (q.x == null) return; pts.push([q.x, q.y0], [q.x, q.y1]); });
      pts.push([b.x - p.dir * (b.hw + GAP), p.yb]); return draw(pts);
    });
  }
  window.ISXW = { route: route };
})();
