(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s) };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var seen = function (el, fn, margin) {
    if (!el) return; if (!("IntersectionObserver" in window)) return fn();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn() } }, { rootMargin: margin || "0px 0px -15% 0px" }); io.observe(el);
  };

  /* hero videos: pause when reduced motion is on */
  if (reduce) document.querySelectorAll(".duo video").forEach(function (v) { v.removeAttribute("autoplay"); v.pause() });

  /* video player with the Studio's own explainer videos */
  var V = [
    ["welcome", "Welcome to the Studio", "1 min", "/videos/welcome.mp4"],
    ["client-cards", "What's a client card?", "44 sec", "https://app.finfluencestudio.com/videos/client-cards.mp4"],
    ["series", "What's a series?", "45 sec", "https://app.finfluencestudio.com/videos/series.mp4"],
    ["hooks", "What makes a good hook?", "1 min", "https://app.finfluencestudio.com/videos/hooks.mp4"],
    ["results", "How Results works", "42 sec", "https://app.finfluencestudio.com/videos/results.mp4"],
    ["link-page", "What's a link page?", "45 sec", "https://app.finfluencestudio.com/videos/link-page.mp4"]
  ];
  var pv = $("#pv"), pp = $("#pvPlay"), pl = $("#plist");
  if (pv && pl) {
    pl.innerHTML = V.map(function (v, i) { return '<li><button type="button" class="pli' + (i === 0 ? " on" : "") + '" data-i="' + i + '" aria-pressed="' + (i === 0) + '"><img src="/videos/' + v[0] + '.jpg" alt="" width="720" height="900" loading="lazy"><span><b>' + esc(v[1]) + "</b><small>" + v[2] + "</small></span></button></li>" }).join("");
    var start = function () { pv.parentNode.classList.add("playing"); pv.controls = true; var p = pv.play(); if (p && p.catch) p.catch(function () {}) };
    pp.addEventListener("click", start);
    pv.addEventListener("play", function () { pv.parentNode.classList.add("playing"); pv.controls = true });
    pl.addEventListener("click", function (e) {
      var b = e.target.closest(".pli"); if (!b) return; var v = V[+b.dataset.i];
      pl.querySelectorAll(".pli").forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on) });
      pv.src = v[3]; pv.poster = "/videos/" + v[0] + ".jpg"; pv.setAttribute("aria-label", v[1]); start();
    });
    pv.addEventListener("ended", function () {
      var cur = pl.querySelector(".pli.on"), nx = cur && cur.parentNode.nextElementSibling;
      if (nx) nx.querySelector(".pli").click();
    });
  }

  /* what's stopping you: pick a reason, see the fix */
  var pkT = $("#pickTabs"), pkP = $("#pickPanel");
  if (pkT) {
    var pks = pkT.querySelectorAll(".pk"), pvs = pkP.querySelectorAll(".pv"), auto = true, pi = 0, pkTimer;
    var pickI = function (i, user) {
      pi = i;
      pks.forEach(function (b, k) { b.setAttribute("aria-selected", k === i ? "true" : "false"); b.tabIndex = k === i ? 0 : -1 });
      pvs.forEach(function (v, k) { var on = k === i; v.classList.toggle("on", on); v.querySelectorAll("video").forEach(function (vd) { if (on && !reduce) { var p = vd.play(); if (p && p.catch) p.catch(function () {}) } else vd.pause() }) });
      if (user) { auto = false; clearInterval(pkTimer) }
    };
    pkT.addEventListener("click", function (e) { var b = e.target.closest(".pk"); if (b) pickI(+b.dataset.i, true) });
    pkT.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); pickI((pi + 1) % pks.length, true); pks[pi].focus() } if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); pickI((pi + 3) % pks.length, true); pks[pi].focus() } });
    if (!reduce) seen(pkT, function () { pkTimer = setInterval(function () { if (auto) pickI((pi + 1) % pks.length) }, 4500) });
  }

  /* search: types one real client question after another */
  var Q = [
    ["should I renew with my bank or switch lenders", "Mortgage", "Did you know you can switch lenders when your mortgage renews, and you usually don’t pay a penalty?"],
    ["does my work life insurance end when I leave my job", "Life insurance", "Did you know the life insurance from your job usually ends the day the job does?"],
    ["is it worth downsizing when smaller homes cost so much", "Real estate", "A client asked me if downsizing is still worth it when smaller homes cost so much, and here is what I told her."],
    ["should I take CPP at 60, 65 or 70", "Financial advisor", "Taking CPP at 60 or at 70 can change your income for life, so here is how to tell which one fits you."]
  ];
  /* questions in, script out */
  var SC = [
    ["Mortgage", "Should I renew with my bank or switch lenders?", ["Did you know you can switch lenders when your mortgage renews, and you usually don\u2019t pay a penalty?", "Your bank mails your renewal offer early, hoping you'll just sign it.", "At renewal, you can usually move to another lender without a penalty.", "Before you sign, ask a broker to compare offers for you."]],
    ["Life insurance", "Does my work life insurance end when I leave my job?", ["Did you know the life insurance from your job usually ends the day the job does?", "Group coverage is usually tied to your employer.", "It's often only one or two times your salary.", "Check your benefits booklet before you count on it."]],
    ["Real estate", "Is downsizing worth it when smaller homes cost so much?", ["A client asked me if downsizing is still worth it, and here's what I told her.", "First, add up selling costs, moving and land transfer tax.", "Then compare that with the money you'd actually free up.", "The answer is different for every family, so run your own numbers."]],
    ["Financial advisor", "Should I take CPP at 60, 65 or 70?", ["Taking CPP at 60 or at 70 can change your income for life.", "Taking it at 60 lowers your monthly payment for the rest of your life.", "Waiting until 70 raises it for the rest of your life.", "Your health and your other income decide which one fits you."]]
  ];
  var EXTRA = [["Mortgage", "Can my parents help with my down payment?"], ["Life insurance", "Do I need a medical exam for life insurance?"], ["Real estate", "How much does it cost to sell a house in Ontario?"], ["Financial advisor", "How much do I need to retire in Canada?"]];
  var qf = $("#qfeed"), sc2 = $("#scard");
  if (qf && sc2) {
    var feed = [];
    SC.forEach(function (s, k) { feed.push({ t: s[0], q: s[1], k: k }); feed.push({ t: EXTRA[k][0], q: EXTRA[k][1] }) });
    qf.innerHTML = feed.map(function (f, n) { return '<li class="qc" data-n="' + n + '"><small>' + esc(f.t) + "</small>" + esc(f.q) + "</li>" }).join("");
    var lis = qf.querySelectorAll(".qc"), slots = sc2.querySelectorAll(".sl p"), si = 0;
    var showS = function () {
      var s = SC[si];
      lis.forEach(function (li) { li.classList.toggle("on", feed[+li.dataset.n].k === si) });
      sc2.classList.remove("in"); void sc2.offsetWidth;
      slots.forEach(function (p, k) { p.textContent = s[2][k] });
      sc2.classList.add("in");
    };
    showS();
    if (!reduce) seen(qf, function () { setInterval(function () { si = (si + 1) % SC.length; showS() }, 5000) });
  }

  /* packs: same list as the Studio's sign-up page */
  var P = [
    ["3 videos", "To start. No card needed.", "", "Free"],
    ["10 videos", "For getting started", "$2.90 each", "$29"],
    ["30 videos", "For posting every week", "$2.30 each", "$69"],
    ["75 videos", "For serious creators", "$1.99 each", "$149"]
  ];
  var pk = $("#packs"), pg = $("#packGo");
  if (pk) {
    pk.innerHTML = P.map(function (p, i) { return '<button class="prow' + (i === 0 ? " free" : "") + '" type="button" role="radio" data-i="' + i + '" aria-checked="' + (i === 0) + '"><i class="rad" aria-hidden="true"></i><span class="pn"><b>' + p[0] + "</b><small>" + p[1] + '</small></span><span class="pe">' + p[2] + '</span><span class="pp">' + p[3] + "</span></button>" }).join("");
    pk.addEventListener("click", function (e) {
      var b = e.target.closest(".prow"); if (!b) return; var i = +b.dataset.i;
      pk.querySelectorAll(".prow").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false") });
      if (pg) pg.innerHTML = (i === 0 ? "Make my 3 free videos" : "Start free, then get " + P[i][0] + " for " + P[i][3]) + ' <span aria-hidden="true">→</span>';
    });
  }

  /* FAQ */
  var F = [
    ["Do I have to be good on camera?", "No. Your script scrolls while you talk, and the Studio cuts out your pauses and retakes. You just talk like you would to a client."],
    ["Isn’t this just ChatGPT?", "ChatGPT gives you text. The Studio gives you this week's client questions, a script in a format that works, a teleprompter and the finished, edited video, all in Canadian terms."],
    ["Will my videos follow the rules?", "Every script is checked for rate promises, guarantees and risky claims before you film, and your licence line goes on the end of every video. You're still responsible for what you post."],
    ["Does AI make the video for me?", "The Studio writes with you and does the editing, but it’s you on camera, telling your own stories. You can change any word."],
    ["What do I need?", "Just your phone. You can also use a computer with a camera."],
    ["Is there an app?", "Yes. The Studio works in any browser today at app.finfluencestudio.com, and the iPhone and Android apps are on the way."],
    ["Is there a monthly fee?", "No. You get 3 videos free, then buy a pack of videos when you need more. There is nothing to cancel."]
  ];
  var fq = $("#faqList");
  if (fq) fq.innerHTML = F.map(function (q, i) { return "<details" + (i === 0 ? " open" : "") + "><summary>" + esc(q[0]) + "</summary><p>" + esc(q[1]) + "</p></details>" }).join("");

  /* sticky CTA on phones */
  var sc = $(".sticky-cta"), hero = $(".hero"), close = $(".close");
  if (sc && hero && "IntersectionObserver" in window) {
    var past = false, atEnd = false, upd = function () { sc.classList.toggle("on", past && !atEnd) };
    new IntersectionObserver(function (es) { past = !es[0].isIntersecting; upd() }).observe(hero);
    if (close) new IntersectionObserver(function (es) { atEnd = es[0].isIntersecting; upd() }).observe(close);
  }
})();
