// AeroCinema Main Application Orchestrator (ES6 Module)

import { initWeather } from "./weather.js";
import { initMovie, updateMovieApiKey } from "./movie.js";

// --- 1. GLOBAL STATE DEFINITION ---
const appState = {
  tempUnit: "C",       // Default temperature unit
  omdbApiKey: ""       // Custom OMDb API key entered by user
};

// --- 2. STARTUP OPERATIONS ---
document.addEventListener("DOMContentLoaded", () => {
  loadPreferences();
  initTabNavigation();
  initSettingsModal();
  
  // Initialize sub-modules
  initWeather(appState);
  initMovie(appState);
});

// --- 3. TAB NAVIGATION ROUTING ---
function initTabNavigation() {
  const tabs = document.querySelectorAll(".nav-tab");
  const views = document.querySelectorAll(".view-section");
  const glow1 = document.getElementById("dynamic-glow-1");
  const glow2 = document.getElementById("dynamic-glow-2");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const targetViewId = tab.dataset.tab;

      // Update Tab Button Active State
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      // Toggle Active View Panels
      views.forEach(view => {
        if (view.id === targetViewId) {
          view.classList.add("active-view");
        } else {
          view.classList.remove("active-view");
        }
      });

      // Shift Glow Orb Colors based on view
      if (targetViewId === "weather-view") {
        glow1.style.background = "radial-gradient(circle, rgba(56,189,248,0.6) 0%, rgba(139,92,246,0) 70%)";
        glow2.style.background = "radial-gradient(circle, rgba(139,92,246,0.3) 0%, rgba(56,189,248,0) 70%)";
      } else if (targetViewId === "movie-view") {
        glow1.style.background = "radial-gradient(circle, rgba(139,92,246,0.6) 0%, rgba(56,189,248,0) 70%)";
        glow2.style.background = "radial-gradient(circle, rgba(56,189,248,0.3) 0%, rgba(139,92,246,0) 70%)";
      }
    });
  });
}

// --- 4. PREFERENCES MANAGER ---
function loadPreferences() {
  // Load temperature unit (defaults to C)
  appState.tempUnit = localStorage.getItem("tempUnit") || "C";
  
  // Load custom OMDb API Key (if exists)
  appState.omdbApiKey = localStorage.getItem("omdbApiKey") || "";
  
  // Update unit switcher UI
  const tempUnitSwitch = document.getElementById("temp-unit-toggle");
  if (tempUnitSwitch) {
    tempUnitSwitch.querySelectorAll(".unit-btn").forEach(btn => {
      if (btn.dataset.unit === appState.tempUnit) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });
  }
}

// --- 5. SETTINGS OVERLAY CONTROLLER ---
function initSettingsModal() {
  const modal = document.getElementById("settings-modal");
  const openBtn = document.getElementById("settings-btn");
  const closeBtn = document.getElementById("settings-modal-close");
  const settingsForm = document.getElementById("settings-form");
  const keyInput = document.getElementById("omdb-api-key-input");
  const resetBtn = document.getElementById("settings-reset-key");

  // Open Settings Modal
  openBtn.addEventListener("click", () => {
    keyInput.value = appState.omdbApiKey; // Load current key into input
    modal.classList.add("active");
  });

  // Close Settings Modal
  const closeModal = () => {
    modal.classList.remove("active");
  };

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Handle Form Submission
  settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newKey = keyInput.value.trim();
    
    appState.omdbApiKey = newKey;
    if (newKey) {
      localStorage.setItem("omdbApiKey", newKey);
      alert("Custom OMDb API Key successfully saved and activated!");
    } else {
      localStorage.removeItem("omdbApiKey");
      alert("Custom OMDb API Key cleared. Now using default developer key.");
    }
    
    // Broadcast key change to movie module
    updateMovieApiKey(newKey);
    closeModal();
  });

  // Reset to default developer key
  resetBtn.addEventListener("click", () => {
    keyInput.value = "";
  });
}
