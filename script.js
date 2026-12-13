// =========================================================
// 原田ジャスミン ダンス講師LP ― 迫力版の動き
// =========================================================
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;
  function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }

  // ---------------------------------------------------------
  // 1. 見出しを1文字ずつに分ける（class="split"）
  // ---------------------------------------------------------
  document.querySelectorAll('.split').forEach(function (el) {
    var i = 0;
    el.setAttribute('aria-label', el.textContent.trim());
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) return;
      var line = document.createElement('span');
      line.className = 'split-line';
      line.setAttribute('aria-hidden', 'true');
      Array.from(node.textContent).forEach(function (ch) {
        if (!ch.trim()) return;
        var w = document.createElement('span'); w.className = 'char-wrap';
        var c = document.createElement('span'); c.className = 'char';
        c.style.setProperty('--i', i++); c.textContent = ch;
        w.appendChild(c); line.appendChild(w);
      });
      node.replaceWith(line);
    });
  });

  // ひとことの文：1文字ずつ分けて、数字の部分は差し色にする
  var statement = document.getElementById('statement-text');
  var stChars = [];
  (function () {
    var text = statement.textContent.trim();
    var accents = ['27年のバレエ', '13年の社交ダンス'];
    var marks = new Array(text.length).fill(false);
    accents.forEach(function (a) {
      var at = text.indexOf(a);
      if (at >= 0) for (var k = at; k < at + a.length; k++) marks[k] = true;
    });
    statement.setAttribute('aria-label', text);
    statement.textContent = '';
    Array.from(text).forEach(function (ch, k) {
      var s = document.createElement('span');
      s.className = 'ch' + (marks[k] ? ' accent' : '');
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch;
      statement.appendChild(s);
      stChars.push(s);
    });
  })();

  // ---------------------------------------------------------
  // 2. 読み込みの演出：0→100% を数えて、幕が上下に割れる
  // ---------------------------------------------------------
  var numEl = document.getElementById('loader-num');
  function finishLoading() {
    body.classList.add('is-loaded');
    setTimeout(function () { body.classList.remove('is-loading'); }, 900);
    setTimeout(function () { body.classList.add('is-ready'); }, 3200);
  }
  if (reduce) {
    numEl.textContent = '100'; finishLoading();
  } else {
    var n = 0;
    var timer = setInterval(function () {
      n = Math.min(100, n + Math.ceil(Math.random() * 9));
      numEl.textContent = n;
      if (n >= 100) { clearInterval(timer); setTimeout(finishLoading, 180); }
    }, 45);
  }

  // ---------------------------------------------------------
  // 3. 画面に入ったら出す（.reveal / .split）と、数字のカウント
  // ---------------------------------------------------------
  document.querySelectorAll('.voice-list, .numbers').forEach(function (g) {
    g.querySelectorAll('.reveal').forEach(function (el, i) { el.style.setProperty('--delay', (i * 0.12) + 's'); });
  });

  function countUp(el) {
    var goal = Number(el.dataset.count), start = Date.now(), dur = 1400;
    var t = setInterval(function () {
      var p = Math.min((Date.now() - start) / dur, 1);
      el.textContent = Math.round(goal * (1 - Math.pow(1 - p, 4)));
      if (p >= 1) clearInterval(t);
    }, 16);
  }

  var targets = document.querySelectorAll('.reveal, .section .split, .contact .split');
  var nums = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (t) { io.observe(t); });

    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        countUp(e.target); nio.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (x) { nio.observe(x); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-visible'); });
    nums.forEach(function (x) { x.textContent = x.dataset.count; });
  }

  // ---------------------------------------------------------
  // 4. トップの「絹のリボン」（canvas に線を何十本も重ねて描く）
  //    マウスを近づけると、リボンがふわっと持ち上がります
  // ---------------------------------------------------------
  var canvas = document.getElementById('ribbons');
  var ctx = canvas && canvas.getContext('2d');
  var W = 0, H = 0, dpr = 1;
  var mouse = { x: -9999, y: 0, tx: -9999, ty: 0, on: 0, ton: 0 };
  var ribbons = [
    { y: .50, amp: .16, freq: .0021, speed: .45, phase: 0,   hue: [229, 183, 166], lines: 26 },
    { y: .62, amp: .12, freq: .0028, speed: -.35, phase: 2.1, hue: [196, 87, 63],  lines: 22 },
    { y: .40, amp: .10, freq: .0016, speed: .25, phase: 4.2, hue: [247, 239, 233], lines: 14 }
  ];

  function resizeCanvas() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawRibbons(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    var step = W < 600 ? 10 : 14;
    ribbons.forEach(function (r) {
      for (var j = 0; j < r.lines; j++) {
        var k = j / r.lines;
        ctx.beginPath();
        for (var x = -20; x <= W + 20; x += step) {
          var base = H * r.y;
          var y = base
            + Math.sin(x * r.freq + t * r.speed + r.phase + k * 1.4) * H * r.amp
            + Math.sin(x * r.freq * 2.3 - t * r.speed * 1.6 + k * 2.2) * H * r.amp * .35
            + (k - .5) * 70 * Math.sin(t * .3 + x * .001 + r.phase);
          // マウスの近くだけ、線をマウスのほうへ引き寄せる
          var d = (x - mouse.x) / 220;
          y += Math.exp(-d * d) * (mouse.y - y) * .35 * mouse.on;
          if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        var a = (.05 + .12 * Math.sin(k * Math.PI)).toFixed(3);
        ctx.strokeStyle = 'rgba(' + r.hue.join(',') + ',' + a + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });
    ctx.globalCompositeOperation = 'source-over';
  }

  if (canvas) {
    resizeCanvas();
    var hero = document.querySelector('.hero');
    hero.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top; mouse.ton = 1;
      if (mouse.x < -999) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    });
    hero.addEventListener('pointerleave', function () { mouse.ton = 0; });
    if (reduce) drawRibbons(0);
  }

  // ---------------------------------------------------------
  // 5. スクロールに合わせて動くもの
  // ---------------------------------------------------------
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.progress span');
  var heroInner = document.getElementById('hero-inner');
  var expandEls = document.querySelectorAll('.expand');
  var lessons = document.getElementById('lessons');
  var lessonsHead = document.querySelector('.lessons-head');
  var track = document.getElementById('lessons-track');
  var giant = document.getElementById('contact-giant');
  var marquee = document.getElementById('marquee');
  var lastY = window.scrollY, velocity = 0, marqueeX = 0, marqueeDir = 1;
  var lessonsMax = 0;

  // 講座の横スクロール：横に動く距離ぶんだけ、縦の長さを用意する
  function layoutLessons() {
    if (reduce || !lessons) return;
    track.style.transform = lessonsHead.style.transform = 'none';
    lessonsMax = Math.max(0, track.offsetLeft + track.scrollWidth - window.innerWidth);
    lessons.style.height = (lessonsMax + window.innerHeight * 1.15) + 'px';
  }

  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';

    header.classList.toggle('hidden', y > lastY + 2 && y > vh * .6);
    if (y < lastY - 2) header.classList.remove('hidden');
    velocity = clamp(velocity + Math.abs(y - lastY) * .15, 0, 40);
    if (y !== lastY) marqueeDir = y > lastY ? 1 : -1;
    lastY = y;
    if (reduce) return;

    // トップの文字：スクロールすると上へ抜けながら薄くなる
    var hp = clamp(y / vh, 0, 1);
    heroInner.style.transform = 'translateY(' + (-hp * 160) + 'px)';
    heroInner.style.opacity = 1 - hp * 1.3;
    if (canvas) canvas.style.filter = 'blur(' + (hp * 6).toFixed(1) + 'px)';

    // ひとこと：読み進めるほど文字が明るくなる
    var sr = statement.getBoundingClientRect();
    var sp = clamp((vh * .85 - sr.top) / (sr.height + vh * .35), 0, 1);
    var lit = Math.floor(sp * stChars.length);
    stChars.forEach(function (c, i) { c.classList.toggle('lit', i < lit); });

    // 写真の枠が広がる
    expandEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = clamp((vh - r.top) / (vh * .8), 0, 1);
      el.style.setProperty('--p', (1 - Math.pow(1 - p, 3)).toFixed(3));
    });

    // 講座：縦にスクロールすると、横に流れる
    if (lessons) {
      var lr = lessons.getBoundingClientRect();
      var total = lessons.offsetHeight - vh;
      var lp = total > 0 ? clamp(-lr.top / total, 0, 1) : 0;
      var shift = 'translateX(' + (-lp * lessonsMax).toFixed(1) + 'px)';
      track.style.transform = shift;
      lessonsHead.style.transform = window.innerWidth > 900 ? shift : 'none';
    }

    // お問い合わせの巨大な文字：スクロールで横に流れる
    var cr = giant.parentElement.getBoundingClientRect();
    var cp = clamp((vh - cr.top) / (vh + cr.height), 0, 1);
    giant.style.transform = 'translate(' + (20 - cp * 60) + '%, -50%)';
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { resizeCanvas(); layoutLessons(); onScroll(); });
  window.addEventListener('load', function () { layoutLessons(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layoutLessons(); onScroll(); });
  layoutLessons();
  onScroll();

  // ---------------------------------------------------------
  // 6. ずっと動き続けるもの（リボン・流れる文字・マウスの丸）
  // ---------------------------------------------------------
  var cursor = document.querySelector('.cursor');
  var cur = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    cur.tx = e.clientX; cur.ty = e.clientY;
    cursor.classList.add('is-on');
  });
  document.querySelectorAll('a, .lesson').forEach(function (el) {
    el.addEventListener('pointerenter', function () { cursor.classList.add('is-big'); });
    el.addEventListener('pointerleave', function () { cursor.classList.remove('is-big'); });
  });

  // ボタンがマウスに少し吸い寄せられる
  document.querySelectorAll('.magnetic').forEach(function (btn) {
    btn.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = btn.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      btn.style.transform = 'translate(' + dx * .25 + 'px,' + dy * .35 + 'px)';
    });
    btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
  });

  var start = performance.now();
  function loop(now) {
    var t = (now - start) / 1000;
    // リボン（トップが見えているときだけ描く）
    if (canvas && window.scrollY < window.innerHeight) {
      mouse.x += (mouse.tx - mouse.x) * .08; mouse.y += (mouse.ty - mouse.y) * .08;
      mouse.on += (mouse.ton - mouse.on) * .05;
      drawRibbons(t);
    }
    // 流れる文字：ふだんはゆっくり、スクロールすると勢いがつく（向きも変わる）
    velocity *= .92;
    marqueeX -= (1.1 + velocity) * marqueeDir;
    var half = marquee.scrollWidth / 2;
    if (marqueeX <= -half) marqueeX += half;
    if (marqueeX > 0) marqueeX -= half;
    marquee.style.transform = 'translateX(' + marqueeX.toFixed(1) + 'px)';
    // マウスの丸
    cur.x += (cur.tx - cur.x) * .2; cur.y += (cur.ty - cur.y) * .2;
    cursor.style.transform = 'translate(' + cur.x + 'px,' + cur.y + 'px)';
    requestAnimationFrame(loop);
  }
  if (!reduce) requestAnimationFrame(loop);

  // ---------------------------------------------------------
  // 7. お問い合わせボタン：行き先が決まるまでは、お知らせを出すだけ
  //    （index.html の href="#" を書き換えれば、この処理は動きません）
  // ---------------------------------------------------------
  var contactBtn = document.getElementById('contact-btn');
  contactBtn.addEventListener('click', function (e) {
    if (contactBtn.getAttribute('href') === '#') { e.preventDefault(); alert('お問い合わせ先は準備中です。'); }
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
