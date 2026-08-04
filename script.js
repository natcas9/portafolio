// Scroll reveal
const revealEls = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
revealEls.forEach((el) => revealObserver.observe(el));

// Nav shadow on scroll
const nav = document.getElementById("nav");
window.addEventListener("scroll", () => {
  nav.classList.toggle("is-scrolled", window.scrollY > 8);
});

// Mobile nav toggle
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  navToggle.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", isOpen);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

// Marquee — duplicates the content until one set is at least as wide as the
// bar, so the loop never shows a gap on wide screens. Recomputed on resize
// and once fonts finish loading (their width isn't known beforehand).
const marquee = document.getElementById("marquee");
const marqueeTrack = document.getElementById("marqueeTrack");

if (marquee && marqueeTrack) {
  const baseItems = Array.from(marqueeTrack.children);
  const pxPerSecond = 60;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const setupMarquee = () => {
    marqueeTrack.style.animationName = "none";
    marqueeTrack.innerHTML = "";
    baseItems.forEach((el) => marqueeTrack.appendChild(el.cloneNode(true)));

    while (marqueeTrack.scrollWidth < marquee.clientWidth) {
      baseItems.forEach((el) => marqueeTrack.appendChild(el.cloneNode(true)));
    }

    // Still fill the bar with a wide-enough single set even when the
    // animation stays off, so there's no gap on the static first frame.
    const oneSetWidth = marqueeTrack.scrollWidth;
    if (prefersReducedMotion) return;

    Array.from(marqueeTrack.children).forEach((el) =>
      marqueeTrack.appendChild(el.cloneNode(true))
    );

    marqueeTrack.style.animationDuration = `${oneSetWidth / pxPerSecond}s`;
    void marqueeTrack.offsetWidth;
    marqueeTrack.style.animationName = "marquee";
  };

  setupMarquee();
  document.fonts?.ready.then(setupMarquee);
  window.addEventListener("resize", setupMarquee);
}

// Globe — places that have shaped Natalia's journey.
// Loaded from a CDN on demand (not via a blocking <script> tag) so that a
// slow or unreachable CDN can never delay or break the nav/reveal/marquee
// logic above — the globe is a progressive enhancement, not a dependency.
const globeEl = document.getElementById("globo");
if (globeEl) {
  const initGlobe = () => {
    if (typeof Globe !== "function") return;

    const places = [
      { city: "Madrid, Spain", lat: 40.4168, lng: -3.7038, label: "Exchange year — Universidad Complutense de Madrid" },
      { city: "Mexico City, Mexico", lat: 19.4326, lng: -99.1332, label: "IT Scholar — BMW Group Mexico" },
      { city: "Chiang Mai, Thailand", lat: 18.7883, lng: 98.9853, label: "Elephant sanctuary volunteering" },
      { city: "Bali, Indonesia", lat: -8.4095, lng: 115.1889, label: "Travelers with Cause" },
      { city: "Toronto, Canada", lat: 43.6532, lng: -79.3832, label: "FIFA World Cup 2026™ — Access Management" },
      { city: "Miami, USA", lat: 25.7617, lng: -80.1918, label: "FIFA World Cup 2026™ — Access Management" },
    ];

    const world = Globe()(globeEl)
      .width(globeEl.clientWidth)
      .height(globeEl.clientHeight)
      .backgroundColor("rgba(0,0,0,0)")
      .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
      .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
      .pointsData(places)
      .pointLat("lat")
      .pointLng("lng")
      .pointLabel("label")
      .pointAltitude(0.02)
      .pointRadius(0.7)
      .labelsData(places)
      .labelLat("lat")
      .labelLng("lng")
      .labelText("city")
      .labelSize(1.1)
      .labelDotRadius(0.3)
      .labelColor(() => "rgba(255,255,255,0.85)")
      .labelResolution(2);

    world.controls().autoRotate = true;
    world.controls().autoRotateSpeed = 0.6;
    world.controls().enableZoom = false;

    new ResizeObserver(() => {
      world.width(globeEl.clientWidth);
      world.height(globeEl.clientHeight);
    }).observe(globeEl);
  };

  const globeScript = document.createElement("script");
  globeScript.src = "https://unpkg.com/globe.gl";
  globeScript.async = true;
  globeScript.onload = initGlobe;
  globeScript.onerror = () => {
    globeEl.closest(".globe-wrap")?.style.setProperty("display", "none");
  };
  document.head.appendChild(globeScript);
}
