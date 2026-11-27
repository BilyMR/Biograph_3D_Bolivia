// ============================================================================
// BioGraph 3D — Interfaz de Usuario, HUD, Raycaster y Proyecciones 2D (Tema 5)
// Paneles Glassmorphism, Filtros Combinados, Ficha de Paciente y Consola JSON
// ============================================================================
import * as THREE from 'three';
import { activeCamera, setCameraProjection, applyCameraPreset, focusCameraOn } from './scene.js';
import { patientNodes, switchViewMode, filterCohort, currentViewMode, worldLabels } from './cohort.js';

export let selectedNode = null;

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const projVec = new THREE.Vector3();

let pickableMeshesRef = [];
let currentFilterCallback = null;

export function initUI(pickableMeshes, onFiltersChanged, onApplyCustomJson) {
  pickableMeshesRef = pickableMeshes;
  currentFilterCallback = onFiltersChanged;

  const topBarEl = document.getElementById('main-top-bar');
  const leftSidebarEl = document.getElementById('left-sidebar');
  const popupEl = document.getElementById('patient-popup');
  const consoleOut = document.getElementById('console-output');

  // ==========================================================================
  // 1. SELECTORES DE VISTA TRIDIMENSIONAL (4 MODOS)
  // ==========================================================================
  const viewBtns = {
    'TRAYECTORIA': document.getElementById('btn-trayectoria'),
    'POBLACION': document.getElementById('btn-poblacion'),
    'GEOGRAFICA': document.getElementById('btn-geografica'),
    'SINIESTRALIDAD': document.getElementById('btn-siniestralidad')
  };

  Object.entries(viewBtns).forEach(([viewKey, btn]) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      Object.values(viewBtns).forEach(b => b?.classList.remove('active'));
      btn.classList.add('active');
      switchViewMode(viewKey);
    });
  });

  // ==========================================================================
  // 2. PRESETS DE CÁMARA
  // ==========================================================================
  const cameraSelect = document.getElementById('camera-presets');
  if (cameraSelect) {
    cameraSelect.addEventListener('change', (e) => {
      applyCameraPreset(e.target.value);
    });
  }

  // ==========================================================================
  // 3. FILTROS COMBINADOS & BÚSQUEDA EN TIEMPO REAL
  // ==========================================================================
  const searchInput = document.getElementById('search-patient');
  const filterGenero = document.getElementById('filter-genero');
  const filterEspecialidad = document.getElementById('filter-especialidad');
  const filterClinica = document.getElementById('filter-clinica');
  const filterRiesgo = document.getElementById('filter-riesgo');

  function triggerFilters() {
    const criteria = {
      searchText: searchInput?.value || '',
      genero: filterGenero?.value || 'TODOS',
      especialidad: filterEspecialidad?.value || 'TODAS',
      clinica: filterClinica?.value || 'TODAS',
      riesgo: filterRiesgo?.value || 'TODOS'
    };

    if (currentFilterCallback) {
      currentFilterCallback(criteria);
    }
  }

  searchInput?.addEventListener('input', triggerFilters);
  filterGenero?.addEventListener('change', triggerFilters);
  filterEspecialidad?.addEventListener('change', triggerFilters);
  filterClinica?.addEventListener('change', triggerFilters);
  filterRiesgo?.addEventListener('change', triggerFilters);

  // ==========================================================================
  // 4. RAYCASTER PARA DETECCIÓN DE CLICS EN PERSONAJES 3D (RÚBRICA FASE 2)
  // ==========================================================================
  window.addEventListener('pointerdown', (event) => {
    // Si el clic ocurrió sobre algún panel o botón del HUD, no procesar raycasting
    if (event.target.closest('.top-bar, .side-legend, .console-hud, #patient-popup, .timeline-bar, .sidebar-toggle-btn')) {
      return;
    }

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, activeCamera);
    const intersects = raycaster.intersectObjects(pickableMeshesRef, true);

    if (intersects.length > 0) {
      let hitObj = intersects[0].object;
      while (hitObj && !hitObj.userData.parentWrapper && hitObj.parent) {
        hitObj = hitObj.parent;
      }

      const wrapper = hitObj.userData.parentWrapper;
      if (wrapper && wrapper.visible) {
        const data = wrapper.userData.patientData;
        selectedNode = patientNodes.find(n => n.wrapper === wrapper);

        // Impresión en consola exigida por la Rúbrica de la Fase 2
        console.group(`🎯 [RAYCASTER 3D HIT] Paciente ${data.paciente_id} — ${data.nombre}`);
        console.log("Datos Clínicos y Actuariales (Santa Cruz, Bolivia):", data);
        console.table(data.historial_eventos);
        console.groupEnd();

        // Cargar en la consola HUD visible en pantalla
        if (consoleOut) {
          consoleOut.value = JSON.stringify(data, null, 2);
        }

        // Foco de cámara suave hacia el personaje seleccionado
        focusCameraOn(wrapper.position, 9);

        // Desplegar ficha médica proyectada 2D
        populatePopup(data);
      }
    }
  });

  // ==========================================================================
  // 5. LLENADO Y CONTROLES DEL POPUP DE PACIENTE
  // ==========================================================================
  function populatePopup(data) {
    const idBadge = document.getElementById('pop-id');
    if (idBadge) {
      idBadge.textContent = data.paciente_id;
      idBadge.style.backgroundColor = data.color_incidencia;
    }

    const archivoUsado = data.sexo === 'F'
      ? (data.estado_animacion.includes('idle') ? 'mujer2.glb (Idle)' : 'mujer1.glb (Walk)')
      : (data.estado_animacion.includes('idle') ? 'hombre2.glb (Idle)' : 'hombre1.glb (Walk)');

    document.getElementById('pop-nombre').textContent = data.nombre;
    document.getElementById('pop-sexo-edad').textContent = `${data.sexo === 'F' ? 'Femenino 👩' : 'Masculino 🧑'} · ${data.edad} años`;
    document.getElementById('pop-clinica').textContent = `${data.clinica} (${data.zona_geografica || 'Santa Cruz'})`;
    document.getElementById('pop-especialidad').textContent = data.especialidad;
    document.getElementById('pop-fecha').textContent = data.fecha;
    document.getElementById('pop-costo').textContent = `Bs ${data.costo.toLocaleString('es-BO')}`;
    document.getElementById('pop-anim').textContent = `${data.dias_internacion}d · ${archivoUsado}`;
    document.getElementById('pop-diagnostico').textContent = data.diagnostico;
    document.getElementById('pop-comorbilidad').textContent = data.comorbilidad;
    document.getElementById('pop-inflexion').textContent = data.punto_inflexion;

    const riskBadge = document.getElementById('pop-riesgo');
    if (riskBadge) {
      riskBadge.textContent = data.riesgo || 'Medio';
      riskBadge.className = `risk-badge risk-${(data.riesgo || 'medio').toLowerCase()}`;
    }

    const histContainer = document.getElementById('pop-historial');
    if (histContainer) {
      histContainer.innerHTML = (data.historial_eventos || []).map((ev, idx) => `
        <div class="timeline-step">
          <div>
            <span class="step-date">${ev.fecha}</span>
            <strong class="step-desc">${ev.evento}</strong>
          </div>
          <span class="step-cost">Bs ${ev.costo_bs.toLocaleString('es-BO')}</span>
        </div>
      `).join('');
    }

    popupEl.style.display = 'block';
  }

  function closePopup() {
    selectedNode = null;
    if (popupEl) popupEl.style.display = 'none';
  }

  document.getElementById('btn-close-popup')?.addEventListener('click', closePopup);

  // Probar clips de animación en vivo desde la ficha
  function switchSelectedPatientClip(mode) {
    if (!selectedNode || !selectedNode.actionsMap) return;
    const { walk, idle } = selectedNode.actionsMap;
    if (mode === 'walk' && walk) {
      if (idle) idle.stop();
      walk.reset().play();
    } else if (mode === 'idle' && idle) {
      if (walk) walk.stop();
      idle.reset().play();
    }
  }

  document.getElementById('btn-pop-walk')?.addEventListener('click', () => switchSelectedPatientClip('walk'));
  document.getElementById('btn-pop-idle')?.addEventListener('click', () => switchSelectedPatientClip('idle'));

  // ==========================================================================
  // 6. ACCIONES DE LA CONSOLA JSON (COPIAR / APLICAR EN VIVO)
  // ==========================================================================
  function copyJson(btn) {
    if (!consoleOut) return;
    navigator.clipboard.writeText(consoleOut.value).then(() => {
      const orig = btn.textContent;
      btn.textContent = '✅ ¡Copiado!';
      setTimeout(() => { btn.textContent = orig; }, 1600);
    });
  }

  document.getElementById('btn-copy-json')?.addEventListener('click', (e) => copyJson(e.currentTarget));
  document.getElementById('btn-pop-copy')?.addEventListener('click', (e) => copyJson(e.currentTarget));

  document.getElementById('btn-apply-json')?.addEventListener('click', () => {
    if (!consoleOut || !onApplyCustomJson) return;
    try {
      const parsed = JSON.parse(consoleOut.value);
      onApplyCustomJson(parsed);
    } catch {
      alert("Error en el formato JSON. Por favor verifica las llaves, corchetes y comillas.");
    }
  });

  // ==========================================================================
  // 7. EXPORTACIÓN DE INFORME DE AUDITORÍA (CSV)
  // ==========================================================================
  document.getElementById('btn-export-csv')?.addEventListener('click', () => {
    const visibleData = patientNodes.filter(n => n.wrapper.visible).map(n => n.data);
    if (!visibleData.length) {
      alert("No hay pacientes visibles para exportar.");
      return;
    }

    const headers = ["ID", "Nombre", "Sexo", "Edad", "Clinica", "Zona", "Especialidad", "Diagnostico", "Comorbilidad", "Punto_Inflexion", "Dias_Internacion", "Costo_Bs", "Riesgo"];
    const rows = visibleData.map(p => [
      p.paciente_id,
      `"${p.nombre}"`,
      p.sexo,
      p.edad,
      `"${p.clinica}"`,
      `"${p.zona_geografica || ''}"`,
      `"${p.especialidad}"`,
      `"${p.diagnostico}"`,
      `"${p.comorbilidad}"`,
      `"${p.punto_inflexion}"`,
      p.dias_internacion,
      p.costo,
      p.riesgo || 'Medio'
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Auditoria_BioGraph3D_SantaCruz_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  // ==========================================================================
  // 8. COLAPSO / EXPANSIÓN DE LA BARRA LATERAL
  // ==========================================================================
  const toggleSidebarBtn = document.getElementById('btn-toggle-sidebar');
  if (toggleSidebarBtn && leftSidebarEl) {
    toggleSidebarBtn.addEventListener('click', () => {
      leftSidebarEl.classList.toggle('collapsed');
      const isCollapsed = leftSidebarEl.classList.contains('collapsed');
      toggleSidebarBtn.textContent = isCollapsed ? '▶ Panel' : '◀ Ocultar';
      toggleSidebarBtn.title = isCollapsed ? 'Expandir barra lateral' : 'Minimizar barra lateral';
    });
  }

  return { closePopup };
}

/**
 * Actualiza las tarjetas KPI de la barra superior
 */
export function updateKPIs(visibleList) {
  const totalBs = visibleList.reduce((acc, p) => acc + p.costo, 0);
  const avgBs = visibleList.length ? Math.round(totalBs / visibleList.length) : 0;
  const totalDays = visibleList.reduce((acc, p) => acc + p.dias_internacion, 0);

  const kpiPacientes = document.getElementById('kpi-pacientes');
  const kpiTotal = document.getElementById('kpi-total-bs');
  const kpiPromedio = document.getElementById('kpi-promedio-bs');
  const kpiDias = document.getElementById('kpi-dias-internacion');

  if (kpiPacientes) kpiPacientes.textContent = `${visibleList.length} Afiliados`;
  if (kpiTotal) kpiTotal.textContent = `Bs ${totalBs.toLocaleString('es-BO')}`;
  if (kpiPromedio) kpiPromedio.textContent = `Bs ${avgBs.toLocaleString('es-BO')}`;
  if (kpiDias) kpiDias.textContent = `${totalDays} Días UCI/Sala`;
}

/**
 * Proyecta las coordenadas 3D a la pantalla 2D con Clamping seguro (Tema 5)
 */
export function updateProjections2D() {
  const popupEl = document.getElementById('patient-popup');
  const topBarEl = document.getElementById('main-top-bar');
  const leftSidebarEl = document.getElementById('left-sidebar');

  // 1. Proyección del Pop-up con límites para que no se salga de pantalla
  if (selectedNode && selectedNode.wrapper.visible && popupEl && popupEl.style.display !== 'none') {
    projVec.copy(selectedNode.wrapper.position);
    projVec.y += 1.85;
    projVec.project(activeCamera);

    if (projVec.z > 1) {
      popupEl.style.opacity = '0';
    } else {
      popupEl.style.opacity = '1';

      const screenX = (projVec.x * 0.5 + 0.5) * window.innerWidth;
      const screenY = (-(projVec.y * 0.5) + 0.5) * window.innerHeight;

      const popupW = popupEl.offsetWidth || 360;
      const popupH = popupEl.offsetHeight || 380;
      const topSafe = (topBarEl ? topBarEl.getBoundingClientRect().bottom : 80) + 10;
      const leftSafe = (leftSidebarEl && !leftSidebarEl.classList.contains('collapsed') ? leftSidebarEl.getBoundingClientRect().right : 20) + 14;

      let targetLeft = screenX + 30;
      if (targetLeft + popupW > window.innerWidth - 15) {
        targetLeft = screenX - popupW - 30;
      }
      targetLeft = Math.max(leftSafe, Math.min(targetLeft, window.innerWidth - popupW - 15));

      let targetTop = screenY - popupH * 0.45;
      targetTop = Math.max(topSafe, Math.min(targetTop, window.innerHeight - popupH - 15));

      popupEl.style.left = `${targetLeft}px`;
      popupEl.style.top = `${targetTop}px`;
    }
  }

  // 2. Proyección de Etiquetas Flotantes en el Mundo 3D
  for (let i = 0; i < worldLabels.length; i++) {
    const lbl = worldLabels[i];
    if (lbl.viewMode !== currentViewMode) {
      lbl.el.style.display = 'none';
      continue;
    }

    projVec.copy(lbl.pos).project(activeCamera);

    if (projVec.z > 1) {
      lbl.el.style.display = 'none';
    } else {
      lbl.el.style.display = 'block';
      lbl.el.style.left = `${(projVec.x * 0.5 + 0.5) * window.innerWidth}px`;
      lbl.el.style.top = `${(-(projVec.y * 0.5) + 0.5) * window.innerHeight}px`;
    }
  }
}
