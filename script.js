// Solar Pathfinder Vanilla JavaScript Interactive Features

document.addEventListener("DOMContentLoaded", () => {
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
  const sunArcPath = document.getElementById("sunArcPath");
  const sunHalo = document.getElementById("sunHalo");
  const sunCore = document.getElementById("sunCore");

  const monthNamesFull = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  function updateSkyDome(monthIndex) {
    const monthOffset = Math.sin(((monthIndex - 2.5) / 12) * Math.PI * 2) * 16;
    const sunY = 34 - monthOffset;
    const midY = 28 - monthOffset;

    if (sunArcPath) {
      sunArcPath.setAttribute("d", `M24 70 Q54 ${midY} 84 70`);
    }
    if (sunHalo) {
      sunHalo.setAttribute("cy", sunY);
    }
    if (sunCore) {
      sunCore.setAttribute("cy", sunY);
    }
  }

  if (monthSlider) {
    monthSlider.addEventListener("input", (e) => {
      const currentMonth = parseInt(e.target.value, 10);
      if (monthLabel) {
        monthLabel.textContent = `${monthNamesFull[currentMonth]} (Month ${currentMonth + 1})`;
      }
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
        advantageBanner.style.background = "rgba(76, 175, 80, 0.12)";
        advantageBanner.style.borderColor = "var(--green-accent)";
        advantageBanner.style.color = "var(--green-accent)";
        advantageBanner.innerHTML = `<strong>OPTIMIZER ADVANTAGE:</strong> +${optGainKwh} kWh/yr (+${optGainPct}% Yield Gain) <br/><small>Shading Mismatch Reduced from 14.2% → 3.5%</small>`;
      } else {
        advantageBanner.style.background = "rgba(255, 152, 0, 0.12)";
        advantageBanner.style.borderColor = "var(--orange)";
        advantageBanner.style.color = "var(--orange)";
        advantageBanner.innerHTML = `<strong>STRING INVERTER BASELINE:</strong> Series String Configuration <br/><small>Full Shading Mismatch Penalty Applied (14.2% Loss)</small>`;
      }
    }
  }

  updateCalculations();
});
