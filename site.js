(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s) };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* welcome video */
  var vid = $("#welcome"), play = $("#play");
  if (vid && play) {
    var go = function () { vid.parentNode.classList.add("playing"); vid.controls = true };
    play.addEventListener("click", function () { go(); vid.play() });
    vid.addEventListener("play", go);
  }

  /* tabs helper with arrow keys */
  function tabs(box, items, onPick, start) {
    if (!box) return;
    box.innerHTML = items.map(function (t, i) { return '<button class="tab" type="button" role="tab" data-i="' + i + '" aria-selected="false" tabindex="-1">' + esc(t) + "</button>" }).join("");
    var btns = box.querySelectorAll(".tab");
    function pick(i, focus) {
      btns.forEach(function (b, j) { b.setAttribute("aria-selected", j === i ? "true" : "false"); b.tabIndex = j === i ? 0 : -1 });
      if (focus) btns[i].focus();
      onPick(i);
    }
    box.addEventListener("click", function (e) { var b = e.target.closest(".tab"); if (b) pick(+b.dataset.i) });
    box.addEventListener("keydown", function (e) {
      var b = e.target.closest(".tab"); if (!b) return; var i = +b.dataset.i;
      if (e.key === "ArrowRight") { e.preventDefault(); pick((i + 1) % btns.length, true) }
      if (e.key === "ArrowLeft") { e.preventDefault(); pick((i - 1 + btns.length) % btns.length, true) }
    });
    pick(start || 0);
  }

  /* style switcher: real Studio output */
  var S = [
    { k: "bold", label: "Bold", note: "Bold has a dark hook bar, big all-caps captions that light up each word, and the most movement." },
    { k: "clean", label: "Clean", note: "Clean is the calmest look, with light colours, simple captions and fewer camera moves." },
    { k: "signature", label: "Signature", note: "Signature has a white hook bar on top, bold captions with your key words lit up, and cards that slide up as you talk." }
  ];
  var sT = $("#styleTalk"), sC = $("#styleCard"), sN = $("#styleNote");
  tabs($("#styleTabs"), S.map(function (s) { return s.label }), function (i) {
    var s = S[i]; if (!sT) return;
    sT.src = "/img/style-" + s.k + "-talk.jpg"; sT.alt = "A finished video in the " + s.label + " style, with captions";
    sC.src = "/img/style-" + s.k + "-card.jpg"; sC.alt = "A " + s.label + " style card: What a lot of banks want, 2 years of tax returns";
    sN.textContent = s.note;
  });

  /* search demo */
  var T = [
    { label: "Mortgage", q: "should i renew with my bank or", sug: ["should I renew with my bank or switch lenders", "should I just sign my mortgage renewal letter", "what can I do if I can't afford my renewal payment"], format: "Did you know", hook: "Did you know you can switch lenders when your mortgage renews, and you usually don’t pay a penalty?" },
    { label: "Life insurance", q: "do i need more life insurance", sug: ["do I need more life insurance after a second baby", "should I cancel my life insurance to save money", "does my work life insurance end when I leave"], format: "Did you know", hook: "Did you know the life insurance from your job usually ends the day the job does?" },
    { label: "Real estate", q: "is it worth downsizing", sug: ["is it worth downsizing when smaller homes cost so much", "how much does it cost to sell a house and move", "should we buy a condo or a bungalow"], format: "A client asked me", hook: "A client asked me if downsizing is still worth it when smaller homes cost so much, and here is what I told her." },
    { label: "Financial advisor", q: "should i take cpp at", sug: ["should I take CPP at 60, 65 or 70", "how much do I need to retire in Canada", "will I lose my OAS if I earn too much"], format: "This or that", hook: "Taking CPP at 60 or at 70 can change your income for life, so here is how to tell which one fits you." }
  ];
  var gT = $("#gType"), gS = $("#gSug"), hF = $("#hFmt"), hL = $("#hLine"), timer;
  tabs($("#tradeTabs"), T.map(function (t) { return t.label }), function (i) {
    var t = T[i]; if (!gT) return; clearInterval(timer);
    gS.innerHTML = t.sug.map(function (s, j) { return '<li style="--d:' + j + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' + esc(s) + "</li>" }).join("");
    hF.textContent = "“" + t.format + "”"; hL.textContent = t.hook;
    if (reduce) { gT.textContent = t.q; gS.classList.add("on"); return }
    var n = 0; gT.textContent = ""; gS.classList.remove("on");
    timer = setInterval(function () { n++; gT.textContent = t.q.slice(0, n); if (n >= t.q.length) { clearInterval(timer); gS.classList.add("on") } }, 38);
  });

  /* packs: same list as the Studio's sign-up page */
  var P = [
    ["3 videos", "To start. No card needed.", "", "Free", "/img/favicon.svg"],
    ["10 videos", "For getting started", "$2.90 each", "$29", "/img/pack-10.jpg"],
    ["30 videos", "For posting every week", "$2.30 each", "$69", "/img/pack-30.jpg"],
    ["75 videos", "For serious creators", "$1.99 each", "$149", "/img/pack-75.jpg"]
  ];
  var pk = $("#packs"), pg = $("#packGo");
  if (pk) {
    pk.innerHTML = P.map(function (p, i) { return '<button class="prow' + (i === 0 ? " free" : "") + '" type="button" role="radio" data-i="' + i + '" aria-checked="' + (i === 0) + '"><i class="rad" aria-hidden="true"></i><img class="pim" src="' + p[4] + '" alt="" width="48" height="48"><span class="pn"><b>' + p[0] + "</b><small>" + p[1] + '</small></span><span class="pe">' + p[2] + '</span><span class="pp">' + p[3] + "</span></button>" }).join("");
    pk.addEventListener("click", function (e) {
      var b = e.target.closest(".prow"); if (!b) return; var i = +b.dataset.i;
      pk.querySelectorAll(".prow").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false") });
      if (pg) pg.innerHTML = (i === 0 ? "Make my 3 free videos" : "Start free, then get " + P[i][0] + " for " + P[i][3]) + ' <span aria-hidden="true">→</span>';
    });
  }

  /* learn strip: the Studio's own explainer videos */
  var V = [
    ["welcome", "Welcome to the Studio", "1 min", "/videos/welcome.mp4"],
    ["client-cards", "What's a client card?", "44 sec", "https://app.finfluencestudio.com/videos/client-cards.mp4"],
    ["series", "What's a series?", "45 sec", "https://app.finfluencestudio.com/videos/series.mp4"],
    ["hooks", "What makes a good hook?", "1 min", "https://app.finfluencestudio.com/videos/hooks.mp4"],
    ["results", "How Results works", "42 sec", "https://app.finfluencestudio.com/videos/results.mp4"],
    ["link-page", "What's a link page?", "45 sec", "https://app.finfluencestudio.com/videos/link-page.mp4"]
  ];
  var rl = $("#reel"), dl = $("#vdlg"), dv = $("#vdlgV");
  if (rl) {
    rl.innerHTML = V.map(function (v, i) { return '<button class="rv" type="button" data-i="' + i + '" aria-label="Play: ' + esc(v[1]) + ", " + v[2] + '"><img src="/videos/' + v[0] + '.jpg" alt="" width="720" height="900" loading="lazy"><span class="rv-p" aria-hidden="true"><svg viewBox="0 0 24 24"><polygon points="8 5 20 12 8 19 8 5"/></svg></span><span class="rv-t"><b>' + esc(v[1]) + "</b><small>" + v[2] + "</small></span></button>" }).join("");
    rl.addEventListener("click", function (e) {
      var b = e.target.closest(".rv"); if (!b || !dl) return; var v = V[+b.dataset.i];
      dv.src = v[3]; dv.poster = "/videos/" + v[0] + ".jpg";
      if (dl.showModal) dl.showModal(); else dl.setAttribute("open", "");
      var p = dv.play(); if (p && p.catch) p.catch(function () {});
    });
    var shut = function () { dv.pause(); dv.removeAttribute("src"); dv.load(); if (dl.close) dl.close(); else dl.removeAttribute("open") };
    $("#vdlgX").addEventListener("click", shut);
    dl.addEventListener("click", function (e) { if (e.target === dl) shut() });
    dl.addEventListener("cancel", function () { dv.pause() });
  }

  /* FAQ */
  var Q = [
    ["Do I have to be good on camera?", "No. Your script scrolls while you talk, and the Studio cuts out your pauses and retakes. You just read and talk like you would to a client."],
    ["Isn’t this just ChatGPT?", "ChatGPT gives you text. The Studio gives you the questions your clients are asking this week, a script in a proven format, a compliance check, a teleprompter, the edited video and your licence line, all in Canadian terms."],
    ["Does AI make the video for me?", "The Studio helps you write and does the editing, but it’s you on camera, using your own stories. Your own first line always comes first, and you can change any word."],
    ["Who is it for?", "Mortgage agents, life insurance advisors, real estate agents and financial advisors in Canada. Each gets client types and questions made for their work."],
    ["What do I need?", "Just your phone. You can also use a computer with a camera."],
    ["Is there an app?", "Yes. The Studio works in any browser today at app.finfluencestudio.com, and the iPhone and Android apps are on the way."],
    ["Is there a monthly fee?", "No. You get 3 videos free, then buy a pack of videos when you need more. There is nothing to cancel."]
  ];
  var fq = $("#faqList");
  if (fq) fq.innerHTML = Q.map(function (q, i) { return "<details" + (i === 0 ? " open" : "") + "><summary>" + esc(q[0]) + "</summary><p>" + esc(q[1]) + "</p></details>" }).join("");

  /* sticky CTA on phones: show after the hero, hide at the end */
  var sc = $(".sticky-cta"), hero = $(".hero2"), close = $(".close");
  if (sc && hero && "IntersectionObserver" in window) {
    var past = false, atEnd = false, upd = function () { sc.classList.toggle("on", past && !atEnd) };
    new IntersectionObserver(function (es) { past = !es[0].isIntersecting; upd() }).observe(hero);
    if (close) new IntersectionObserver(function (es) { atEnd = es[0].isIntersecting; upd() }).observe(close);
  }
})();
