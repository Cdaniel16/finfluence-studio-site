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

  /* objections: type the excuse, strike it out, show the fix */
  var EX = [
    ["I never know what to say.", "You get real client questions and a script for each."],
    ["I freeze up on camera.", "Your script scrolls while you talk."],
    ["Editing takes me hours.", "You film it, and we edit it."],
    ["I don't have time.", "One question, one take, and you're done."]
  ];
  var exS = $("#exStage"), exSay = $("#exSay"), exFix = $("#exFix"), exD = $("#exDots");
  if (exS) {
    exD.innerHTML = EX.map(function () { return "<i></i>" }).join("");
    var ei = 0;
    var exRun = function () {
      var e = EX[ei], q = "\u201C" + e[0] + "\u201D";
      exS.className = "ex-stage"; exFix.textContent = e[1];
      exD.querySelectorAll("i").forEach(function (d, k) { d.classList.toggle("on", k === ei) });
      if (reduce) { exSay.textContent = q; exS.className = "ex-stage struck fixed"; return }
      var n = 0; exSay.textContent = "";
      var t = setInterval(function () {
        n++; exSay.textContent = q.slice(0, n);
        if (n >= q.length) { clearInterval(t);
          setTimeout(function () { exS.classList.add("struck"); exS.classList.add("fixed") }, 900);
          setTimeout(function () { exS.classList.add("out"); setTimeout(function () { ei = (ei + 1) % EX.length; exRun() }, 450) }, 4600);
        }
      }, 45);
    };
    seen(exS, exRun, "0px");
  }

  /* search: types one real client question after another */
  var Q = [
    ["should I renew with my bank or switch lenders", "Mortgage", "Did you know you can switch lenders when your mortgage renews, and you usually don’t pay a penalty?"],
    ["does my work life insurance end when I leave my job", "Life insurance", "Did you know the life insurance from your job usually ends the day the job does?"],
    ["is it worth downsizing when smaller homes cost so much", "Real estate", "A client asked me if downsizing is still worth it when smaller homes cost so much, and here is what I told her."],
    ["should I take CPP at 60, 65 or 70", "Financial advisor", "Taking CPP at 60 or at 70 can change your income for life, so here is how to tell which one fits you."]
  ];
  /* question to video: each step changes the phone screen */
  var POST = ["My renewal letter just came. Should I renew with my bank or switch lenders?", "Leaving my job next month. Does my work life insurance end when I leave?", "Is it worth downsizing when smaller homes cost so much?", "Should I take CPP at 60, 65 or 70? So confused."];
  var qb = $("#q2v"), rt = $("#recT"), qP = $("#qPost"), qH = $("#qHook"), qL = $("#qLine"), qV = $("#qVid"), qN = $("#qN"), qC = $("#qCap");
  var CAP = ["A client asks a question online", "The Studio writes your script", "You read it and record", "Your edited video is ready to post"];
  if (qb) {
    var qi = 0, recI;
    var stage = function (s) {
      qb.dataset.s = s; qN.textContent = s; qC.textContent = CAP[s - 1];
      qb.classList.remove("tick"); void qb.offsetWidth; qb.classList.add("tick");
      if (qV) { if (s === 4) { qV.currentTime = 0; var p = qV.play(); if (p && p.catch) p.catch(function () {}) } else qV.pause() }
    };
    var run = function () {
      var q = Q[qi]; clearInterval(recI); qP.textContent = POST[qi]; qH.textContent = q[2]; qL.innerHTML = "<p>" + esc(q[2]) + "</p>"; if (rt) rt.textContent = "0:00";
      stage(1);
      if (reduce) { stage(4); return }
      setTimeout(function () { stage(2) }, 2600);
      setTimeout(function () { stage(3); var s = 0; recI = setInterval(function () { s++; if (rt) rt.textContent = "0:0" + Math.min(s, 9) }, 600) }, 5400);
      setTimeout(function () { clearInterval(recI); stage(4) }, 8400);
      setTimeout(function () { qi = (qi + 1) % Q.length; run() }, 12400);
    };
    seen(qb, run, "0px");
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
