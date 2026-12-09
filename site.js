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
    var bars = $("#pvBars"), now = $("#pvNow"), nxt = $("#pvNext"), cur = 0;
    if (bars) bars.innerHTML = V.map(function () { return "<i><b></b></i>" }).join("");
    var mark = function (i) {
      cur = i;
      if (bars) bars.querySelectorAll("i").forEach(function (x, j) { x.className = j < i ? "done" : j === i ? "on" : ""; x.firstChild.style.width = j < i ? "100%" : "0" });
      if (now) now.innerHTML = "<span>" + (i + 1) + " of " + V.length + "</span>" + esc(V[i][1]);
      if (nxt) nxt.classList.remove("show");
    };
    mark(0);
    pv.addEventListener("timeupdate", function () {
      if (!pv.duration) return;
      var b = bars && bars.querySelectorAll("i")[cur]; if (b) b.firstChild.style.width = (pv.currentTime / pv.duration * 100) + "%";
      if (nxt && cur < V.length - 1) {
        var left = pv.duration - pv.currentTime;
        if (left < 6) { nxt.innerHTML = "Up next in " + Math.ceil(left) + "s<b>" + esc(V[cur + 1][1]) + "</b>"; nxt.classList.add("show") } else nxt.classList.remove("show");
      }
    });
    var start = function () { pv.parentNode.classList.add("playing"); pv.controls = true; var p = pv.play(); if (p && p.catch) p.catch(function () {}) };
    pp.addEventListener("click", start);
    pv.addEventListener("play", function () { pv.parentNode.classList.add("playing"); pv.controls = true });
    pl.addEventListener("click", function (e) {
      var b = e.target.closest(".pli"); if (!b) return; var v = V[+b.dataset.i];
      pl.querySelectorAll(".pli").forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on) });
      pv.src = v[3]; pv.poster = "/videos/" + v[0] + ".jpg"; pv.setAttribute("aria-label", v[1]); mark(+b.dataset.i); start();
    });
    var mv = $("#moreV"), h3 = $("#how3");
    if (mv) mv.addEventListener("click", function () {
      var open = pl.hidden; pl.hidden = !open; if (h3) h3.hidden = open; mv.setAttribute("aria-expanded", open);
      mv.innerHTML = open ? 'Back to how it works <span aria-hidden="true">\u2191</span>' : 'Watch 5 more short how-to videos <span aria-hidden="true">\u2193</span>';
    });
    pv.addEventListener("ended", function () {
      var cur = pl.querySelector(".pli.on"), nx = cur && cur.parentNode.nextElementSibling;
      if (nx) nx.querySelector(".pli").click();
    });
  }

  /* to-do list handed to the Studio */
  var T = [["Figure out what to post", 0], ["Write the script", 0], ["Rewrite the script", 0], ["Set up a teleprompter", 0], ["Read and record", 1], ["Edit and add captions", 0], ["Size it for every app", 0]];
  var tl = $("#tlist"), td = $("#todo");
  if (tl && td) {
    tl.innerHTML = T.map(function (t) { return '<div class="ti ' + (t[1] ? "me" : "s") + '"><i aria-hidden="true"></i><span>' + esc(t[0]) + "</span><em>" + (t[1] ? "You" : "Studio") + "</em></div>" }).join("");
    if (reduce) td.classList.add("done"); else seen(td, function () { setTimeout(function () { td.classList.add("done") }, 900) }, "0px 0px -30% 0px");
  }

  /* inside one phone: where clients ask, the AI, the script, recording, the finished video */
  var PR = [
    { who: "Mortgage agent", qs: [["Google", "should I renew with my bank or switch lenders"], ["Reddit", "Bank sent my renewal offer. Should I shop around?"], ["Forums", "Is switching lenders at renewal worth it?"]], h: "Your bank is hoping you don’t know you can switch at renewal.", l: ["When your term ends, you’re free to move your mortgage.", "Another lender may offer you a better rate."], c: "Grab my free renewal checklist from the link in my bio.", cap: 'you can <span>switch</span>' },
    { who: "Life insurance advisor", qs: [["Google", "does work life insurance end when I quit"], ["Reddit", "Leaving my job. What happens to my group life insurance?"], ["Forums", "Is work life insurance enough?"]], h: "Your work life insurance usually ends the day your job does.", l: ["Most group plans give you about 31 days to convert it.", "Converting can cost more than a plan you buy on your own."], c: "Grab my free coverage checklist from the link in my bio.", cap: 'the day your <span>job</span> does' },
    { who: "Real estate agent", qs: [["Google", "is downsizing still worth it"], ["Reddit", "Parents want to downsize but smaller homes cost the same?"], ["Forums", "Hidden costs of downsizing in Ontario"]], h: "A client asked me if downsizing is still worth it.", l: ["Smaller homes can cost more than you expect.", "Add up legal fees, land transfer tax and moving costs first."], c: "Grab my free downsizing cost sheet from the link in my bio.", cap: 'still <span>worth it?</span>' },
    { who: "Financial advisor", qs: [["Google", "should I take cpp at 60 or 70"], ["Reddit", "Taking CPP early vs late. What did you do?"], ["Forums", "How much less is CPP at 60?"]], h: "Taking CPP at 60 or 70 can change your income for life.", l: ["Taking it at 60 lowers your payment by up to 36%.", "Waiting until 70 raises it by up to 42%."], c: "Grab my free CPP timing guide from the link in my bio.", cap: 'your income <span>for life</span>' }
  ];
  var AIS = ["Finding the question clients ask most", "Matching it to your client card", "Writing hooks and picking the best", "Writing your script", "Fitting it to your filming style"];
  var LAB = ["Your clients ask online", "The Studio's AI gets to work", "Your script is ready", "You read and record", "Your video is ready to post"];
  var pb = $("#pb");
  if (pb) {
    var pbi = 0, PBT = [], q = function (x) { return pb.querySelector(x) }, later = function (f, ms) { PBT.push(setTimeout(f, ms)) };
    var pbS = pb.querySelectorAll(".pb-s"), pbD = pb.querySelectorAll(".pb-dots i"), pbV = q(".pb-full video");
    var stage = function (k) {
      pbS.forEach(function (x, j) { x.classList.toggle("on", j === k) });
      pbD.forEach(function (d, j) { d.classList.toggle("on", j <= k) });
      q(".pb-lab").textContent = LAB[k];
      if (k === 3) { pbV.currentTime = 0; var pp = pbV.play(); if (pp && pp.catch) pp.catch(function () {}) } else pbV.pause();
    };
    var fill = function (r, full) {
      q(".pb-qs").innerHTML = r.qs.map(function (x, j) { return '<div class="pb-qq' + (full && j === 0 ? " pick in" : full ? " in" : "") + '"><small>' + x[0] + "</small>" + esc(x[1]) + "</div>" }).join("");
      q(".pb-ai").innerHTML = AIS.map(function (x) { return "<div" + (full ? ' class="ok"' : "") + '><b aria-hidden="true">✓</b>' + x + "</div>" }).join("");
      q(".pb-hk").textContent = full ? r.h : "";
      q(".pb-ln").innerHTML = r.l.concat([r.c]).map(function (t) { return "<p" + (full ? ' class="in"' : "") + ">" + esc(t) + "</p>" }).join("");
      q(".pb-tpi").innerHTML = [r.h].concat(r.l).map(function (t) { return "<p>" + esc(t) + "</p>" }).join("");
      q(".pb-vh").textContent = r.h; q(".pb-vl").textContent = "Your Name, " + r.who; q(".pb-cap").innerHTML = r.cap;
    };
    var run = function () {
      PBT.forEach(clearTimeout); PBT = []; var r = PR[pbi]; fill(r); q(".pb-qs").classList.remove("x"); stage(0);
      var qq = q(".pb-qs").children;
      Array.prototype.forEach.call(qq, function (x, j) { later(function () { x.classList.add("in") }, 300 + j * 450) });
      later(function () { qq[0].classList.add("pick"); q(".pb-qs").classList.add("x") }, 1900);
      later(function () {
        stage(1); var ai = q(".pb-ai").children;
        Array.prototype.forEach.call(ai, function (x, j) { later(function () { x.classList.add("on") }, j * 380); later(function () { x.classList.remove("on"); x.classList.add("ok") }, j * 380 + 340) });
        later(function () {
          stage(2); var hk = q(".pb-hk"), n = 0;
          (function th() {
            hk.textContent = r.h.slice(0, n);
            if (n < r.h.length) { n += 2; later(th, 18); return }
            q(".pb-ln").querySelectorAll("p").forEach(function (p, j) { later(function () { p.classList.add("in") }, 150 + j * 260) });
            later(function () { stage(3); later(function () { stage(4); later(function () { pbi = (pbi + 1) % PR.length; run() }, 3600) }, 3400) }, 1500);
          })();
        }, AIS.length * 380 + 250);
      }, 3000);
    };
    if (reduce) { fill(PR[0], true); stage(4) } else seen(pb, run, "0px 0px -20% 0px");
  }

  /* everything you get: each row checks off as it scrolls in */
  var S = [
    ["A question your clients ask, picked for you", "Instead of guessing what to post"],
    ["A hook and a full script written for you", "Instead of a blank page"],
    ["A teleprompter on your phone", "Instead of learning your lines"],
    ["Editing that cuts your pauses and retakes", "Instead of hiring a video editor"],
    ["Captions, a headline and your licence line", "Instead of an hour in an editing app"],
    ["Sized for every social app", "Instead of resizing it five times"],
    ["A link page that turns viewers into leads", "Instead of building a website"]
  ];
  var sl = $("#stackList"), scr = document.querySelectorAll("#phScr .pscr");
  if (sl) {
    sl.innerHTML = S.map(function (r, i) { return '<li><button type="button" class="srow' + (i === 0 ? " on" : "") + '" data-i="' + i + '" aria-pressed="' + (i === 0) + '"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><b>' + esc(r[0]) + "</b><span>" + esc(r[1]) + '</span><em class="see">See it <span aria-hidden="true">\u2192</span></em><u class="bar-t" aria-hidden="true"></u></button></li>' }).join("");
    var cur = 0, sTouched = false;
    var setS = function (i) {
      cur = i;
      sl.querySelectorAll(".srow").forEach(function (b, j) { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i) });
      scr.forEach(function (x, j) { x.classList.toggle("on", j === i) });
      if (psT) psT.innerHTML = "<small>" + (i + 1) + " of " + S.length + "</small><b>" + esc(S[i][0]) + "</b><span>" + esc(S[i][1]) + "</span>";
    };
    var psT = $("#psT");
    [["#psPrev", -1], ["#psNext", 1]].forEach(function (d) { var b = $(d[0]); if (b) b.addEventListener("click", function () { sTouched = true; setS((cur + d[1] + S.length) % S.length) }) });
    setS(0);
    sl.addEventListener("click", function (e) { var b = e.target.closest(".srow"); if (!b) return; sTouched = true; sl.classList.remove("auto"); setS(+b.dataset.i) });
    if (reduce) sl.classList.add("in");
    else seen(sl, function () {
      sl.classList.add("in", "auto");
      var t = setInterval(function () { if (sTouched) { sl.classList.remove("auto"); return clearInterval(t) } setS((cur + 1) % S.length) }, 3800);
    }, "0px 0px -25% 0px");
  }

  /* packs: same list as the Studio's sign-up page */
  var P = [
    ["3 videos", "Start here, and you don\u2019t need a card", "", "Free"],
    ["10 videos", "For getting started", "$2.90 each", "$29"],
    ["30 videos", "For posting every week", "$2.30 each", "$69"],
    ["75 videos", "For serious creators", "$1.99 each", "$149"]
  ];
  var pk = $("#packs");
  if (pk) pk.innerHTML = P.map(function (p, i) { return '<li class="prow' + (i === 0 ? " free" : "") + '"><span class="pn"><b>' + p[0] + "</b><small>" + p[1] + '</small></span><span class="pe">' + p[2] + '</span><span class="pp">' + p[3] + "</span></li>" }).join("");

  /* FAQ */
  var F = [
    ["Do I have to be good on camera?", "No. Your script scrolls while you talk, and the Studio cuts your pauses and retakes."],
    ["Isn\u2019t this just ChatGPT?", "The Studio gives you client questions, a script made for short video, a teleprompter and a finished, edited video."],
    ["Will my videos follow the rules?", "Your licence line goes on the end of every video, and you can change any word before you film. You\u2019re still responsible for what you post."],
    ["Does AI make the video for me?", "The Studio writes the script and does the editing, but it\u2019s you on camera. You can change any word."],
    ["What do I need?", "You just need your phone."],
    ["Can I get a refund?", "No. Video packs aren’t refundable. If a video doesn’t come out the way you want, you can change it for free as many times as you like. If something goes wrong on our end, email support@remic.ca and we’ll make it right."],
    ["Is there an app?", "Not yet. The Studio works in any browser today, and the iPhone and Android apps are coming soon."],
    ["Is there a monthly fee?", "No. You buy a pack of videos only when you need more."]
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
