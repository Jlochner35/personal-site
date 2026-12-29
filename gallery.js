(function () {
  var root = document.querySelector(".gallery");
  if (!root) return;
  var track = root.querySelector(".gallery-track");
  var slides = Array.prototype.slice.call(track.children);
  var dots = document.querySelector(".gallery-dots");
  var index = 0;
  var timer = null;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function perView() {
    return window.innerWidth < 860 ? 1 : 2;
  }

  function maxIndex() {
    return Math.max(0, slides.length - perView());
  }

  function go(next) {
    index = Math.max(0, Math.min(next, maxIndex()));
    var slide = slides[0];
    var gap = 18;
    var width = slide.getBoundingClientRect().width + gap;
    track.style.transform = "translateX(" + (-index * width) + "px)";
    Array.prototype.forEach.call(dots.children, function (dot, i) {
      dot.setAttribute("aria-selected", i === index ? "true" : "false");
    });
  }

  function buildDots() {
    dots.innerHTML = "";
    for (var i = 0; i <= maxIndex(); i++) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Show item " + (i + 1));
      b.addEventListener("click", function (n) {
        return function () { go(n); restart(); };
      }(i));
      dots.appendChild(b);
    }
  }

  function restart() {
    if (timer) clearInterval(timer);
    if (reduce) return;
    timer = setInterval(function () {
      go(index >= maxIndex() ? 0 : index + 1);
    }, 7000);
  }

  document.querySelectorAll(".gal-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var dir = Number(btn.getAttribute("data-dir"));
      var next = index + dir;
      if (next > maxIndex()) next = 0;
      if (next < 0) next = maxIndex();
      go(next);
      restart();
    });
  });

  root.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { go(Math.min(index + 1, maxIndex())); restart(); }
    if (e.key === "ArrowLeft") { go(Math.max(index - 1, 0)); restart(); }
  });

  root.addEventListener("mouseenter", function () { if (timer) clearInterval(timer); });
  root.addEventListener("mouseleave", restart);
  root.addEventListener("focusin", function () { if (timer) clearInterval(timer); });
  root.addEventListener("focusout", restart);

  window.addEventListener("resize", function () {
    buildDots();
    go(Math.min(index, maxIndex()));
  });

  buildDots();
  go(0);
  restart();
})();
  