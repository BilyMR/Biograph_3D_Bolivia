// ============================================================================
// BioGraph 3D — Controlador y Reproductor de Línea de Tiempo (2026)
// Análisis de Picos Estacionales, Siniestralidad y Evolución Cronológica
// ============================================================================
import { MESES } from './config.js';

let isPlaying = false;
let playInterval = null;
let currentDayOfYear = 365; // Por defecto: ver todo el año
let onDateChangeListener = null;

const startOfYear = new Date("2026-01-01T00:00:00");

export function dayOfYearToDate(day) {
  const d = new Date(startOfYear.getTime() + (day - 1) * 24 * 60 * 60 * 1000);
  return d;
}

export function formatDateLabel(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const monthName = MESES[date.getMonth()];
  const year = date.getFullYear();
  return `${day} de ${monthName}, ${year}`;
}

export function initTimelineController(onDateChange) {
  onDateChangeListener = onDateChange;

  const slider = document.getElementById('timeline-slider');
  const btnPlay = document.getElementById('btn-timeline-play');
  const btnReset = document.getElementById('btn-timeline-reset');
  const dateDisplay = document.getElementById('timeline-date-display');
  const monthBadge = document.getElementById('timeline-month-badge');

  function updateDisplay(day, triggerCallback = true) {
    currentDayOfYear = day;
    const date = dayOfYearToDate(day);

    if (dateDisplay) {
      dateDisplay.textContent = formatDateLabel(date);
    }
    if (monthBadge) {
      monthBadge.textContent = MESES[date.getMonth()];
    }
    if (slider) {
      slider.value = day;
    }

    if (triggerCallback && onDateChangeListener) {
      onDateChangeListener(date, day);
    }
  }

  if (slider) {
    slider.addEventListener('input', (e) => {
      pausePlayback();
      const val = parseInt(e.target.value, 10);
      updateDisplay(val, true);
    });
  }

  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      if (isPlaying) {
        pausePlayback();
      } else {
        startPlayback();
      }
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      pausePlayback();
      updateDisplay(365, true);
    });
  }

  function startPlayback() {
    isPlaying = true;
    if (btnPlay) {
      btnPlay.innerHTML = '⏸ Pausar';
      btnPlay.classList.add('playing');
    }

    // Si ya estamos al final del año, reiniciar al inicio
    if (currentDayOfYear >= 365) {
      currentDayOfYear = 1;
    }

    playInterval = setInterval(() => {
      currentDayOfYear += 3; // Avanza de a 3 días por tick
      if (currentDayOfYear >= 365) {
        currentDayOfYear = 365;
        updateDisplay(currentDayOfYear, true);
        pausePlayback();
      } else {
        updateDisplay(currentDayOfYear, true);
      }
    }, 120);
  }

  function pausePlayback() {
    isPlaying = false;
    if (playInterval) {
      clearInterval(playInterval);
      playInterval = null;
    }
    if (btnPlay) {
      btnPlay.innerHTML = '▶ Reproducir Año 2026';
      btnPlay.classList.remove('playing');
    }
  }

  // Inicialización con el año completo visible
  updateDisplay(365, false);

  return {
    getCurrentDay: () => currentDayOfYear,
    getCurrentDate: () => dayOfYearToDate(currentDayOfYear),
    play: startPlayback,
    pause: pausePlayback
  };
}
