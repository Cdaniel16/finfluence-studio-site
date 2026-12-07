(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s) };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) };

  /* welcome video: big play button over the poster */
  var vid = $("#welcome"), play = $("#play");
  if (vid && play) {
    var go = function () { vid.parentNode.classList.add("playing"); vid.controls = true };
    play.addEventListener("click", function () { go(); vid.play() });
    vid.addEventListener("play", go);
  }

  /* tabs helper: arrow keys move between tabs */
  function tabs(box, items, cls, onPick) {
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
    pick(0);
  }

  /* who you help */
  var T = [
    { label: "Mortgage", client: "Homeowners with a renewal coming", qs: ["My renewal letter came. Should I just sign it?", "Should I renew with my bank or switch lenders?", "What can I do if I can't afford my renewal payment?"], format: "Did you know", hook: "Did you know you can switch lenders when your mortgage renews, and you usually don’t pay a penalty?" },
    { label: "Life insurance", client: "Young families", qs: ["We are having our second kid. Should we add more coverage or start a new policy?", "Money is tight. Should I cancel my life insurance to save a bit each month?", "Do I really have to do a medical exam or blood test?"], format: "Did you know", hook: "Did you know the life insurance from your job usually ends the day the job does?" },
    { label: "Real estate", client: "Downsizers", qs: ["Is it worth downsizing when smaller homes cost so much?", "How much does it cost to sell and move?", "Should we buy a condo or a bungalow?"], format: "A client asked me", hook: "A client asked me if downsizing is still worth it when smaller homes cost so much, and here is what I told her." },
    { label: "Financial advisor", client: "Pre-retirees", qs: ["Should I take CPP at 60, 65 or 70?", "How much do I need to retire in Canada?", "Will I lose my OAS if I earn too much?"], format: "This or that", hook: "Taking CPP at 60 or at 70 can change your income for life, so here is how to tell which one fits you." }
  ];
  var tp = $("#tradePanel");
  if (tp) tabs($("#tradeTabs"), T.map(function (t) { return t.label }), "", function (i) {
    var t = T[i];
    tp.innerHTML = '<div class="who"><span class="pill">' + esc(t.client) + "</span>are asking:</div>" +
      '<ul class="qs">' + t.qs.map(function (q) { return "<li>“" + esc(q) + "”</li>" }).join("") + "</ul>" +
      '<div class="hook"><small>Your opening line, in the “' + esc(t.format) + "” format:</small><p>" + esc(t.hook) + "</p></div>";
  });

  /* client types strip */
  var C = ["First-time buyers", "Homeowners with a renewal", "Newcomers to Canada", "Self-employed borrowers", "Homeowners 55+", "Property investors", "Young families", "Business owners", "Employees with group benefits", "People with a health history", "Sellers", "Move-up families", "Downsizers", "Pre-retirees", "Retirees", "Referral partners"];
  var tr = $("#track");
  if (tr) tr.innerHTML = C.concat(C).map(function (c, i) { return "<span" + (i >= C.length ? ' aria-hidden="true"' : "") + ">" + esc(c) + "</span>" }).join("");

  /* formats */
  var G = [["all", "All formats"], ["learn", "Education"], ["story", "Storytelling"], ["right", "Compare"], ["reveal", "Reveal"], ["feel", "Feeling"]];
  var F = [
    ["learn", "Did you know", "One surprising, true fact, then why it matters to the viewer."], ["learn", "A client asked me", "Say a real client question out loud, then answer it plainly."], ["learn", "Myth or fact", "A belief people repeat about money, then the truth."], ["learn", "Bank words in plain English", "One word the bank uses, explained by what it does to you."], ["learn", "3 things before you…", "A short list tied to a moment the viewer is about to face."], ["learn", "What this document means", "Hold up a real document and explain the line that matters."],
    ["story", "How my client got to yes", "A real situation, with names changed, from problem to result."], ["story", "Behind the scenes", "A step of your job clients never see, shown as you do it."], ["story", "This just happened at work", "Something from your workday, told while it’s fresh."],
    ["right", "This or that", "Two real options and how to tell which one fits."], ["right", "Guess the cost", "The viewer guesses a cost before you reveal it."], ["right", "What would you do?", "A real-life scenario with two or three choices."],
    ["reveal", "What this budget buys", "One budget, one place, and what it actually buys."], ["reveal", "Running the numbers", "One situation, run through a calculator on screen."], ["reveal", "Answering real posts", "A post people are reacting to online, answered by a pro."],
    ["feel", "What clients say vs what they mean", "A phrase clients say, and the worry behind it."], ["feel", "POV: you just…", "A moment the viewer is living, from their point of view."], ["feel", "Let’s say you…", "A realistic situation, played out to show what happens."]
  ];
  var fm = $("#fmts");
  if (fm) tabs($("#groupTabs"), G.map(function (g) { return g[1] }), "", function (i) {
    var k = G[i][0];
    fm.innerHTML = F.filter(function (f) { return k === "all" || f[0] === k }).slice(0, 9).map(function (f) { return '<div class="fmt"><b>' + esc(f[1]) + "</b><span>" + esc(f[2]) + "</span></div>" }).join("");
  });

  /* packs: the free start comes first and is picked by default */
  var P = [
    ["3 videos", "Free", "No card needed", "Hook, script, edit and captions for 3 full videos", true],
    ["10 videos", "$29", "$2.90 a video", "About 2 months at 1 video a week"],
    ["30 videos", "$69", "$2.30 a video", "About 7 months at 1 video a week"],
    ["75 videos", "$149", "$1.99 a video", "The lowest price per video"]
  ];
  var pk = $("#packs"), go = $("#packGo");
  if (pk) {
    pk.innerHTML = P.map(function (p, i) { return '<button class="pack' + (p[4] ? " free" : "") + '" type="button" role="radio" data-i="' + i + '" aria-checked="' + (i === 0) + '">' + (p[4] ? '<i class="tag">Start here</i>' : "") + "<b>" + p[0] + "</b><strong>" + p[1] + "</strong><span>" + p[2] + "</span><em>" + p[3] + "</em></button>" }).join("");
    pk.addEventListener("click", function (e) {
      var b = e.target.closest(".pack"); if (!b) return; var i = +b.dataset.i;
      pk.querySelectorAll(".pack").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false") });
      if (go) go.innerHTML = (i === 0 ? "Make my 3 free videos" : "Start free, then get " + P[i][0] + " for " + P[i][1]) + ' <span aria-hidden="true">\u2192</span>';
    });
  }

  /* FAQ */
  var Q = [
    ["Do I have to be good on camera?", "No. Your script scrolls while you talk, and the Studio cuts out your pauses and retakes. Your first video takes about 15 minutes."],
    ["Isn’t this just ChatGPT?", "ChatGPT gives you text. The Studio gives you the questions your clients are asking this week, a script in a proven format, a compliance check, a teleprompter, the edited video and your licence line, all in Canadian terms."],
    ["Does AI make the video for me?", "The Studio helps you write and does the editing, but it’s you on camera, using your own stories. Your own first line always comes first, and you can change any word."],
    ["Who is it for?", "Mortgage agents, life insurance advisors, real estate agents and financial advisors in Canada. Each gets client types and questions made for their work."],
    ["What do I need?", "Just your phone. You can also use a computer with a camera."],
    ["Is there an app?", "Yes. The Studio works in any browser today at app.finfluencestudio.com, and the iPhone and Android apps are on the way."],
    ["Is there a monthly fee?", "No. You get 3 videos free, then buy a pack of videos when you need more. There is nothing to cancel."]
  ];
  var fq = $("#faqList");
  if (fq) fq.innerHTML = Q.map(function (q) { return "<details><summary>" + esc(q[0]) + "</summary><p>" + esc(q[1]) + "</p></details>" }).join("");
})();
