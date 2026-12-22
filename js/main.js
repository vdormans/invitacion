/**
 * Invitación 39° Aniversario (Bodas de Ágata) — Enrique & María Esther
 * Vanilla JS:
 *   1. Aparición/desvanecimiento bidireccional de secciones al hacer scroll
 *   2. Cuenta regresiva hacia el 26 de diciembre de 2026 a las 17:00
 *   3. Control discreto de música de fondo (preparado para assets/music/musica.mp3)
 */
(function () {
  "use strict";

  /* ========================================================================
     CONFIGURACIÓN EDITABLE DEL EVENTO
     Año, mes (0 = enero ... 11 = diciembre), día, hora, minuto, segundo
     ======================================================================== */
  var EVENT_DATE = new Date(2026, 11, 26, 17, 0, 0);
  var MUSIC_VOLUME = 0.6; // Volumen inicial de la música (0.0 a 1.0 -> 0.6 = 60%)

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     1. TRANSICIÓN SUAVE BIDIRECCIONAL AL HACER SCROLL (IntersectionObserver)
     ======================================================================== */
  function initScrollReveal() {
    var sections = document.querySelectorAll(".reveal-section");
    if (!sections.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      sections.forEach(function (sec) {
        sec.classList.add("is-visible");
      });
      return;
    }

    document.documentElement.classList.add("js-reveal-ready");

    // Estado inicial: la portada (#portada) ya viene visible desde el HTML (t = 0).
    // Las secciones por debajo arrancan suavemente ocultas hacia abajo.
    sections.forEach(function (sec, index) {
      if (index === 0) {
        sec.classList.add("is-visible");
      } else {
        sec.classList.add("is-below");
      }
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var el = entry.target;
          var rect = entry.boundingClientRect;
          var viewportCenter = window.innerHeight * 0.5;
          var coversCenter = rect.top <= viewportCenter && rect.bottom >= viewportCenter;

          if ((entry.isIntersecting && entry.intersectionRatio >= 0.14) || coversCenter) {
            el.classList.add("is-visible");
            el.classList.remove("is-above", "is-below");
          } else if (!entry.isIntersecting || entry.intersectionRatio < 0.08) {
            el.classList.remove("is-visible");
            if (rect.top < 0) {
              el.classList.add("is-above");
              el.classList.remove("is-below");
            } else {
              el.classList.add("is-below");
              el.classList.remove("is-above");
            }
          }
        });
      },
      {
        root: null,
        rootMargin: "-6% 0px -6% 0px",
        threshold: [0, 0.08, 0.14, 0.25]
      }
    );

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  /* ========================================================================
     2. CUENTA REGRESIVA EN TIEMPO REAL
     ======================================================================== */
  function initCountdown() {
    var gridEl = document.getElementById("countdown-grid");
    var finishedEl = document.getElementById("countdown-finished");
    var finishedTextEl = document.getElementById("countdown-finished-text");

    var daysEl = document.getElementById("cd-days");
    var hoursEl = document.getElementById("cd-hours");
    var minutesEl = document.getElementById("cd-minutes");
    var secondsEl = document.getElementById("cd-seconds");

    if (!gridEl || !daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    var timerId = null;

    function pad(num) {
      return String(num).padStart(2, "0");
    }

    function updateCountdown() {
      var now = new Date();
      var diffMs = EVENT_DATE.getTime() - now.getTime();

      if (diffMs <= 0) {
        gridEl.hidden = true;
        if (finishedEl) {
          finishedEl.hidden = false;
        }
        if (finishedTextEl) {
          var isSameDay =
            now.getFullYear() === EVENT_DATE.getFullYear() &&
            now.getMonth() === EVENT_DATE.getMonth() &&
            now.getDate() === EVENT_DATE.getDate();

          finishedTextEl.textContent = isSameDay
            ? "¡Hoy celebramos 39 años de amor, historia y familia!"
            : "Celebrando 39 años de amor, complicidad y una vida compartida.";
        }
        if (timerId !== null) {
          clearInterval(timerId);
          timerId = null;
        }
        return;
      }

      var totalSeconds = Math.floor(diffMs / 1000);
      var days = Math.floor(totalSeconds / 86400);
      var hours = Math.floor((totalSeconds % 86400) / 3600);
      var minutes = Math.floor((totalSeconds % 3600) / 60);
      var seconds = totalSeconds % 60;

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);
    }

    updateCountdown();
    timerId = window.setInterval(updateCountdown, 1000);
  }

  /* ========================================================================
     3. CONTROL DISCRETO DE MÚSICA DE FONDO (assets/music/musica.mp3)
     ======================================================================== */
  function initMusicControl() {
    var audio = document.getElementById("bg-music");
    var toggleBtn = document.getElementById("music-toggle");
    var toastEl = document.getElementById("music-toast");

    if (!audio || !toggleBtn) return;

    var toastTimer = null;
    var userPaused = false;
    var audioMissing = false;
    var unlockEvents = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
    var unlockBound = false;

    audio.volume = MUSIC_VOLUME;

    function setPlayingState(isPlaying) {
      toggleBtn.classList.toggle("is-playing", isPlaying);
      toggleBtn.setAttribute("aria-pressed", String(isPlaying));
      toggleBtn.setAttribute(
        "aria-label",
        isPlaying ? "Pausar música de fondo" : "Reproducir música de fondo"
      );
    }

    function showToast(message, durationMs) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add("is-visible");

      if (toastTimer !== null) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }

      if (durationMs !== 0) {
        toastTimer = window.setTimeout(function () {
          toastEl.classList.remove("is-visible");
          toastTimer = null;
        }, durationMs || 2600);
      }
    }

    function hideToast() {
      if (!toastEl) return;
      if (toastTimer !== null) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      toastEl.classList.remove("is-visible");
    }

    function removeUnlockListeners() {
      if (!unlockBound) return;
      unlockEvents.forEach(function (evtName) {
        document.removeEventListener(evtName, handleFirstInteraction, true);
      });
      unlockBound = false;
    }

    function bindUnlockListeners() {
      if (unlockBound || userPaused || audioMissing) return;
      unlockEvents.forEach(function (evtName) {
        document.addEventListener(evtName, handleFirstInteraction, {
          capture: true,
          passive: true
        });
      });
      unlockBound = true;
    }

    function handleFirstInteraction(event) {
      if (userPaused || audioMissing || !audio.paused) {
        removeUnlockListeners();
        return;
      }
      // Si el usuario tocó directamente el botón de música, dejamos que su handler actúe
      if (event.target && toggleBtn.contains(event.target)) {
        return;
      }

      audio.volume = MUSIC_VOLUME;
      var playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(function () {
            setPlayingState(true);
            hideToast();
            removeUnlockListeners();
          })
          .catch(function (err) {
            if (err && err.name === "NotSupportedError") {
              audioMissing = true;
              removeUnlockListeners();
            }
          });
      }
    }

    function attemptAutoPlay() {
      audio.volume = MUSIC_VOLUME;
      var playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(function () {
            setPlayingState(true);
            hideToast();
            removeUnlockListeners();
          })
          .catch(function (err) {
            setPlayingState(false);
            if (err && err.name === "NotSupportedError") {
              audioMissing = true;
              return;
            }
            // Navegadores modernos bloquean el autoplay con sonido hasta el primer clic/toque:
            // dejamos listo el desbloqueo automático y mostramos un aviso sutil.
            bindUnlockListeners();
            showToast("Toca para activar música", 4500);
          });
      } else {
        setPlayingState(!audio.paused);
      }
    }

    toggleBtn.addEventListener("click", function () {
      removeUnlockListeners();
      hideToast();

      if (!audio.paused) {
        userPaused = true;
        audio.pause();
        setPlayingState(false);
        return;
      }

      userPaused = false;
      audio.volume = MUSIC_VOLUME;
      var playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(function () {
            setPlayingState(true);
          })
          .catch(function () {
            // Si aún no existe assets/music/musica.mp3 o falla la reproducción,
            // revertimos con discreción sin lanzar errores molestos.
            audio.pause();
            setPlayingState(false);
            showToast("Música disponible próximamente");
          });
      } else {
        setPlayingState(!audio.paused);
      }
    });

    audio.addEventListener("play", function () {
      audio.volume = MUSIC_VOLUME;
      setPlayingState(true);
      hideToast();
      removeUnlockListeners();
    });

    audio.addEventListener("pause", function () {
      setPlayingState(false);
    });

    audio.addEventListener("error", function () {
      audioMissing = true;
      setPlayingState(false);
      hideToast();
      removeUnlockListeners();
    });

    // Intento automático de reproducción al cargar la invitación
    attemptAutoPlay();
  }

  /* ========================================================================
     Inicialización
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", function () {
    initScrollReveal();
    initCountdown();
    initMusicControl();
  });
})();
