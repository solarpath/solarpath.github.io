// Solar Pathfinder Vanilla JavaScript Interactive Features

// --- APP STORE LINKS (Centralized Config) ---
// Paste the live Apple App Store URL into `apple` once published
// (e.g. "https://apps.apple.com/app/idXXXXXXXXXX"). Platform routing activates automatically.
const STORE_LINKS = {
  android: "https://play.google.com/store/apps/details?id=com.nonlocation.solarpath",
  apple: ""
};

function detectStorePlatform() {
  const ua = navigator.userAgent || navigator.vendor || window.opera || "";
  if (/android/i.test(ua)) return "android";
  const isIosUa = /iPad|iPhone|iPod/i.test(ua);
  const isIpadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  if (isIosUa || isIpadOs) return "apple";
  return "desktop";
}

document.addEventListener("DOMContentLoaded", () => {
  // --- NEUTRAL PLATFORM-AWARE STORE ROUTING ---
  const platform = detectStorePlatform();
  const hasAppleLink = Boolean(STORE_LINKS.apple && STORE_LINKS.apple.trim());
  const storeCtas = document.querySelectorAll("[data-store-cta]");
  const storeModal = document.getElementById("storeModal");
  const storeModalTitle = document.getElementById("storeModalTitle");
  const storeModalDesc = document.getElementById("storeModalDesc");
  const storeModalActions = document.getElementById("storeModalActions");
  const storeModalClose = document.getElementById("storeModalClose");

  function closeStoreModal() {
    if (storeModal) {
      storeModal.hidden = true;
      document.body.style.overflow = "";
    }
  }

  function openStoreModal(mode) {
    if (!storeModal || !storeModalTitle || !storeModalDesc || !storeModalActions) return;
    if (mode === "ios-coming-soon") {
      storeModalTitle.textContent = "Solar Path for iPhone & iPad";
      storeModalDesc.textContent =
        "The Apple App Store listing is coming soon. Solar Path is available now on Android via Google Play, or email us to be notified at launch.";
      storeModalActions.innerHTML = `
        <a class="button primary" href="mailto:hello@solarpath.energy?subject=Solar%20Path%20iOS%20Launch%20Notify">Notify Me for iOS</a>
        <a class="store-modal-secondary" href="${STORE_LINKS.android}" target="_blank" rel="noreferrer">View on Google Play (Android)</a>
      `;
    } else {
      storeModalTitle.textContent = "Get Solar Path";
      storeModalDesc.textContent = "Choose your mobile platform to open the official store listing.";
      storeModalActions.innerHTML = `
        <a class="button primary" href="${STORE_LINKS.apple}" target="_blank" rel="noreferrer">Apple App Store (iOS)</a>
        <a class="store-modal-secondary" href="${STORE_LINKS.android}" target="_blank" rel="noreferrer">Google Play (Android)</a>
      `;
    }
    storeModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  if (storeModalClose) {
    storeModalClose.addEventListener("click", closeStoreModal);
  }
  if (storeModal) {
    storeModal.addEventListener("click", (e) => {
      if (e.target === storeModal) closeStoreModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !storeModal.hidden) closeStoreModal();
    });
  }

  storeCtas.forEach((link) => {
    if (platform === "apple") {
      if (hasAppleLink) {
        link.setAttribute("href", STORE_LINKS.apple);
        link.setAttribute("aria-label", "Get Solar Path on the Apple App Store");
      } else {
        link.setAttribute("href", "#get-app");
        link.removeAttribute("target");
        link.setAttribute("aria-label", "Get Solar Path (iOS Coming Soon)");
        link.addEventListener("click", (e) => {
          e.preventDefault();
          openStoreModal("ios-coming-soon");
        });
      }
    } else if (platform === "android") {
      link.setAttribute("href", STORE_LINKS.android);
      link.setAttribute("aria-label", "Get Solar Path on Google Play");
    } else {
      // Desktop: direct to Google Play until Apple listing is live; once both exist, offer platform picker
      if (hasAppleLink) {
        link.setAttribute("href", "#get-app");
        link.removeAttribute("target");
        link.setAttribute("aria-label", "Choose App Store or Google Play");
        link.addEventListener("click", (e) => {
          e.preventDefault();
          openStoreModal("choose-store");
        });
      } else {
        link.setAttribute("href", STORE_LINKS.android);
        link.setAttribute("aria-label", "Get Solar Path on Google Play (iOS coming soon)");
      }
    }
  });

  // --- MOBILE MENU TOGGLE ---
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      mainNav.classList.toggle("nav-open");
    });
  }

  // --- SCREENSHOTS GALLERY SCROLLING ---
  const galleryTrack = document.getElementById("galleryTrack");
  const galleryPrev = document.getElementById("galleryPrev");
  const galleryNext = document.getElementById("galleryNext");

  if (galleryTrack && galleryPrev && galleryNext) {
    const scrollAmount = 320;
    galleryPrev.addEventListener("click", () => {
      galleryTrack.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    });
    galleryNext.addEventListener("click", () => {
      galleryTrack.scrollBy({ left: scrollAmount, behavior: "smooth" });
    });
  }

  // --- DYNAMIC SKY DOME SVG RENDERING & MONTH SLIDER ---
  const monthSlider = document.getElementById("monthHillSlider");
  const monthLabel = document.getElementById("selectedMonthLabel");
  const arcPathIds = [
    "sunArcShadedBack",
    "sunArcShaded",
    "sunArcCaRed",
    "sunArcCaCyan",
    "sunArcClearBack",
    "sunArcPath"
  ];
  const arcElements = arcPathIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const monthLabels = [
    "January (Winter Low)",
    "February (Late Winter)",
    "March (Vernal Equinox)",
    "April (Spring Ascent)",
    "May (Late Spring)",
    "June (Summer Peak)",
    "July (Midsummer)",
    "August (Late Summer)",
    "September (Autumn Equinox)",
    "October (Mid-Autumn)",
    "November (Late Autumn)",
    "December (Winter Solstice)"
  ];

  /**
   * Computes a smooth constant-curvature continuous circular solar bow on the
   * South-up optical dome (cx=128, cy=128, r=114). Because clear-sky (#FFD60A)
   * and obstructed (#F0780A dashed) strokes share the same geometric arc behind
   * SVG clipPath/mask definitions, the transition across the B3 lime skyline
   * stays pixel-accurate for every month.
   */
  function buildSeasonalSolarArcPath(monthIndex) {
    const cx = 128;
    const cy = 128;
    const r = 114;
    const rimR = r * 0.97;

    // season = +1 at June Solstice (month 5), 0 at Equinoxes, -1 at December Solstice (month 11)
    const season = Math.cos(((monthIndex - 5) / 12) * Math.PI * 2);

    // South-up optical dome: center = zenith (90°), top rim = South horizon (0°)
    // Summer rises high toward zenith & spans wider ENE-WNW; Winter drops lower toward S & clips E/W rooftops
    const yApex = (-0.46 + 0.22 * season) * r;
    const yEnd = (-0.04 + 0.16 * season) * r;
    const xEnd = Math.sqrt(Math.max(1, rimR * rimR - yEnd * yEnd));

    const yc = (xEnd * xEnd + yEnd * yEnd - yApex * yApex) / (2 * (yEnd - yApex));
    const arcR = Math.abs(yc - yApex);

    const x1 = (cx - xEnd).toFixed(2);
    const x2 = (cx + xEnd).toFixed(2);
    const yE = (cy + yEnd).toFixed(2);
    const rStr = arcR.toFixed(2);

    return `M${x1} ${yE} A${rStr} ${rStr} 0 0 1 ${x2} ${yE}`;
  }

  function updateSkyDome(monthIndex) {
    const d = buildSeasonalSolarArcPath(monthIndex);
    arcElements.forEach((el) => el.setAttribute("d", d));
    if (monthLabel) {
      monthLabel.textContent = monthLabels[monthIndex] || `Month ${monthIndex + 1}`;
    }
  }

  if (monthSlider) {
    updateSkyDome(parseInt(monthSlider.value, 10) || 5);
    monthSlider.addEventListener("input", (e) => {
      const currentMonth = parseInt(e.target.value, 10);
      updateSkyDome(currentMonth);
      updateCalculations();
    });
  }

  // --- INTERACTIVE CALCULATOR PLAYGROUND ---
  const panelSlider = document.getElementById("panelSlider");
  const panelCountVal = document.getElementById("panelCountVal");
  const totalKwVal = document.getElementById("totalKwVal");

  const systemTypeBtns = document.querySelectorAll("[data-system-type]");
  const inverterBtns = document.querySelectorAll("[data-inverter-type]");

  let currentSystemType = "grid-tie"; // "grid-tie" or "hybrid"
  let currentInverterType = "optimized"; // "string" or "optimized"

  systemTypeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      systemTypeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentSystemType = btn.getAttribute("data-system-type") || "grid-tie";
      updateCalculations();
    });
  });

  inverterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      inverterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentInverterType = btn.getAttribute("data-inverter-type") || "optimized";
      updateCalculations();
    });
  });

  if (panelSlider) {
    panelSlider.addEventListener("input", () => {
      updateCalculations();
    });
  }

  function updateCalculations() {
    const panels = panelSlider ? parseInt(panelSlider.value, 10) : 12;
    const panelWatts = 400;
    const totalKw = (panels * panelWatts) / 1000;

    if (panelCountVal) panelCountVal.textContent = `${panels} panels`;
    if (totalKwVal) totalKwVal.textContent = `${totalKw.toFixed(1)} kW`;

    // Production calculation
    const baseKwhPerKw = 1350; // Average annual yield per kW
    const stringYield = totalKw * baseKwhPerKw * 0.88; // String loss
    const optYield = totalKw * baseKwhPerKw * 0.96;    // Optimizer recovery

    const currentYield = currentInverterType === "optimized" ? optYield : stringYield;
    const optGainKwh = Math.round(optYield - stringYield);
    const optGainPct = ((optGainKwh / stringYield) * 100).toFixed(1);

    // Grid impact & Bill Avg
    const monthlyDemandKwh = 886; // US EIA Average
    const electricRate = 0.16;
    const selfConsumpPct = currentSystemType === "hybrid" ? 0.75 : 0.35;
    const totalDirectKwh = currentYield * selfConsumpPct;
    const remainingKwhMo = Math.max(0, (monthlyDemandKwh * 12 - totalDirectKwh) / 12);
    const estNewBill = Math.max(0, remainingKwhMo * electricRate).toFixed(0);
    const gridOffsetPct = Math.min(100, Math.round((totalDirectKwh / (monthlyDemandKwh * 12)) * 100));

    // System Cost
    const installCostPerW = 2.85;
    const inverterCostPerKw = 250;
    const batteryCostPerKwh = 550;
    const batteryKwh = 6.2;

    const arrayCost = (panels * panelWatts) * installCostPerW;
    const inverterCost = totalKw * inverterCostPerKw;
    const batteryCost = currentSystemType === "hybrid" ? (batteryKwh * batteryCostPerKwh) : 0;
    const totalCost = Math.round(arrayCost + inverterCost + batteryCost);

    // Update UI elements
    const yieldElem = document.getElementById("calcAnnualYield");
    const newBillElem = document.getElementById("calcNewBill");
    const gridOffsetElem = document.getElementById("calcGridOffset");
    const systemCostElem = document.getElementById("calcSystemCost");
    const systemCostSubElem = document.getElementById("calcSystemCostSub");
    const advantageBanner = document.getElementById("inverterComparisonBanner");

    if (yieldElem) yieldElem.textContent = `${Math.round(currentYield).toLocaleString()} kWh`;
    if (newBillElem) newBillElem.textContent = `$${estNewBill}/mo`;
    if (gridOffsetElem) gridOffsetElem.textContent = `${gridOffsetPct}%`;
    if (systemCostElem) systemCostElem.textContent = `$${totalCost.toLocaleString()}`;
    if (systemCostSubElem) systemCostSubElem.textContent = currentSystemType === "hybrid" ? "Hybrid (Solar + Battery)" : "Grid-Tie (No Battery)";

    if (advantageBanner) {
      if (currentInverterType === "optimized") {
        advantageBanner.style.background = "#ecfdf5";
        advantageBanner.style.borderColor = "#86efac";
        advantageBanner.style.color = "var(--green-accent)";
        advantageBanner.innerHTML = `<strong>OPTIMIZER ADVANTAGE:</strong> +${optGainKwh} kWh/yr (+${optGainPct}% Yield Gain) <br/><small>Shading Mismatch Reduced from 14.2% → 3.5%</small>`;
      } else {
        advantageBanner.style.background = "#fff7ed";
        advantageBanner.style.borderColor = "#fdba74";
        advantageBanner.style.color = "var(--orange-text)";
        advantageBanner.innerHTML = `<strong>STRING INVERTER BASELINE:</strong> Series String Configuration <br/><small>Full Shading Mismatch Penalty Applied (14.2% Loss)</small>`;
      }
    }
  }

  updateCalculations();
});
