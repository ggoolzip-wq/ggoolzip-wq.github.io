/* b475: 챌섭 시세 사진을 홈페이지에서 바로 만든다 (소유자 전용 창에서만 불러옴).
 * 봇이 쓰던 파이썬 생성기(sise/gen/, /workspace/maple_item_1129 그대로)를 브라우저 안 파이썬(Pyodide)으로 돌려
 * 같은 HTML 8장을 만들고, 그 HTML을 SVG foreignObject 로 캔버스에 그려 PNG 로 만든다. 계산·디자인은 생성기와 같다. */
(function(){
  'use strict';
  var PY_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
  var here = (document.currentScript && document.currentScript.src) || (location.origin + '/sise/sise_img.js');
  var BASE = here.replace(/[^\/]*$/, '');
  var PAGES = [
    { key: 'challenger_top_v2', title: '챌섭 1순위', w: 2700 },
    { key: 'challenger_drome_v2', title: '드메셋팅', w: 2200 },
    { key: 'main_after_reef_v2', title: '본섭 리프 후', w: 2200 },
    { key: 'partial_costs_v2', title: '부분완작', w: 2200 },
    { key: 'day1_todo_v2', title: '첫날 할 일', w: 2000 },
    { key: 'day1_todo_grouped_v2', title: '첫날 할 일 (묶음)', w: 2400 },
    { key: 'price_change_1', title: '가격 변동 1', w: 2200 },
    { key: 'price_change_2', title: '가격 변동 2', w: 2200 }
  ];
  var pyP = null;
  function loadScript(src){
    return new Promise(function(res, rej){
      if (window.loadPyodide) return res();
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = function(){ res(); }; s.onerror = function(){ rej(new Error('파이썬 실행기를 받지 못했어요')); };
      document.head.appendChild(s);
    });
  }
  function getPy(onP){
    if (pyP) return pyP;
    pyP = (async function(){
      onP && onP('사진 만드는 도구를 받는 중… (처음 한 번만 조금 걸려요)');
      await loadScript(PY_URL + 'pyodide.js');
      var py = await window.loadPyodide({ indexURL: PY_URL, stdout: function(){}, stderr: function(){} });
      onP && onP('사진 양식을 받는 중…');
      var man = await (await fetch(BASE + 'gen/manifest.json', { cache: 'no-cache' })).json();
      var B = '/workspace/maple_item_1129';
      await Promise.all(man.files.map(async function(f){
        var r = await fetch(BASE + 'gen/' + f.split('/').map(encodeURIComponent).join('/'), { cache: 'no-cache' });
        if (!r.ok) throw new Error('사진 양식 파일을 받지 못했어요: ' + f);
        var buf = new Uint8Array(await r.arrayBuffer());
        var dest = f === 'itemicons.json' ? '/workspace/reward_fix_b423/src/itemicons.json'
                 : f === 'web_run.py' ? '/workspace/sise_web_driver/web_run.py' : B + '/' + f;
        py.FS.mkdirTree(dest.slice(0, dest.lastIndexOf('/')));
        py.FS.writeFile(dest, buf);
      }));
      py.runPython("import sys\nsys.path.insert(0,'/workspace/sise_web_driver')\nimport web_run");
      return py;
    })();
    pyP.catch(function(){ pyP = null; });
    return pyP;
  }
  function pickData(d){
    // 봇이 쓰던 D1 data 와 같은 모양 (date·vals·groups·memo·ringNote·unit)
    return { date: d.date || '', vals: d.vals || {}, groups: d.groups || [], memo: d.memo || '', ringNote: d.ringNote || '', unit: d.unit || '억' };
  }
  /* cur/prev: {data:{date,vals,groups,...}, kst:'YYYY-MM-DD HH:MM:SS'} — prev 는 없어도 됨 */
  async function buildHtml(cur, prev, onP){
    var py = await getPy(onP);
    onP && onP('시세로 사진 8장 계산하는 중…');
    await new Promise(function(r){ setTimeout(r, 30); });
    var gen = py.globals.get('web_run').generate;
    try {
      var out = gen(JSON.stringify(pickData(cur.data)), cur.kst || '',
                    prev && prev.data ? JSON.stringify(pickData(prev.data)) : null, prev ? (prev.kst || '') : null);
      return JSON.parse(out);
    } finally { gen.destroy && gen.destroy(); }
  }
  function waitImages(doc){
    var imgs = Array.prototype.slice.call(doc.images || []);
    return Promise.all(imgs.map(function(im){
      if (im.complete) return im.decode ? im.decode().catch(function(){}) : null;
      return new Promise(function(r){ im.onload = im.onerror = function(){ r(); }; });
    }));
  }
  /* 상자 스크린샷(shot_all.py)과 같은 크기: 폭 고정, 높이 = .bg 높이 */
  async function renderPng(html, w){
    var fr = document.createElement('iframe');
    fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
    fr.style.cssText = 'position:fixed;left:-200000px;top:0;width:' + w + 'px;height:1000px;border:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(fr);
    try {
      await new Promise(function(res){ fr.onload = function(){ res(); }; fr.srcdoc = html; });
      var doc = fr.contentDocument;
      if (doc.fonts && doc.fonts.ready) await doc.fonts.ready;
      await waitImages(doc);
      await new Promise(function(r){ setTimeout(r, 120); });
      var bg = doc.querySelector('.bg');
      var h = Math.ceil(bg.getBoundingClientRect().height);
      fr.style.height = h + 'px';
      await new Promise(function(r){ setTimeout(r, 60); });
      var xml = new XMLSerializer().serializeToString(doc.documentElement);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">'
        + '<foreignObject x="0" y="0" width="' + w + '" height="' + h + '">' + xml + '</foreignObject></svg>';
      var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      try {
        var img = new Image(); img.decoding = 'sync';
        await new Promise(function(res, rej){ img.onload = function(){ res(); }; img.onerror = function(){ rej(new Error('사진을 그리지 못했어요')); }; img.src = url; });
        if (img.decode) await img.decode().catch(function(){});
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        var cx = cv.getContext('2d');
        // 글꼴이 늦게 붙는 경우를 막으려고 한 번 그린 뒤 잠깐 쉬고 다시 그린다
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(img, 0, 0);
        await new Promise(function(r){ setTimeout(r, 150); });
        cx.fillRect(0, 0, w, h); cx.drawImage(img, 0, 0);
        var blob = await new Promise(function(r){ cv.toBlob(r, 'image/png'); });
        if (!blob) throw new Error('사진 파일을 만들지 못했어요');
        return { blob: blob, w: w, h: h };
      } finally { url = null; }
    } finally { fr.remove(); }
  }
  async function makeAll(cur, prev, onP, onOne){
    var htmls = await buildHtml(cur, prev, onP);
    var out = [];
    for (var i = 0; i < PAGES.length; i++) {
      var pg = PAGES[i];
      onP && onP('사진 그리는 중… (' + (i + 1) + ' / ' + PAGES.length + ')');
      var r = await renderPng(htmls[pg.key + '.html'], pg.w);
      var it = { key: pg.key, title: pg.title, w: r.w, h: r.h, blob: r.blob, html: htmls[pg.key + '.html'] };
      out.push(it); onOne && onOne(it, i);
    }
    return out;
  }
  window.SiseImg = { PAGES: PAGES, buildHtml: buildHtml, renderPng: renderPng, makeAll: makeAll, preload: getPy };
})();
