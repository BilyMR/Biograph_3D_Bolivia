// ============================================================================
// BioGraph 3D Santa Cruz, Bolivia — Configuración y Constantes del Sistema
// Informática Médica & Auditoría Actuarial en Salud
// ============================================================================

export const CLINICAS_CONFIG = {
  "Clínica Incor": {
    zona: "Zona Equipetrol Norte",
    color: "#38bdf8",
    coordenadasCluster: { x: -16, z: -10 }
  },
  "Clínica Foianini": {
    zona: "Zona Centro / Casco Viejo",
    color: "#34d399",
    coordenadasCluster: { x: 16, z: -10 }
  },
  "Clínica Las Américas": {
    zona: "Zona Sur / Av. Santos Dumont",
    color: "#f59e0b",
    coordenadasCluster: { x: -16, z: 12 }
  },
  "Clínica Buena Salud": {
    zona: "Zona Norte / Av. Banzer",
    color: "#ec4899",
    coordenadasCluster: { x: 16, z: 12 }
  }
};

export const ESPECIALIDADES_CONFIG = {
  "Cardiología": {
    color: "#FF3B30",
    figura3D: "Octaedro",
    icono: "◆",
    coordenadasCluster: { x: -16, z: -8 }
  },
  "Traumatología": {
    color: "#FF9500",
    figura3D: "Cruz 3D",
    icono: "✚",
    coordenadasCluster: { x: 16, z: -8 }
  },
  "Oncología": {
    color: "#AF52DE",
    figura3D: "Icosaedro",
    icono: "⬡",
    coordenadasCluster: { x: -14, z: 10 }
  },
  "Neurología": {
    color: "#00C7BE",
    figura3D: "Nudo Torus",
    icono: "∞",
    coordenadasCluster: { x: 14, z: 10 }
  },
  "Pediatría": {
    color: "#34C759",
    figura3D: "Dodecaedro",
    icono: "★",
    coordenadasCluster: { x: 0, z: 0 }
  }
};

export const MESES = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun", 
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

export const CAMERA_PRESETS = {
  perspective: {
    name: "Perspectiva Libre",
    pos: [6, 26, 44],
    target: [0, 0, 0],
    isOrtho: false
  },
  isometric: {
    name: "Isométrica (Tema 5)",
    pos: [34, 28, 34],
    target: [0, 0, 0],
    isOrtho: true
  },
  topDown: {
    name: "Cenital / Mapa 2D",
    pos: [0, 56, 0.001],
    target: [0, 0, 0],
    isOrtho: false
  },
  frontal: {
    name: "Frontal / Timeline",
    pos: [0, 6, 42],
    target: [0, 1.5, 0],
    isOrtho: false
  }
};

export const FALLBACK_PATIENTS = [
  {
    paciente_id: "P-01",
    nombre: "Carlos Méndez Roca",
    edad: 62,
    sexo: "M",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Equipetrol Norte",
    clinica: "Clínica Incor",
    fecha: "2026-03-15",
    especialidad: "Cardiología",
    diagnostico: "Infarto agudo de miocardio + Angioplastia transluminal",
    comorbilidad: "Hipertensión arterial severa y Diabetes Tipo 2",
    punto_inflexion: "Urgencia coronaria tras 2 controles ambulatorios omitidos",
    dias_internacion: 6,
    costo: 28500,
    riesgo: "Alto",
    estado_animacion: "walk_limp",
    color_incidencia: "#FF3B30",
    historial_eventos: [
      { fecha: "2026-01-12", evento: "Consulta Externa Cardiología", costo_bs: 350 },
      { fecha: "2026-02-18", evento: "Ecocardiograma Doppler Color", costo_bs: 1200 },
      { fecha: "2026-03-15", evento: "Cateterismo e Internación en UCI", costo_bs: 26950 }
    ]
  },
  {
    paciente_id: "P-02",
    nombre: "María Fernanda Suárez",
    edad: 34,
    sexo: "F",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Centro / Casco Viejo",
    clinica: "Clínica Foianini",
    fecha: "2026-04-22",
    especialidad: "Traumatología",
    diagnostico: "Reconstrucción artroscópica de ligamento cruzado anterior",
    comorbilidad: "Sin comorbilidad previa reportada",
    punto_inflexion: "Cirugía artroscópica con colocación de injerto tendinoso",
    dias_internacion: 3,
    costo: 14800,
    riesgo: "Medio",
    estado_animacion: "walk_limp",
    color_incidencia: "#FF9500",
    historial_eventos: [
      { fecha: "2026-03-28", evento: "Emergencia Traumatológica y Férula", costo_bs: 450 },
      { fecha: "2026-04-05", evento: "Resonancia Magnética de Rodilla", costo_bs: 2150 },
      { fecha: "2026-04-22", evento: "Artroscopía Quirúrgica y Hospitalización", costo_bs: 12200 }
    ]
  },
  {
    paciente_id: "P-03",
    nombre: "Jorge Aramayo Vargas",
    edad: 68,
    sexo: "M",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Equipetrol Norte",
    clinica: "Clínica Incor",
    fecha: "2026-02-10",
    especialidad: "Cardiología",
    diagnostico: "Insuficiencia cardíaca congestiva descompensada",
    comorbilidad: "EPOC tabáquico y Fibrilación auricular crónica",
    punto_inflexion: "Crisis respiratoria en cambio estacional con ingreso a UCI",
    dias_internacion: 8,
    costo: 32400,
    riesgo: "Crítico",
    estado_animacion: "idle_severe",
    color_incidencia: "#FF3B30",
    historial_eventos: [
      { fecha: "2026-01-08", evento: "Consulta de Control Neumológico", costo_bs: 300 },
      { fecha: "2026-01-25", evento: "Monitoreo Holter 24 Horas", costo_bs: 900 },
      { fecha: "2026-02-10", evento: "Internación en Unidad Coronaria", costo_bs: 31200 }
    ]
  },
  {
    paciente_id: "P-04",
    nombre: "Lucía Torrez Salvatierra",
    edad: 7,
    sexo: "F",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Norte / Av. Banzer",
    clinica: "Clínica Buena Salud",
    fecha: "2026-06-18",
    especialidad: "Pediatría",
    diagnostico: "Neumonía bacteriana complicada con derrame pleural leve",
    comorbilidad: "Asma bronquial infantil moderada",
    punto_inflexion: "Pico invernal con requerimiento urgente de oxigenoterapia",
    dias_internacion: 4,
    costo: 6400,
    riesgo: "Medio",
    estado_animacion: "walk_normal",
    color_incidencia: "#34C759",
    historial_eventos: [
      { fecha: "2026-05-30", evento: "Consulta Médica Pediátrica", costo_bs: 250 },
      { fecha: "2026-06-10", evento: "Radiografía de Tórax y Laboratorios", costo_bs: 650 },
      { fecha: "2026-06-18", evento: "Internación Pediátrica y Antibioticoterapia", costo_bs: 5500 }
    ]
  },
  {
    paciente_id: "P-05",
    nombre: "Roberto Gutiérrez Paz",
    edad: 55,
    sexo: "M",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Sur / Av. Santos Dumont",
    clinica: "Clínica Las Américas",
    fecha: "2026-08-05",
    especialidad: "Oncología",
    diagnostico: "Resección tumoral colo-rectal + Inicio de quimioterapia",
    comorbilidad: "Anemia microcítica secundaria crónica",
    punto_inflexion: "Hallazgo tomográfico con cirugía radical no demorable",
    dias_internacion: 10,
    costo: 42000,
    riesgo: "Crítico",
    estado_animacion: "idle_severe",
    color_incidencia: "#AF52DE",
    historial_eventos: [
      { fecha: "2026-05-14", evento: "Tomografía Computarizada de Contraste", costo_bs: 2800 },
      { fecha: "2026-06-22", evento: "Biopsia Dirigida e Inmunohistoquímica", costo_bs: 4200 },
      { fecha: "2026-08-05", evento: "Intervención Quirúrgica Mayor y UCI", costo_bs: 35000 }
    ]
  },
  {
    paciente_id: "P-06",
    nombre: "Valeria Camacho Justiniano",
    edad: 29,
    sexo: "F",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Sur / Av. Santos Dumont",
    clinica: "Clínica Las Américas",
    fecha: "2026-05-12",
    especialidad: "Neurología",
    diagnostico: "Status migrañoso refractario y angiografía cerebral",
    comorbilidad: "Cefalea tensional crónica ocupacional",
    punto_inflexion: "Hospitalización tras cuatro visitas sucesivas a urgencias",
    dias_internacion: 2,
    costo: 5200,
    riesgo: "Bajo",
    estado_animacion: "walk_normal",
    color_incidencia: "#00C7BE",
    historial_eventos: [
      { fecha: "2026-03-10", evento: "Consulta Externa Neurología", costo_bs: 350 },
      { fecha: "2026-04-19", evento: "Angiorresonancia Magnética Cerebral", costo_bs: 2450 },
      { fecha: "2026-05-12", evento: "Infusión Endovenosa y Observación", costo_bs: 2400 }
    ]
  },
  {
    paciente_id: "P-07",
    nombre: "Fernando Quiroga Blanco",
    edad: 47,
    sexo: "M",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Norte / Av. Banzer",
    clinica: "Clínica Buena Salud",
    fecha: "2026-07-29",
    especialidad: "Traumatología",
    diagnostico: "Fractura expuesta de tibia y peroné con osteosíntesis",
    comorbilidad: "Sobrepeso grado I y Tabaquismo activo",
    punto_inflexion: "Accidente en vía rápida con colocación de placa de titanio",
    dias_internacion: 5,
    costo: 19600,
    riesgo: "Alto",
    estado_animacion: "walk_limp",
    color_incidencia: "#FF9500",
    historial_eventos: [
      { fecha: "2026-07-29", evento: "Trauma Shock y Radiología de Urgencia", costo_bs: 800 },
      { fecha: "2026-07-30", evento: "Cirugía Ortopédica e Implante", costo_bs: 16800 },
      { fecha: "2026-08-20", evento: "Sesiones de Fisioterapia y Control", costo_bs: 2000 }
    ]
  },
  {
    paciente_id: "P-08",
    nombre: "Patricia Flores Mamani",
    edad: 59,
    sexo: "F",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Equipetrol Norte",
    clinica: "Clínica Incor",
    fecha: "2026-09-14",
    especialidad: "Neurología",
    diagnostico: "Ataque isquémico transitorio (AIT) y endarterectomía",
    comorbilidad: "Hipertensión arterial esencial y Dislipidemia",
    punto_inflexion: "Trombólisis en Stroke Unit dentro de ventana terapéutica",
    dias_internacion: 6,
    costo: 24300,
    riesgo: "Crítico",
    estado_animacion: "walk_limp",
    color_incidencia: "#00C7BE",
    historial_eventos: [
      { fecha: "2026-06-05", evento: "Consulta de Medicina Interna", costo_bs: 300 },
      { fecha: "2026-08-11", evento: "Eco-Doppler Carotídeo Bilateral", costo_bs: 1100 },
      { fecha: "2026-09-14", evento: "Protocolo Stroke Unit y Trombólisis", costo_bs: 22900 }
    ]
  },
  {
    paciente_id: "P-09",
    nombre: "Santiago Ribera Hurtado",
    edad: 4,
    sexo: "M",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Centro / Casco Viejo",
    clinica: "Clínica Foianini",
    fecha: "2026-01-24",
    especialidad: "Pediatría",
    diagnostico: "Dengue serotipo 2 con signos de alarma y plaquetopenia",
    comorbilidad: "Sin antecedentes patológicos relevantes",
    punto_inflexion: "Pico estacional lluvioso en Santa Cruz con hospitalización",
    dias_internacion: 4,
    costo: 7800,
    riesgo: "Medio",
    estado_animacion: "walk_normal",
    color_incidencia: "#34C759",
    historial_eventos: [
      { fecha: "2026-01-20", evento: "Evaluación por Síndrome Febril", costo_bs: 280 },
      { fecha: "2026-01-22", evento: "Serología NS1 y Hemograma Seriado", costo_bs: 520 },
      { fecha: "2026-01-24", evento: "Hidratación Parenteral y Monitoreo", costo_bs: 7000 }
    ]
  },
  {
    paciente_id: "P-10",
    nombre: "Elena Paz Soldán",
    edad: 51,
    sexo: "F",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Sur / Av. Santos Dumont",
    clinica: "Clínica Las Américas",
    fecha: "2026-10-03",
    especialidad: "Oncología",
    diagnostico: "Carcinoma de mama receptor-positivo e inmunoterapia",
    comorbilidad: "Hipotiroidismo autoinmune compensado",
    punto_inflexion: "Inicio de ciclo biológico de alto impacto financiero",
    dias_internacion: 3,
    costo: 36500,
    riesgo: "Crítico",
    estado_animacion: "idle_severe",
    color_incidencia: "#AF52DE",
    historial_eventos: [
      { fecha: "2026-07-15", evento: "Panel Genético Molecular Oncotype", costo_bs: 4500 },
      { fecha: "2026-08-28", evento: "Estudio PET-CT Oncológico Completo", costo_bs: 6000 },
      { fecha: "2026-10-03", evento: "Infusión de Terapia Biológica Dirigida", costo_bs: 26000 }
    ]
  },
  {
    paciente_id: "P-11",
    nombre: "Mauricio Céspedes Roca",
    edad: 41,
    sexo: "M",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Norte / Av. Banzer",
    clinica: "Clínica Buena Salud",
    fecha: "2026-05-28",
    especialidad: "Traumatología",
    diagnostico: "Hernia discal lumbar L4-L5 extruida con radiculopatía",
    comorbilidad: "Lumbalgia crónica del conductor",
    punto_inflexion: "Pérdida de fuerza en extremidad que obligó a microdiscectomía",
    dias_internacion: 3,
    costo: 17200,
    riesgo: "Alto",
    estado_animacion: "walk_limp",
    color_incidencia: "#FF9500",
    historial_eventos: [
      { fecha: "2026-02-14", evento: "Bloqueo Radicular Guiado por Imagen", costo_bs: 1800 },
      { fecha: "2026-04-10", evento: "Resonancia Magnética Lumbo-sacra", costo_bs: 1900 },
      { fecha: "2026-05-28", evento: "Microdiscectomía Quirúrgica", costo_bs: 13500 }
    ]
  },
  {
    paciente_id: "P-12",
    nombre: "Gabriela Morales Pinto",
    edad: 9,
    sexo: "F",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Centro / Casco Viejo",
    clinica: "Clínica Foianini",
    fecha: "2026-08-19",
    especialidad: "Pediatría",
    diagnostico: "Apendicitis aguda fase III con plastrón apendicular",
    comorbilidad: "Sin antecedentes patológicos",
    punto_inflexion: "Ingreso por abdomen agudo con cirugía laparoscópica",
    dias_internacion: 2,
    costo: 9500,
    riesgo: "Medio",
    estado_animacion: "walk_normal",
    color_incidencia: "#34C759",
    historial_eventos: [
      { fecha: "2026-08-18", evento: "Urgencia Pediátrica y Ecografía Abdominal", costo_bs: 950 },
      { fecha: "2026-08-19", evento: "Apendicectomía Laparoscópica", costo_bs: 8200 },
      { fecha: "2026-08-29", evento: "Control Postquirúrgico y Curación", costo_bs: 350 }
    ]
  },
  {
    paciente_id: "P-13",
    nombre: "Héctor Banzer Aguilera",
    edad: 71,
    sexo: "M",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Equipetrol Norte",
    clinica: "Clínica Incor",
    fecha: "2026-09-25",
    especialidad: "Cardiología",
    diagnostico: "Bloqueo auriculoventricular completo e implante de marcapasos",
    comorbilidad: "Cardiopatía isquémica senil y Diabetes Tipo 2",
    punto_inflexion: "Episodio de síncope con traumatismo craneoencefálico leve",
    dias_internacion: 4,
    costo: 34900,
    riesgo: "Crítico",
    estado_animacion: "walk_limp",
    color_incidencia: "#FF3B30",
    historial_eventos: [
      { fecha: "2026-07-02", evento: "Electrocardiograma y Evaluación Cardiológica", costo_bs: 450 },
      { fecha: "2026-09-20", evento: "Atención de Emergencia por Síncope", costo_bs: 1450 },
      { fecha: "2026-09-25", evento: "Cirugía de Implante de Marcapasos Bicameral", costo_bs: 33000 }
    ]
  },
  {
    paciente_id: "P-14",
    nombre: "Claudia Zenteno Dalence",
    edad: 44,
    sexo: "F",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Norte / Av. Banzer",
    clinica: "Clínica Buena Salud",
    fecha: "2026-03-30",
    especialidad: "Neurología",
    diagnostico: "Neuropatía diabética periférica dolorosa",
    comorbilidad: "Diabetes Mellitus Tipo 2 descompensada",
    punto_inflexion: "Interconsulta multidisciplinaria para ajuste analgésico mayor",
    dias_internacion: 1,
    costo: 4100,
    riesgo: "Bajo",
    estado_animacion: "walk_normal",
    color_incidencia: "#00C7BE",
    historial_eventos: [
      { fecha: "2026-02-05", evento: "Control Ambulatorio de Endocrinología", costo_bs: 300 },
      { fecha: "2026-03-12", evento: "Electromiografía de 4 Extremidades", costo_bs: 1600 },
      { fecha: "2026-03-30", evento: "Internación Abreviada e Infusión Terapéutica", costo_bs: 2200 }
    ]
  },
  {
    paciente_id: "P-15",
    nombre: "Rodrigo Vaca Díez",
    edad: 64,
    sexo: "M",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Sur / Av. Santos Dumont",
    clinica: "Clínica Las Américas",
    fecha: "2026-06-08",
    especialidad: "Oncología",
    diagnostico: "Adenocarcinoma de próstata estadio III con prostatectomía",
    comorbilidad: "Hipertensión arterial tratada",
    punto_inflexion: "Disparo del marcador PSA y biopsia con Gleason 8",
    dias_internacion: 7,
    costo: 38800,
    riesgo: "Crítico",
    estado_animacion: "idle_severe",
    color_incidencia: "#AF52DE",
    historial_eventos: [
      { fecha: "2026-04-02", evento: "Dosaje de PSA Total y Libre + Ecografía", costo_bs: 750 },
      { fecha: "2026-05-09", evento: "Resonancia Magnética Prostática Multiparamétrica", costo_bs: 2950 },
      { fecha: "2026-06-08", evento: "Prostatectomía Radical Abdominal y UCI", costo_bs: 35100 }
    ]
  },
  {
    paciente_id: "P-16",
    nombre: "Daniela Cronenbold",
    edad: 11,
    sexo: "F",
    ciudad: "Santa Cruz",
    zona_geografica: "Zona Centro / Casco Viejo",
    clinica: "Clínica Foianini",
    fecha: "2026-04-04",
    especialidad: "Pediatría",
    diagnostico: "Gastroenteritis bacteriana aguda con deshidratación grado II",
    comorbilidad: "Intolerancia a la lactosa",
    punto_inflexion: "Alerta de reingreso en 72h detectada por el módulo auditor",
    dias_internacion: 2,
    costo: 4600,
    riesgo: "Bajo",
    estado_animacion: "walk_normal",
    color_incidencia: "#34C759",
    historial_eventos: [
      { fecha: "2026-04-01", evento: "Atención Inicial de Guardia Pediátrica", costo_bs: 300 },
      { fecha: "2026-04-02", evento: "Coprocultivo y Panel Viral Gastrointestinal", costo_bs: 700 },
      { fecha: "2026-04-04", evento: "Reingreso por Deshidratación e Hidratación IV", costo_bs: 3600 }
    ]
  }
];
