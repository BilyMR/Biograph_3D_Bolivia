// ============================================================================
// BioGraph 3D — Gestión de Cohorte Clínica y Vistas Espaciales (Temas 4 y 5)
// Soporte de 4 Vistas Dinámicas: Trayectoria, Especialidad, Clínicas y Siniestralidad
// ============================================================================
import * as THREE from 'three';
import * as TWEEN from '@tweenjs/tween.js';
import { CLINICAS_CONFIG, ESPECIALIDADES_CONFIG, MESES } from './config.js';
import { createAuraMaterial } from './shaders.js';
import { createSpecialtyHeadBadge } from './badges.js';
import { instantiateCharacter } from './models.js';

export const patientNodes = [];
export const mixers = [];
export const shaderUniformsList = [];
export const headBadgesList = [];
export const worldLabels = [];

export let currentViewMode = 'TRAYECTORIA';

export const trajectoryGuidesGroup = new THREE.Group();
export const specialtyGuidesGroup = new THREE.Group();
export const clinicGuidesGroup = new THREE.Group();
export const costRankingGuidesGroup = new THREE.Group();

/**
 * Convierte una fecha ISO "YYYY-MM-DD" en coordenada temporal continua X ∈ [-22, 22]
 */
export function dateToTimelineX(dateStr) {
  const date = new Date(dateStr + "T00:00:00");
  const start = new Date("2026-01-01T00:00:00");
  const dayOfYear = Math.max(1, Math.floor((date - start) / (1000 * 60 * 60 * 24)));
  return ((dayOfYear - 1) / 364) * 44 - 22;
}

/**
 * Asigna carriles separados en el eje Z para cada paciente en la vista de trayectoria
 */
export function indexToLaneZ(index, total) {
  return (index - (total - 1) / 2) * 2.2;
}

/**
 * Agrega una etiqueta 2D proyectable en el espacio 3D
 */
export function registerWorldLabel(labelsContainer, text, pos3D, viewMode, borderColor = '#38bdf8') {
  const div = document.createElement('div');
  div.className = 'world-label';
  div.style.borderColor = borderColor;
  div.textContent = text;
  labelsContainer.appendChild(div);
  worldLabels.push({ el: div, pos: pos3D, viewMode });
}

/**
 * Inicializa las guías visuales (discos, carriles, marcas de meses y centros médicos)
 */
export function initGuides(scene, labelsContainer) {
  scene.add(trajectoryGuidesGroup);
  scene.add(specialtyGuidesGroup);
  scene.add(clinicGuidesGroup);
  scene.add(costRankingGuidesGroup);

  specialtyGuidesGroup.visible = false;
  clinicGuidesGroup.visible = false;
  costRankingGuidesGroup.visible = false;

  // 1. Marcas de Meses del Año 2026 en la vista de trayectoria
  MESES.forEach((mes, idx) => {
    const x = (idx / 11) * 44 - 22;
    registerWorldLabel(labelsContainer, `${mes} 2026`, new THREE.Vector3(x, 0.2, -19.5), 'TRAYECTORIA');

    // Línea guía tenue en el suelo por mes
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, 0.02, -18.5),
      new THREE.Vector3(x, 0.02, 18.5)
    ]);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.5 });
    trajectoryGuidesGroup.add(new THREE.Line(lineGeo, lineMat));
  });

  // 2. Discos de Agrupación por Especialidad Médica
  Object.entries(ESPECIALIDADES_CONFIG).forEach(([esp, cfg]) => {
    const discGeo = new THREE.CircleGeometry(4.5, 48);
    discGeo.rotateX(-Math.PI / 2);
    const discMat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0.16,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.position.set(cfg.coordenadasCluster.x, 0.02, cfg.coordenadasCluster.z);
    specialtyGuidesGroup.add(discMesh);

    registerWorldLabel(
      labelsContainer,
      `${cfg.icono} ${esp}`,
      new THREE.Vector3(cfg.coordenadasCluster.x, 0.3, cfg.coordenadasCluster.z + 5.1),
      'POBLACION',
      cfg.color
    );
  });

  // 3. Discos de Agrupación por Prestador Clínico de Santa Cruz
  Object.entries(CLINICAS_CONFIG).forEach(([clinica, cfg]) => {
    const discGeo = new THREE.CircleGeometry(5.2, 48);
    discGeo.rotateX(-Math.PI / 2);
    const discMat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.position.set(cfg.coordenadasCluster.x, 0.02, cfg.coordenadasCluster.z);
    clinicGuidesGroup.add(discMesh);

    registerWorldLabel(
      labelsContainer,
      `🏥 ${clinica} (${cfg.zona})`,
      new THREE.Vector3(cfg.coordenadasCluster.x, 0.3, cfg.coordenadasCluster.z + 5.8),
      'GEOGRAFICA',
      cfg.color
    );
  });

  // 4. Guías de la Vista de Siniestralidad (Ranking de Costos Bs)
  const rankingLineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-22, 0.04, 0),
    new THREE.Vector3(22, 0.04, 0)
  ]);
  const rankingLineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
  costRankingGuidesGroup.add(new THREE.Line(rankingLineGeo, rankingLineMat));

  registerWorldLabel(labelsContainer, "Menor Siniestralidad (Bs 4,000+)", new THREE.Vector3(-20, 0.3, -4), 'SINIESTRALIDAD', '#34d399');
  registerWorldLabel(labelsContainer, "Alta Siniestralidad / UCI (Bs 30,000 - 45,000)", new THREE.Vector3(14, 0.3, -4), 'SINIESTRALIDAD', '#ef4444');
}

/**
 * Limpia la cohorte actual de la escena
 */
export function clearCohort(scene) {
  patientNodes.forEach(node => {
    scene.remove(node.wrapper);
  });
  trajectoryGuidesGroup.clear();
  patientNodes.length = 0;
  mixers.length = 0;
  shaderUniformsList.length = 0;
  headBadgesList.length = 0;
}

/**
 * Construye la cohorte completa de pacientes en la escena 3D
 */
export function buildCohort(patients, scene, pickableMeshes) {
  // Conteo de agrupaciones para distribución angular uniforme en círculos
  const specialtyCounts = {};
  const specialtyTotals = {};
  const clinicCounts = {};
  const clinicTotals = {};

  patients.forEach(p => {
    specialtyTotals[p.especialidad] = (specialtyTotals[p.especialidad] || 0) + 1;
    specialtyCounts[p.especialidad] = 0;

    clinicTotals[p.clinica] = (clinicTotals[p.clinica] || 0) + 1;
    clinicCounts[p.clinica] = 0;
  });

  // Ordenamiento para la vista de ranking de siniestralidad (costo ascendente)
  const sortedByCost = [...patients].sort((a, b) => a.costo - b.costo);
  const costRankMap = new Map();
  sortedByCost.forEach((p, rank) => costRankMap.set(p.paciente_id, rank));

  patients.forEach((patient, idx) => {
    const wrapper = new THREE.Group();
    wrapper.userData.patientData = patient;

    // Escala proporcional al impacto financiero (Costo acumulado en Bs)
    const normalizedCost = Math.min(1, Math.max(0, (patient.costo - 4000) / 38000));
    const modelScale = 0.95 + normalizedCost * 0.48;

    // 1. Instanciación del Modelo 3D con SkeletonUtils y AnimationMixer
    const { characterRoot, mixer, actionsMap } = instantiateCharacter(
      patient.sexo,
      patient.estado_animacion,
      modelScale,
      pickableMeshes,
      wrapper
    );
    wrapper.add(characterRoot);
    if (mixer) mixers.push(mixer);

    // 2. Emblema 3D Flotante sobre la cabeza (Especialidad médica)
    const headBadge = createSpecialtyHeadBadge(patient.especialidad, patient.color_incidencia, modelScale);
    headBadge.traverse(obj => {
      if (obj.isMesh) {
        obj.userData.parentWrapper = wrapper;
        pickableMeshes.push(obj);
      }
    });
    wrapper.add(headBadge);
    headBadgesList.push(headBadge);

    // 3. Aura Holográfica Dinámica en el Suelo (GLSL Shader)
    const auraSize = 1.5 + normalizedCost * 1.5;
    const auraGeo = new THREE.PlaneGeometry(auraSize, auraSize);
    auraGeo.rotateX(-Math.PI / 2);

    const { material: auraMat, uniforms: auraUniforms } = createAuraMaterial(
      patient.color_incidencia,
      idx * 0.7,
      patient.riesgo === 'Crítico' ? 1.4 : 1.0
    );
    shaderUniformsList.push(auraUniforms);

    const auraMesh = new THREE.Mesh(auraGeo, auraMat);
    auraMesh.position.y = 0.03;
    wrapper.add(auraMesh);

    // ==========================================
    // CÁLCULO DE LAS 4 POSICIONES DINÁMICAS (M = T · R · S)
    // ==========================================

    // Posición 1: Trayectoria Temporal
    const trajX = dateToTimelineX(patient.fecha);
    const trajZ = indexToLaneZ(idx, patients.length);
    const trajPos = new THREE.Vector3(trajX, 0, trajZ);

    // Posición 2: Población (Cluster por Especialidad)
    const espCfg = ESPECIALIDADES_CONFIG[patient.especialidad] || { coordenadasCluster: { x: 0, z: 0 } };
    const kEsp = specialtyCounts[patient.especialidad]++;
    const totEsp = specialtyTotals[patient.especialidad];
    const angleEsp = (kEsp / totEsp) * Math.PI * 2;
    const clusterEspX = espCfg.coordenadasCluster.x + Math.cos(angleEsp) * 2.4;
    const clusterEspZ = espCfg.coordenadasCluster.z + Math.sin(angleEsp) * 2.4;
    const clusterPos = new THREE.Vector3(clusterEspX, 0, clusterEspZ);

    // Posición 3: Geográfica (Cluster por Centro Médico en Santa Cruz)
    const clinCfg = CLINICAS_CONFIG[patient.clinica] || { coordenadasCluster: { x: 0, z: 0 } };
    const kClin = clinicCounts[patient.clinica]++;
    const totClin = clinicTotals[patient.clinica];
    const angleClin = (kClin / totClin) * Math.PI * 2;
    const geoX = clinCfg.coordenadasCluster.x + Math.cos(angleClin) * 2.6;
    const geoZ = clinCfg.coordenadasCluster.z + Math.sin(angleClin) * 2.6;
    const geoPos = new THREE.Vector3(geoX, 0, geoZ);

    // Posición 4: Siniestralidad (Ranking de Costos en Bs)
    const rank = costRankMap.get(patient.paciente_id) || 0;
    const rankX = ((rank / (patients.length - 1)) * 40) - 20;
    const rankZ = (rank % 2 === 0 ? 1 : -1) * 3.5;
    const rankY = normalizedCost * 1.8; // Podio ascendente
    const rankPos = new THREE.Vector3(rankX, rankY, rankZ);

    // Posición inicial según la vista actual
    wrapper.position.copy(trajPos);
    wrapper.rotation.y = Math.PI / 2;
    scene.add(wrapper);

    // Líneas del historial de eventos médicos (Patient Journey)
    const journeyObjects = [];
    if (patient.historial_eventos && patient.historial_eventos.length > 0) {
      const points = [];
      patient.historial_eventos.forEach((ev, evIdx) => {
        const evX = dateToTimelineX(ev.fecha);
        points.push(new THREE.Vector3(evX, 0.08, trajZ));

        const isInflection = evIdx === patient.historial_eventos.length - 1;
        const nodeMesh = new THREE.Mesh(
          new THREE.SphereGeometry(isInflection ? 0.24 : 0.14, 16, 16),
          new THREE.MeshBasicMaterial({ color: isInflection ? 0xffffff : patient.color_incidencia })
        );
        nodeMesh.position.set(evX, 0.08, trajZ);
        trajectoryGuidesGroup.add(nodeMesh);
        journeyObjects.push(nodeMesh);
      });

      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({ color: patient.color_incidencia, transparent: true, opacity: 0.72 })
      );
      trajectoryGuidesGroup.add(line);
      journeyObjects.push(line);
    }

    patientNodes.push({
      wrapper,
      data: patient,
      mixer,
      actionsMap,
      journeyObjects,
      trajPos,
      clusterPos,
      geoPos,
      rankPos
    });
  });

  return patientNodes;
}

/**
 * Conmuta fluidamente entre las 4 vistas 3D mediante Tween.js
 */
export function switchViewMode(targetView) {
  if (currentViewMode === targetView) return;
  currentViewMode = targetView;

  trajectoryGuidesGroup.visible = (targetView === 'TRAYECTORIA');
  specialtyGuidesGroup.visible = (targetView === 'POBLACION');
  clinicGuidesGroup.visible = (targetView === 'GEOGRAFICA');
  costRankingGuidesGroup.visible = (targetView === 'SINIESTRALIDAD');

  patientNodes.forEach((node, i) => {
    let dest;
    let targetRotY = 0;

    if (targetView === 'TRAYECTORIA') {
      dest = node.trajPos;
      targetRotY = Math.PI / 2; // Mirando hacia la derecha a lo largo del tiempo
    } else if (targetView === 'POBLACION') {
      dest = node.clusterPos;
      targetRotY = Math.random() * Math.PI * 2;
    } else if (targetView === 'GEOGRAFICA') {
      dest = node.geoPos;
      targetRotY = Math.random() * Math.PI * 2;
    } else if (targetView === 'SINIESTRALIDAD') {
      dest = node.rankPos;
      targetRotY = 0; // Mirando hacia el frente
    }

    new TWEEN.Tween(node.wrapper.position)
      .to({ x: dest.x, y: dest.y, z: dest.z }, 1300 + i * 30)
      .easing(TWEEN.Easing.Cubic.InOut)
      .start();

    new TWEEN.Tween(node.wrapper.rotation)
      .to({ y: targetRotY }, 1100)
      .easing(TWEEN.Easing.Quadratic.Out)
      .start();
  });
}

/**
 * Filtra la cohorte según los criterios seleccionados en el HUD
 */
export function filterCohort(criteria) {
  const {
    genero = 'TODOS',
    especialidad = 'TODAS',
    clinica = 'TODAS',
    riesgo = 'TODOS',
    searchText = '',
    maxDate = null
  } = criteria;

  const search = searchText.trim().toLowerCase();
  const visiblePatients = [];

  patientNodes.forEach(node => {
    const p = node.data;

    const matchGender = (genero === 'TODOS') || (p.sexo === genero);
    const matchEsp = (especialidad === 'TODAS') || (p.especialidad === especialidad);
    const matchClinica = (clinica === 'TODAS') || (p.clinica === clinica);
    const matchRiesgo = (riesgo === 'TODOS') || (p.riesgo === riesgo);

    const matchSearch = !search ||
      p.nombre.toLowerCase().includes(search) ||
      p.paciente_id.toLowerCase().includes(search) ||
      p.diagnostico.toLowerCase().includes(search) ||
      p.comorbilidad.toLowerCase().includes(search);

    const matchDate = !maxDate || (new Date(p.fecha) <= maxDate);

    const isVisible = matchGender && matchEsp && matchClinica && matchRiesgo && matchSearch && matchDate;

    node.wrapper.visible = isVisible;
    node.journeyObjects.forEach(obj => { obj.visible = isVisible; });

    if (isVisible) {
      visiblePatients.push(p);
    }
  });

  return visiblePatients;
}
