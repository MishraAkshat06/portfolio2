// 3D tilt + glare on cards when the cursor moves over them.
(function () {
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduce) return;

  var MAX = 12; // max tilt in degrees
  var cards = document.querySelectorAll(".service-item, .project-item > a, .skills-list.content-card");

  cards.forEach(function (card) {
    card.classList.add("tilt-card");
    var glare = document.createElement("span");
    glare.className = "tilt-glare";
    glare.setAttribute("aria-hidden", "true");
    card.appendChild(glare);
    var big = card.offsetWidth > 500; // tilt big cards more gently
    var max = big ? MAX / 3 : MAX;
    var frame = null;

    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;  // 0..1
      var y = (e.clientY - r.top) / r.height; // 0..1
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        card.style.transform =
          "perspective(900px) rotateX(" + ((0.5 - y) * max * 2).toFixed(2) + "deg) rotateY(" +
          ((x - 0.5) * max * 2).toFixed(2) + "deg) translateZ(0) scale(1.03)";
        card.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      });
    });
    card.addEventListener("pointerenter", function () { card.classList.add("is-tilting"); });
    card.addEventListener("pointerleave", function () {
      if (frame) cancelAnimationFrame(frame);
      card.classList.remove("is-tilting");
      card.style.transform = "";
    });
  });
})();
