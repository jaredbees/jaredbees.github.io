// Every <div class="clip" data-src="videos/name.mp4" data-label="..."> shows the video's
// first frame with a play button if the file exists, otherwise a labeled placeholder.
// Clicking opens the video large with play/scrub controls. Optional chapters:
//   data-chapters='[["0:00","Team summary"],["0:42","Hitting"]]'
// are listed under the clip and beside the large player; clicking one jumps there.
(function () {
  function secs(ts) {
    return ts.split(":").reduce(function (a, p) { return a * 60 + Number(p); }, 0);
  }

  // ---- the large player (one for the whole page) ----
  var lb = document.createElement("div");
  lb.className = "lb";
  lb.hidden = true;
  lb.innerHTML =
    '<div class="lb-inner" role="dialog" aria-modal="true">' +
      '<div class="lb-head"><strong class="lb-title"></strong>' +
      '<button class="lb-close" aria-label="Close">×</button></div>' +
      '<div class="lb-body"><video controls playsinline muted></video>' +
      '<ol class="lb-chapters chapters"></ol></div>' +
    '</div>';
  document.body.appendChild(lb);
  var lbVideo = lb.querySelector("video");
  var lbChapters = lb.querySelector(".lb-chapters");

  function chapterList(list, chapters, onPick) {
    list.innerHTML = "";
    chapters.forEach(function (c) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.innerHTML = '<span class="ts">' + c[0] + '</span><span>' + c[1] + '</span>';
      b.addEventListener("click", function (e) { e.stopPropagation(); onPick(secs(c[0])); });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function open(src, label, chapters, start) {
    lb.querySelector(".lb-title").textContent = label;
    lb.classList.toggle("has-chapters", chapters.length > 0);
    chapterList(lbChapters, chapters, function (t) { lbVideo.currentTime = t; lbVideo.play().catch(function () {}); });
    lbVideo.src = src;
    lbVideo.addEventListener("loadedmetadata", function once() {
      lbVideo.removeEventListener("loadedmetadata", once);
      lbVideo.currentTime = start || 0;
      lbVideo.play().catch(function () {});
    });
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  }
  function close() {
    lbVideo.pause();
    lbVideo.removeAttribute("src");
    lbVideo.load();
    lb.hidden = true;
    document.body.style.overflow = "";
  }
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  lb.querySelector(".lb-close").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lb.hidden) close(); });

  // Highlight the chapter that is playing.
  lbVideo.addEventListener("timeupdate", function () {
    var items = lbChapters.querySelectorAll("li"), t = lbVideo.currentTime, cur = -1;
    items.forEach(function (li, i) {
      if (t >= secs(li.querySelector(".ts").textContent) - 0.25) cur = i;
    });
    items.forEach(function (li, i) { li.classList.toggle("current", i === cur); });
  });

  // ---- the clips on the page ----
  document.querySelectorAll(".clip[data-src]").forEach(function (box) {
    var src = box.getAttribute("data-src");
    var label = box.getAttribute("data-label") || "";
    var chapters = JSON.parse(box.getAttribute("data-chapters") || "[]");
    // Wrap the clip so a chapter list can sit under it without becoming a new grid column.
    var wrap = document.createElement("div");
    wrap.className = "clip-wrap";
    box.parentNode.insertBefore(wrap, box);
    wrap.appendChild(box);

    var ph = document.createElement("div");
    ph.className = "clip-placeholder";
    ph.innerHTML = "<strong>" + label + "</strong><code>" + src + "</code>";
    box.appendChild(ph);

    var v = document.createElement("video");
    v.muted = true; v.playsInline = true; v.preload = "metadata";
    v.style.display = "none";
    v.addEventListener("loadedmetadata", function () {
      if (v.videoWidth && v.videoHeight) box.style.aspectRatio = v.videoWidth + " / " + v.videoHeight;
    });
    v.addEventListener("loadeddata", function () {
      v.style.display = "block";
      ph.remove();
      box.classList.add("ready");
      box.setAttribute("role", "button");
      box.setAttribute("tabindex", "0");
      box.setAttribute("aria-label", "Play " + label);
      var play = document.createElement("span");
      play.className = "play";
      play.setAttribute("aria-hidden", "true");
      box.appendChild(play);
      if (chapters.length) {
        var list = document.createElement("ol");
        list.className = "chapters";
        chapterList(list, chapters, function (t) { open(src, label, chapters, t); });
        list.style.setProperty("--rows", Math.ceil(chapters.length / 2));
        wrap.appendChild(list);
        var feature = wrap.closest(".feature");
        if (feature) feature.classList.add("has-chapters");
      }
    });
    v.addEventListener("error", function () { v.remove(); }, true);
    v.src = src + "#t=0.1";   // shows the first frame as a still
    box.appendChild(v);

    function go() { if (box.classList.contains("ready")) open(src, label, chapters, 0); }
    box.addEventListener("click", go);
    box.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
})();
