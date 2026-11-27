# BioGraph 3D Bolivia — Auditoría de Salud y Visualización Científica

> **Computación Gráfica (Fase 3: Visualización Científica y Retroingeniería de Three.js a WebGL)**  
> **Sede de Estudio:** Santa Cruz de la Sierra, Bolivia  
> **Equipo:** David (Geometría y Datos) · Eito (Materiales y Matrices) · Eduardo (GPU, Spector.js y Conclusiones)

---

## 📌 Descripción del Proyecto

**BioGraph 3D Bolivia** es una plataforma interactiva tridimensional diseñada para la consolidación, análisis longitudinal y auditoría actuarial de seguros de salud en Santa Cruz de la Sierra. Integra registros clínicos procedentes de prestadores de alta complejidad (**Clínica Incor**, **Clínica Foianini**, **Clínica Las Américas** y **Clínica Buena Salud**) para modelar el *Patient Journey* de 16 afiliados, detectando patrones epidemiológicos estacionales y analizando desviaciones financieras de siniestralidad (costos en Bolivianos, Bs).

La aplicación combina **Three.js** con técnicas avanzadas de **retroingeniería de bajo nivel hacia WebGL** auditadas mediante **Spector.js**.

---

## 🚀 Características Principales

1. **4 Vistas Tridimensionales Dinámicas:**
   - **📈 Trayectoria:** Eje temporal $X \in [-22, +22]$ con carriles paralelos en $Z$ y trazado de eventos clínicos interconectados.
   - **🧬 Especialidades:** Agrupación espacial (clustering radial) por rama médica (*Cardiología, Traumatología, Oncología, Neurología y Pediatría*).
   - **📍 Clínicas SCZ:** Distribución territorial por prestador de salud y zonas de Santa Cruz (Equipetrol, Casco Viejo, Zona Sur y Zona Norte).
   - **💰 Siniestralidad:** Podio ascendente 3D ordenado por costo acumulado en Bs para aislar casos de alto impacto financiero.

2. **Modelos 3D Animados con Skinning (Mixamo):**
   - 4 archivos binarios glTF/GLB (`hombre1/2.glb`, `mujer1/2.glb`) instanciados eficientemente en VRAM mediante `SkeletonUtils.clone()`.
   - Corrección matemática de *Root Motion* (`makeClipInPlace`) bloqueando ejes $X$ y $Z$ del hueso `Hips`.
   - Modulación de velocidad de marcha (`walk_normal` vs `walk_limp`) y escalado proporcional al gasto médico ($S = 0.95 + 0.48 \cdot c_{\text{norm}}$).

3. **Shaders GLSL Propios y Estados de GPU:**
   - **Auras Holográficas:** Vertex y Fragment Shader GLSL programados a mano con `uniforms` (`uTime`, `uColor`, `uIntensity`) y `varying vUv` evaluando ondas senoidales en hardware.
   - **Prevención de Z-Fighting:** Desplazamiento por hardware mediante `gl.polygonOffset(-1.0, -1.0)`.
   - **Alpha Blending:** Renderizado de transparencias al final del frame con `gl.depthMask(false)` y `gl.blendFunc`.
   - **Shadow Mapping en 2 Pasadas:** Renderizado off-screen hacia un Framebuffer Object (FBO) de $2048 \times 2048$ píxeles con filtrado *PCFSoftShadowMap*.

4. **Interacción y Auditoría en Tiempo Real:**
   - **Raycaster 3D:** Desproyección matricial $(P \cdot V)^{-1}$ con algoritmo de Möller-Trumbore para selección de personajes.
   - **Ficha 2D Proyectada:** Pop-up con coordenadas normalizadas (NDC) y restricción de bordes (*clamping*).
   - **Reproductor Cronológico 2026:** Slider interactivo (días 1 a 365) para visualizar picos estacionales de demanda (Dengue en enero, afecciones respiratorias en junio).
   - **Consola JSON y Exportador CSV:** Inspección, edición en vivo y descarga de reportes actuariales.

---

## 📂 Arquitectura Modular del Código

```text
graifcos/
│
├── index.html                   # HTML semántico y contenedor del canvas WebGL
├── pacientes_bolivia.json       # Dataset estructurado de 16 pacientes
├── hombre1.glb / hombre2.glb   # Modelos Mixamo masculinos (Walk / Idle)
├── mujer1.glb / mujer2.glb     # Modelos Mixamo femeninos (Walk / Idle)
│
├── css/
│   ├── main.css                 # Variables, tema oscuro (#040711) y loader
│   ├── hud.css                  # Barra superior HUD, tarjetas KPI y filtros
│   ├── sidebar.css              # Leyenda clínica, rúbrica CG y consola JSON
│   ├── timeline.css             # Slider temporal 2026 y reproductor
│   └── popup.css                # Ficha médica flotante y badges de auditoría
│
└── js/
    ├── config.js                # Constantes, prestadores SCZ y fallback data
    ├── shaders.js               # Código GLSL nativo de las auras holográficas
    ├── scene.js                 # Three.js Scene, cámaras (Perspectiva e Isométrica) y luces
    ├── badges.js                # Emblemas procedurales 3D sobre la cabeza
    ├── models.js                # GLTFLoader, corrección in-place y SkeletonUtils
    ├── cohort.js                # Transformaciones afines M = T·R·S y 4 vistas
    ├── timeline.js              # Controlador del slider y scrubber temporal
    ├── ui.js                    # Raycaster 3D, proyecciones 2D y exportador CSV
    └── main.js                  # Bootstrap y ciclo de renderizado continuo (60 FPS)
```

---

## 🛠️ Cómo Ejecutar Localmente

Al utilizar módulos ES6 nativos (`type="module"`), debe ejecutarse sobre un servidor local:

1. **Con VS Code:**
   - Instala la extensión **Live Server**.
   - Haz clic derecho en `graifcos/index.html` $\rightarrow$ **"Open with Live Server"**.

2. **Con Node.js / NPM:**
   ```bash
   npx serve .
   ```

3. **Con Python:**
   ```bash
   python -m http.server 8000
   ```

---

## 🩺 Hallazgos Clave de Auditoría en Santa Cruz

- **Siniestralidad Total:** Bs 326,600 (Promedio: Bs 20,413 por paciente).
- **Asimetría del Gasto:** Oncología (Bs 117,300) y Cardiología (Bs 95,800) absorben el **65.2% del presupuesto** en solo 6 casos.
- **Picos Estacionales:** Brote epidémico de Dengue en enero (época de lluvias, paciente P-09 en Clínica Foianini) e infecciones respiratorias invernales en junio (paciente P-04).
- **Auditoría Preventiva:** Detección de casos críticos como P-01 (omisión de 2 controles ambulatorios que escalaron a internación en UCI por Bs 26,950).
