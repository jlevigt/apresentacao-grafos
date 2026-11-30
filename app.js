(() => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const progressBar = document.getElementById("progress-bar");
  const counterEl = document.getElementById("slide-counter");
  const speakerBadge = document.getElementById("speaker-badge");
  const notesDrawer = document.getElementById("notes-drawer");
  const notesMeta = document.getElementById("notes-meta");
  const notesBody = document.getElementById("notes-body");

  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnNotes = document.getElementById("btn-notes");
  const btnCloseNotes = document.getElementById("btn-close-notes");
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const btnTimer = document.getElementById("btn-timer");
  const timerDisplay = document.getElementById("timer-display");

  let current = 0;
  let timerSeconds = 0;
  let timerInterval = null;

  function goTo(index) {
    if (index < 0 || index >= slides.length) return;
    slides[current].classList.remove("active");
    current = index;
    slides[current].classList.add("active");

    const total = slides.length;
    counterEl.textContent = `${current + 1} / ${total}`;
    progressBar.style.width = `${((current + 1) / total) * 100}%`;

    const speaker = slides[current].dataset.speaker || "";
    const duration = slides[current].dataset.duration || "";
    if (speakerBadge) {
      speakerBadge.textContent = speaker ? `🎙️ ${speaker} (${duration})` : "";
    }
    if (notesMeta) {
      notesMeta.textContent = speaker ? `— ${speaker} • ${duration}` : "";
    }
    if (notesBody) {
      notesBody.textContent = slides[current].dataset.notes || "Sem notas para este slide.";
    }

    if (window.location.hash !== `#${current + 1}`) {
      history.replaceState(null, "", `#${current + 1}`);
    }
    window.dispatchEvent(new CustomEvent("slidechange", { detail: { index: current } }));
  }

  function next() {
    goTo(current + 1);
  }

  function prev() {
    goTo(current - 1);
  }

  function toggleNotes() {
    notesDrawer?.classList.toggle("hidden");
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  if (btnTimer) {
    btnTimer.addEventListener("click", () => {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      } else {
        timerInterval = setInterval(() => {
          timerSeconds += 1;
          timerDisplay.textContent = formatTime(timerSeconds);
        }, 1000);
      }
    });

    btnTimer.addEventListener("dblclick", () => {
      clearInterval(timerInterval);
      timerInterval = null;
      timerSeconds = 0;
      timerDisplay.textContent = "00:00";
    });
  }

  btnPrev.addEventListener("click", prev);
  btnNext.addEventListener("click", next);
  btnNotes?.addEventListener("click", toggleNotes);
  btnCloseNotes?.addEventListener("click", () => notesDrawer?.classList.add("hidden"));
  btnFullscreen.addEventListener("click", toggleFullscreen);

  document.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName?.toLowerCase();
    if (tag === "input" || tag === "select" || tag === "textarea") return;

    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      prev();
    } else if (e.key.toLowerCase() === "n") {
      toggleNotes();
    } else if (e.key.toLowerCase() === "f") {
      toggleFullscreen();
    } else if (e.key === "Escape") {
      notesDrawer?.classList.add("hidden");
    }
  });

  const hashNum = parseInt(window.location.hash.replace("#", ""), 10);
  if (!Number.isNaN(hashNum) && hashNum >= 1 && hashNum <= slides.length) {
    goTo(hashNum - 1);
  } else {
    goTo(0);
  }
})();
