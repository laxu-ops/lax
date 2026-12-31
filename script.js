(() => {
  const $ = (s) => document.querySelector(s),
    calm = matchMedia("(prefers-reduced-motion: reduce)").matches,
    small = innerWidth < 600;
  const intro = $("#intro"),
    main = $("#letter"),
    song = $("#song"),
    music = $("#music");

  // Envelope: only locks the page when this script runs
  intro.hidden = false;
  document.body.classList.add("locked");
  main.inert = true;
  scrollTo(0, 0);
  let ready = false,
    opened = false;
  const showMusic = () => {
    if (ready && opened) music.hidden = false;
  };
  const sync = () => {
    const on = !song.paused;
    music.classList.toggle("playing", on);
    music.setAttribute("aria-pressed", on);
    music.setAttribute("aria-label", on ? "Pause music" : "Play music");
    music.querySelector("em").textContent = on ? "❚❚" : "▶";
  };
  song.addEventListener("loadedmetadata", () => {
    ready = true;
    showMusic();
  });
  song.addEventListener("error", () => {
    ready = false;
    music.hidden = true;
  });
  song.onplay = song.onpause = sync;
  if (song.readyState > 0) ready = true;
  music.onclick = () =>
    song.paused ? song.play().catch(() => {}) : song.pause();

  $("#open").onclick = (e) => {
    e.target.disabled = true;
    opened = true;
    song.play().catch(() => {});
    showMusic();
    intro.classList.add("opening");
    setTimeout(() => intro.classList.add("gone"), calm ? 0 : 1300);
    setTimeout(
      () => {
        intro.hidden = true;
        main.inert = false;
        document.body.classList.remove("locked");
        $("#discover").focus({ preventScroll: true });
      },
      calm ? 0 : 1900,
    );
  };
  $("#discover").onclick = () =>
    $("#dear").scrollIntoView({ behavior: calm ? "auto" : "smooth" });

  // Stars, petals, hearts
  if (!calm)
    for (let n = 0, max = small ? 30 : 60; n < max; n++) {
      const s = document.createElement("i"),
        fall = n < (small ? 7 : 14);
      s.textContent = fall ? (n % 2 ? "♡" : "❀") : "•";
      if (fall) {
        s.className = "fall";
        s.style.animationDelay = -Math.random() * 14 + "s";
      } else {
        s.style.top = Math.random() * 100 + "%";
        s.style.animationDelay = -Math.random() * 3 + "s";
      }
      s.style.left = Math.random() * 97 + "%";
      s.style.color = fall ? "#E8A0B3" : "#FFF1E8";
      $("#sky").append(s);
    }

  function burst(x, y, chars) {
    if (calm) return;
    for (let n = 0, max = small ? 28 : 55; n < max; n++) {
      const s = document.createElement("span"),
        a = Math.random() * 6.28,
        d = 60 + Math.random() * (small ? 130 : 240);
      s.className = "spark";
      s.textContent = chars[n % chars.length];
      s.style.cssText = `left:${x}px;top:${y}px;color:${["#E8A0B3", "#D9B77C", "#FFF1E8", "#C9B6D9"][n % 4]};font-size:${12 + Math.random() * 18}px`;
      document.body.append(s);
      s.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          {
            transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 50}px)`,
            opacity: 0,
          },
        ],
        {
          duration: 1200 + Math.random() * 600,
          easing: "ease-out",
          fill: "forwards",
        },
      ).onfinish = () => s.remove();
    }
  }
  const fireworks = () =>
    [0.25, 0.75, 0.5].forEach((x, i) =>
      setTimeout(
        () =>
          burst(innerWidth * x, innerHeight * (0.25 + i * 0.08), [
            "✦",
            "•",
            "✧",
          ]),
        i * 350,
      ),
    );
  $("#party").onclick = fireworks;
  $("#love").onclick = (e) => {
    const r = e.target.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, ["♥", "♡"]);
    $("#yes").textContent = "I KNEW IT, MY PRETTY GIRL. I LOVE YOU MORE. ♡";
  };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) =>
      es.forEach((e) => e.target.classList.toggle("on", e.isIntersecting)),
    ).observe($(".beat").parentNode);
    new IntersectionObserver(
      (es, o) => {
        if (es[0].isIntersecting && opened) {
          fireworks();
          o.disconnect();
        }
      },
      { threshold: 0.4 },
    ).observe($("#cheers"));
  }
  if (window.gsap && window.ScrollTrigger && !calm) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils
      .toArray(".r")
      .forEach((el) =>
        gsap.from(el, {
          opacity: 0,
          y: 20,
          duration: 0.8,
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        }),
      );
    gsap.fromTo(
      "#link path",
      { strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        scrollTrigger: {
          trigger: "#link",
          start: "top 85%",
          end: "top 40%",
          scrub: true,
        },
      },
    );
    addEventListener("load", () => ScrollTrigger.refresh());
  }
})();
