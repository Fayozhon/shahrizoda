(() => {
  // Optional customization:
  // Agar Telegram username qo‘ymoqchi bo‘lsangiz, masalan: "shahzod_dev" (belgisiz '@')
  const TELEGRAM_USERNAME = "";
  // Tanishuv boshlangan taxminiy vaqt (3 kun oldin)
  const CHAT_START_ISO = "2026-12-05T20:50:00Z";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const petalLayer = document.getElementById("petal-layer");
  const toastEl = document.getElementById("toast");
  const navFlowerBtn = document.getElementById("nav-flower-btn");
  const heroBloomBtn = document.getElementById("hero-bloom-btn");
  const musicToggleBtn = document.getElementById("music-toggle-btn");
  const musicLabel = document.getElementById("music-label");

  const cntDays = document.getElementById("cnt-days");
  const cntHours = document.getElementById("cnt-hours");
  const cntMins = document.getElementById("cnt-mins");
  const cntSecs = document.getElementById("cnt-secs");

  const portraitCard = document.getElementById("portrait-card");
  const likeSparkBtn = document.getElementById("like-spark-btn");
  const sparkLabel = document.getElementById("spark-label");

  const noteTextEl = document.getElementById("note-text");
  const noteCounterEl = document.getElementById("note-counter");
  const nextNoteBtn = document.getElementById("next-note-btn");

  const secretBox = document.getElementById("secret-box");
  const secretOverlay = document.getElementById("secret-overlay");
  const revealSecretBtn = document.getElementById("reveal-secret-btn");

  const moodChips = document.querySelectorAll(".mood-chip");
  const planChips = document.querySelectorAll(".plan-chip");
  const replyResultEl = document.getElementById("reply-result");
  const replyFeedbackEl = document.getElementById("reply-feedback");
  const replyPreviewEl = document.getElementById("reply-preview");
  const sendTelegramBtn = document.getElementById("send-telegram-btn");
  const copyReplyBtn = document.getElementById("copy-reply-btn");

  const warmNotes = [
    "Tabassumingiz bir zumda kunning barcha charchoqlarini unutishga majbur qiladi.",
    "Sizda hozirgi zamonda kam uchraydigan sokin va tabiiy samimiylik bor.",
    "Suhbatimiz endigina uch kunlik, lekin xuddi ancha vaqtdan beri tanishdek yengil.",
    "Suratingizdagi oq gul kabi — oddiy, lekin e’tiborni o‘ziga tortmasdan qo‘ymaydi.",
    "Siz bilan gaplashganda odam o‘zini bemalol va xotirjam his qiladi."
  ];

  let noteIndex = 0;
  let toastTimer = null;
  let selectedMood = null;
  let selectedPlan = null;
  let finalReplyText = "";

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 3000);
  }

  // Live Acquaintance Counter
  function updateLiveCounter() {
    if (!cntDays || !cntHours || !cntMins || !cntSecs) return;
    const startMs = Date.parse(CHAT_START_ISO);
    const diffSec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));

    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;

    cntDays.textContent = String(days).padStart(2, "0");
    cntHours.textContent = String(hours).padStart(2, "0");
    cntMins.textContent = String(mins).padStart(2, "0");
    cntSecs.textContent = String(secs).padStart(2, "0");
  }

  updateLiveCounter();
  window.setInterval(updateLiveCounter, 1000);

  // Soft Ambient Music Box (Web Audio API, no external MP3 required)
  const ambientAudio = (() => {
    let ctx = null;
    let masterGain = null;
    let stepTimer = null;
    let playing = false;
    let stepIndex = 0;

    // Gentle major-9th / pentatonic notes in Hz (Cadd9 -> Am9 -> Fmaj7 -> G6)
    const sequence = [
      261.63, 329.63, 392.0, 493.88, 587.33, 392.0,
      220.0, 261.63, 329.63, 493.88, 523.25, 329.63,
      174.61, 220.0, 261.63, 329.63, 440.0, 329.63,
      196.0, 246.94, 293.66, 329.63, 392.0, 293.66
    ];

    function initContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!ctx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.0001;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1400;

        const delay = ctx.createDelay(1.0);
        delay.delayTime.value = 0.36;
        const feedback = ctx.createGain();
        feedback.gain.value = 0.28;

        masterGain.connect(filter);
        filter.connect(ctx.destination);
        filter.connect(delay);
        delay.connect(feedback);
        feedback.connect(delay);
        delay.connect(ctx.destination);
      }
      return true;
    }

    function playNote(freq) {
      if (!ctx || !masterGain || !playing) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.16, now + 0.06);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.4);

      osc.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 2.5);
    }

    function start() {
      try {
        if (!initContext()) {
          showToast("Brauzeringiz sokin musiqani qo‘llab-quvvatlamadi");
          return false;
        }
        if (ctx.state === "suspended") {
          ctx.resume();
        }
        playing = true;
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(0.32, now, 0.25);

        playNote(sequence[stepIndex % sequence.length]);
        stepIndex += 1;
        stepTimer = window.setInterval(() => {
          playNote(sequence[stepIndex % sequence.length]);
          stepIndex += 1;
        }, 620);
        return true;
      } catch {
        return false;
      }
    }

    function stop() {
      playing = false;
      window.clearInterval(stepTimer);
      stepTimer = null;
      if (ctx && masterGain) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
    }

    return {
      toggle() {
        if (playing) {
          stop();
          return false;
        }
        return start();
      }
    };
  })();

  if (musicToggleBtn && musicLabel) {
    musicToggleBtn.addEventListener("click", () => {
      const isNowPlaying = ambientAudio.toggle();
      musicToggleBtn.classList.toggle("is-playing", isNowPlaying);
      musicToggleBtn.setAttribute("aria-pressed", String(isNowPlaying));
      musicLabel.textContent = isNowPlaying ? "Yoqilgan" : "Musiqa";
      showToast(isNowPlaying ? "Sokin musiqa yoqildi 🎵" : "Musiqa to‘xtatildi");
    });
  }

  // Plumeria Petals
  function createPlumeriaNode(size) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));

    const defs = document.createElementNS(svgNS, "defs");
    const grad = document.createElementNS(svgNS, "radialGradient");
    const gradId = `petal-grad-${Math.random().toString(36).slice(2, 8)}`;
    grad.setAttribute("id", gradId);
    grad.setAttribute("cx", "50%");
    grad.setAttribute("cy", "85%");
    grad.setAttribute("r", "85%");

    const stops = [
      { offset: "0%", color: "#f59e0b" },
      { offset: "45%", color: "#fde68a" },
      { offset: "100%", color: "#fffdf8" }
    ];
    for (const stopData of stops) {
      const stop = document.createElementNS(svgNS, "stop");
      stop.setAttribute("offset", stopData.offset);
      stop.setAttribute("stop-color", stopData.color);
      grad.appendChild(stop);
    }
    defs.appendChild(grad);
    svg.appendChild(defs);

    const group = document.createElementNS(svgNS, "g");
    group.setAttribute("transform", "translate(32 32)");

    for (let angle = 0; angle < 360; angle += 72) {
      const petal = document.createElementNS(svgNS, "path");
      petal.setAttribute("d", "M0 0 C-9 -10 -10 -24 0 -28 C10 -24 9 -10 0 0Z");
      petal.setAttribute("fill", `url(#${gradId})`);
      petal.setAttribute("transform", `rotate(${angle})`);
      group.appendChild(petal);
    }

    const center = document.createElementNS(svgNS, "circle");
    center.setAttribute("r", "4");
    center.setAttribute("fill", "#f59e0b");
    group.appendChild(center);

    svg.appendChild(group);
    return svg;
  }

  function spawnPetals(count = 14) {
    if (!petalLayer || prefersReducedMotion) return;

    for (let i = 0; i < count; i += 1) {
      const wrapper = document.createElement("div");
      wrapper.className = "floating-petal";

      const size = Math.round(18 + Math.random() * 18);
      const startX = Math.random() * 100;
      const driftX = Math.round((Math.random() - 0.5) * 160);
      const spinDeg = Math.round(180 + Math.random() * 260);
      const duration = (4.2 + Math.random() * 2.8).toFixed(2);
      const delay = Math.round(i * 75 + Math.random() * 120);

      wrapper.style.left = `${startX}vw`;
      wrapper.style.setProperty("--drift-x", `${driftX}px`);
      wrapper.style.setProperty("--spin-deg", `${spinDeg}deg`);
      wrapper.style.setProperty("--fall-duration", `${duration}s`);
      wrapper.style.animationDelay = `${delay}ms`;

      wrapper.appendChild(createPlumeriaNode(size));
      petalLayer.appendChild(wrapper);

      const totalLifeMs = Math.ceil(parseFloat(duration) * 1000) + delay + 250;
      window.setTimeout(() => {
        wrapper.remove();
      }, totalLifeMs);
    }
  }

  // Progressive reveal animations only for elements below initial viewport
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const foldLimit = window.innerHeight * 0.94;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-hidden");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -16px 0px" }
    );

    revealElements.forEach((el) => {
      if (el.getBoundingClientRect().top > foldLimit) {
        el.classList.add("reveal-hidden");
        observer.observe(el);
      }
    });
  }

  // Flower triggers
  function triggerFlowerGift() {
    spawnPetals(16);
    showToast("Oq gul Shahrizodaga ataldi 🤍");
  }

  if (navFlowerBtn) {
    navFlowerBtn.addEventListener("click", triggerFlowerGift);
  }
  if (heroBloomBtn) {
    heroBloomBtn.addEventListener("click", triggerFlowerGift);
  }

  // Portrait subtle 3D tilt on desktop pointer devices
  if (
    portraitCard &&
    !prefersReducedMotion &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    portraitCard.addEventListener("mousemove", (event) => {
      const rect = portraitCard.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;
      const rotateY = (relX * 8).toFixed(2);
      const rotateX = (-relY * 8).toFixed(2);
      portraitCard.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    portraitCard.addEventListener("mouseleave", () => {
      portraitCard.style.transform = "";
    });
  }

  // Spark badge toggle
  if (likeSparkBtn && sparkLabel) {
    likeSparkBtn.addEventListener("click", () => {
      const active = likeSparkBtn.classList.toggle("is-active");
      sparkLabel.textContent = active ? "Samimiy ♡" : "Iliq his";
      if (active) {
        spawnPetals(8);
        showToast("Samimiy simpatiya belgisi ✨");
      }
    });
  }

  // Compliment cycler
  if (nextNoteBtn && noteTextEl && noteCounterEl) {
    nextNoteBtn.addEventListener("click", () => {
      noteIndex = (noteIndex + 1) % warmNotes.length;
      noteTextEl.classList.add("is-switching");
      window.setTimeout(() => {
        noteTextEl.textContent = warmNotes[noteIndex];
        noteCounterEl.textContent = `${noteIndex + 1} / ${warmNotes.length}`;
        noteTextEl.classList.remove("is-switching");
      }, 180);
    });
  }

  // Secret Card Unlock
  if (revealSecretBtn && secretBox && secretOverlay) {
    revealSecretBtn.addEventListener("click", () => {
      secretBox.classList.remove("is-locked");
      secretOverlay.classList.add("is-hidden");
      spawnPetals(18);
      showToast("Maxfiy eslatma ochildi ✨");
    });
  }

  // Reply options, meeting picker, clipboard copy & Telegram launcher
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.left = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
  }

  function updateReplyPanel() {
    if (!selectedMood && !selectedPlan) return;

    const feedbackParts = [];
    const copyParts = [];

    if (selectedMood) {
      feedbackParts.push(selectedMood.feedback);
      copyParts.push(selectedMood.copy);
    }
    if (selectedPlan) {
      feedbackParts.push(selectedPlan.feedback);
      copyParts.push(selectedPlan.copy);
    }

    finalReplyText = copyParts.join(" ");
    if (replyFeedbackEl) {
      replyFeedbackEl.textContent = feedbackParts.join(" ");
    }
    if (replyPreviewEl) {
      replyPreviewEl.textContent = `“${finalReplyText}”`;
    }
    if (replyResultEl) {
      replyResultEl.hidden = false;
    }
  }

  moodChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      moodChips.forEach((item) => item.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      selectedMood = {
        feedback: chip.getAttribute("data-feedback") || "",
        copy: chip.getAttribute("data-copy") || ""
      };
      updateReplyPanel();
      spawnPetals(8);
    });
  });

  planChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      planChips.forEach((item) => item.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      selectedPlan = {
        feedback: chip.getAttribute("data-feedback") || "",
        copy: chip.getAttribute("data-copy") || ""
      };
      updateReplyPanel();
      spawnPetals(8);
    });
  });

  if (copyReplyBtn) {
    copyReplyBtn.addEventListener("click", async () => {
      if (!finalReplyText) return;
      try {
        await copyText(finalReplyText);
        showToast("Nusxalandi! Endi chatga yuborishingiz mumkin ✨");
      } catch {
        showToast("Matnni belgilab nusxalab olishingiz mumkin");
      }
    });
  }

  if (sendTelegramBtn) {
    sendTelegramBtn.addEventListener("click", async () => {
      if (!finalReplyText) return;
      try {
        await copyText(finalReplyText);
      } catch {
        // Clipboard fallback ignored if blocked; Telegram still opens cleanly
      }

      if (TELEGRAM_USERNAME) {
        const cleanUser = TELEGRAM_USERNAME.replace(/^@/, "");
        const url = `https://t.me/${encodeURIComponent(cleanUser)}?text=${encodeURIComponent(finalReplyText)}`;
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        showToast("Matn nusxalandi! Endi Telegram chatda “Paste” qiling 🤍");
        window.open("https://t.me/", "_blank", "noopener,noreferrer");
      }
    });
  }
})();
