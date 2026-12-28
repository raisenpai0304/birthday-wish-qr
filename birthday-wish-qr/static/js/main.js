const fireCanvas = document.getElementById("candleFireCanvas");
const fireCtx = fireCanvas ? fireCanvas.getContext("2d") : null;
const cakeAreaEl =
  document.querySelector(".cake-area") ||
  document.querySelector(".birthday-display") ||
  document.getElementById("cakeArea");
const blowCandleBtn = document.getElementById("blowButton");
const wishSectionEl =
  document.getElementById("wishSection") ||
  document.querySelector(".wish-section") ||
  document.querySelector('[data-scene="wish"]') ||
  document.querySelector('[data-page="3"]');
const secondPageEl =
  document.getElementById("birthdayScene") ||
  document.getElementById("cakeScene") ||
  document.querySelector(".cake-scene") ||
  document.querySelector(".birthday-scene") ||
  document.querySelector('[data-scene="cake"]') ||
  document.querySelector('[data-page="2"]');

let flameState = "burning"; // "burning" | "blowing" | "blown"
let blowStartTime = 0;
let smokeParticles = [];
let allowWishNavigation = false; // Tanging #blowButton lang ang magiging true nito
let hasNavigatedToWish = false;

function spawnBlowSmoke() {
  if (!fireCanvas) return;
  const cx = fireCanvas.width * 0.5;
  const cy = fireCanvas.height * 0.72;
  smokeParticles = [];
  for (let i = 0; i < 16; i++) {
    smokeParticles.push({
      x: cx + (Math.random() - 0.5) * 8,
      y: cy - i * 1.5,
      vx: 0.35 + Math.random() * 0.7,
      vy: -(0.75 + Math.random() * 1.15),
      radius: 4 + Math.random() * 6,
      alpha: 0.6 + Math.random() * 0.3,
      growth: 0.08 + Math.random() * 0.08
    });
  }
}

function triggerCandleBlowVisuals() {
  if (flameState === "blown") return;
  flameState = "blowing";
  blowStartTime = performance.now();

  if (cakeAreaEl) {
    cakeAreaEl.classList.remove("blown", "blowing");
    void cakeAreaEl.offsetWidth;
    cakeAreaEl.classList.add("blowing");
  }

  setTimeout(() => {
    flameState = "blown";
    if (cakeAreaEl) {
      cakeAreaEl.classList.remove("blowing");
      cakeAreaEl.classList.add("blown");
    }
    spawnBlowSmoke();
  }, 240);
}

function showWishSectionNow() {
  if (!allowWishNavigation || hasNavigatedToWish) return;
  hasNavigatedToWish = true;

  if (secondPageEl) {
    secondPageEl.classList.add("hidden");
    secondPageEl.style.display = "none";
  }

  if (wishSectionEl) {
    wishSectionEl.classList.remove("hidden");
    wishSectionEl.style.display = "block";
    wishSectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Harangin ang anumang pagtatangkang pumunta sa wish section kung hindi galing sa #blowButton
if (wishSectionEl) {
  const wishObserver = new MutationObserver(() => {
    if (!allowWishNavigation && !hasNavigatedToWish) {
      const isVisible =
        !wishSectionEl.classList.contains("hidden") &&
        getComputedStyle(wishSectionEl).display !== "none";
      if (isVisible) {
        wishSectionEl.classList.add("hidden");
        wishSectionEl.style.display = "none";
      }
    }
  });

  wishObserver.observe(wishSectionEl, {
    attributes: true,
    attributeFilter: ["class", "style"]
  });
}

function renderCandleFire(now = performance.now()) {
  if (!fireCtx || !fireCanvas) return;
  const w = fireCanvas.width;
  const h = fireCanvas.height;
  fireCtx.clearRect(0, 0, w, h);

  const baseX = w * 0.5;
  const baseY = h * 0.76;
  const t = now * 0.001;

  if (flameState === "burning" || flameState === "blowing") {
    const isBlowing = flameState === "blowing";
    const blowElapsed = isBlowing ? Math.min(1, (now - blowStartTime) / 240) : 0;

    // Organikong kislap at bahagyang kumpas ng hangin tulad ng totoong kandila
    const breeze =
      Math.sin(t * 2.1) * 0.55 +
      Math.sin(t * 5.7 + 1.2) * 0.3 +
      Math.cos(t * 11.3) * 0.15;
    const flickerPulse =
      Math.sin(t * 7.4) * 0.5 +
      Math.cos(t * 13.8 + 0.7) * 0.3 +
      Math.sin(t * 21.5) * 0.2;

    const swayX = isBlowing
      ? 14 + blowElapsed * 10
      : breeze * 4.2;
    const tipLagX = isBlowing
      ? 18 + blowElapsed * 12
      : breeze * 6.5 + Math.cos(t * 8.6) * 1.4;
    const tiltAngle = isBlowing
      ? 0.45 + blowElapsed * 0.25
      : breeze * 0.11;
    const flameHeight = isBlowing
      ? Math.max(10, 34 * (1 - blowElapsed * 0.7))
      : 32.5 + flickerPulse * 3.8;
    const flameWidth = isBlowing
      ? Math.max(6, 13 * (1 - blowElapsed * 0.45))
      : 12.2 - flickerPulse * 0.85;

    const glowGrad = fireCtx.createRadialGradient(
      baseX + swayX * 0.45,
      baseY - flameHeight * 0.45,
      2,
      baseX + swayX * 0.45,
      baseY - flameHeight * 0.45,
      flameHeight * (1.3 + flickerPulse * 0.08)
    );
    glowGrad.addColorStop(0, "rgba(255, 224, 140, 0.42)");
    glowGrad.addColorStop(0.55, "rgba(255, 125, 32, 0.16)");
    glowGrad.addColorStop(1, "rgba(255, 80, 0, 0)");

    fireCtx.fillStyle = glowGrad;
    fireCtx.beginPath();
    fireCtx.arc(
      baseX + swayX * 0.45,
      baseY - flameHeight * 0.45,
      flameHeight * (1.3 + flickerPulse * 0.08),
      0,
      Math.PI * 2
    );
    fireCtx.fill();

    fireCtx.save();
    fireCtx.translate(baseX, baseY);
    fireCtx.rotate(tiltAngle);

    // Panlabas na dilaw-kahel na apoy na may banayad na pag-alon sa dulo
    const outerGrad = fireCtx.createLinearGradient(0, 2, tipLagX, -flameHeight);
    outerGrad.addColorStop(0, "#ff5a00");
    outerGrad.addColorStop(0.42, "#ffad14");
    outerGrad.addColorStop(0.8, "#fff1a8");
    outerGrad.addColorStop(1, "rgba(255, 252, 220, 0.82)");

    fireCtx.fillStyle = outerGrad;
    fireCtx.beginPath();
    fireCtx.moveTo(-flameWidth * 0.48, 1);
    fireCtx.bezierCurveTo(
      -flameWidth * 0.96 + swayX * 0.25,
      -flameHeight * 0.42,
      tipLagX - flameWidth * 0.34,
      -flameHeight * 0.86,
      tipLagX,
      -flameHeight
    );
    fireCtx.bezierCurveTo(
      tipLagX + flameWidth * 0.34,
      -flameHeight * 0.86,
      flameWidth * 0.96 + swayX * 0.25,
      -flameHeight * 0.42,
      flameWidth * 0.48,
      1
    );
    fireCtx.quadraticCurveTo(0, flameWidth * 0.24, -flameWidth * 0.48, 1);
    fireCtx.closePath();
    fireCtx.fill();

    // Maliwanag na gitnang core ng apoy
    const innerGrad = fireCtx.createRadialGradient(
      swayX * 0.25,
      -flameHeight * 0.28,
      1,
      swayX * 0.25,
      -flameHeight * 0.28,
      flameWidth * 0.65
    );
    innerGrad.addColorStop(0, "#ffffff");
    innerGrad.addColorStop(0.55, "#ffe680");
    innerGrad.addColorStop(1, "rgba(255, 140, 0, 0)");

    fireCtx.fillStyle = innerGrad;
    fireCtx.beginPath();
    fireCtx.ellipse(
      swayX * 0.25,
      -flameHeight * 0.3,
      flameWidth * 0.33,
      flameHeight * 0.31,
      swayX * 0.03,
      0,
      Math.PI * 2
    );
    fireCtx.fill();

    // Banayad na asul-puting base malapit sa mitsa tulad ng totoong apoy
    if (!isBlowing) {
      fireCtx.fillStyle = "rgba(120, 185, 255, 0.42)";
      fireCtx.beginPath();
      fireCtx.ellipse(swayX * 0.1, -1.5, flameWidth * 0.26, 3.2, 0, 0, Math.PI * 2);
      fireCtx.fill();
    }

    fireCtx.restore();
  }

  if (smokeParticles.length > 0) {
    for (let i = smokeParticles.length - 1; i >= 0; i--) {
      const p = smokeParticles[i];
      p.x += p.vx + Math.sin(now * 0.005 + i) * 0.25;
      p.y += p.vy;
      p.radius += p.growth;
      p.alpha -= 0.014;

      if (p.alpha <= 0) {
        smokeParticles.splice(i, 1);
        continue;
      }

      const smokeGrad = fireCtx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.radius);
      smokeGrad.addColorStop(0, `rgba(235, 232, 245, ${p.alpha})`);
      smokeGrad.addColorStop(1, "rgba(210, 205, 225, 0)");

      fireCtx.fillStyle = smokeGrad;
      fireCtx.beginPath();
      fireCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      fireCtx.fill();
    }
  }

  requestAnimationFrame(renderCandleFire);
}

// I-block ang paglipat sa wish section kapag pinindot, hinold, o na-spam click ang cake/candle
const cakeBlockTargets = [cakeAreaEl, fireCanvas].filter(Boolean);
const blockedCakeEvents = ["click", "dblclick", "pointerdown", "touchstart"];

cakeBlockTargets.forEach((target) => {
  blockedCakeEvents.forEach((evtName) => {
    target.addEventListener(
      evtName,
      (e) => {
        if (blowCandleBtn && blowCandleBtn.contains(e.target)) return;
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === "function") {
          e.stopImmediatePropagation();
        }
        if (evtName === "click") {
          triggerCandleBlowVisuals();
        }
      },
      true
    );
  });
});

if (fireCtx) {
  renderCandleFire();
}

// Tanging ang #blowButton lang ang mag-a-allow ng paglipat sa wish section
if (blowCandleBtn) {
  blowCandleBtn.addEventListener("click", (e) => {
    e.preventDefault();
    allowWishNavigation = true;
    triggerCandleBlowVisuals();

    setTimeout(() => {
      showWishSectionNow();
    }, 260);
  });
}

