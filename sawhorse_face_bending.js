// sawhorse_face_bending.js - Three face-bending demos for a single sawhorse block
// Each demo shows one block whose top face bends according to its four corner
// heights (h1..h4) as the fold parameter t sweeps 0 -> 1 -> 0.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SawhorseBlock } from './SawhorseBlock.js';

// A single-block demo parameterized by the four top-face corner heights.
class FaceBendingDemo {
    constructor(scene, { h1, h2, h3, h4, color }) {
        this.scene = scene;
        this.heights = { h1, h2, h3, h4 };
        this.color = color;
        this.block = null;
        this.setup();
    }

    setup() {
        this.block = new SawhorseBlock({
            h1: this.heights.h1,
            h2: this.heights.h2,
            h3: this.heights.h3,
            h4: this.heights.h4,
            color: this.color,
            opacity: 0.3,
            position: [0, 0, 0],
            anchored: true
        });
        this.block.addToScene(this.scene);
    }

    animate(t, animPhase) {
        // Two-phase fold: phase 0 (0->1), phase 1 (1->0)
        const value = animPhase === 0 ? t : 1 - t;
        this.block.setT(value);
    }

    cleanup() {
        if (this.block && this.block.mesh) {
            this.scene.remove(this.block.mesh);
        }
        this.block = null;
    }
}

// Demo definitions keyed by selector value.
const DEMO_CONFIGS = {
    'roll': {
        label: 'Roll (R)',
        color: 0x9933ff,
        heights: { h1: 0.2, h2: 0.2, h3: 0.7, h4: 0.7 }
    },
    'pitch': {
        label: 'Pitch (P)',
        color: 0xff6600,
        heights: { h1: 0.7, h2: 0.2, h3: 0.7, h4: 0.2 }
    },
    'roll-pitch': {
        label: 'Roll/Pitch (RP)',
        color: 0x22aa88,
        heights: { h1: 0.2, h2: 0.5, h3: 0.5, h4: 0.7 }
    }
};

// Demo manager class
class DemoManager {
    constructor(scene) {
        this.scene = scene;
        this.currentDemo = null;
        this.currentKey = null;
    }

    loadDemo(demoName) {
        const config = DEMO_CONFIGS[demoName];
        if (!config) return;

        // Clean up current demo
        if (this.currentDemo) {
            this.currentDemo.cleanup();
        }

        this.currentDemo = new FaceBendingDemo(this.scene, {
            ...config.heights,
            color: config.color
        });
        this.currentKey = demoName;
        updateHeightsInfo(config);
    }

    animate(t, animPhase) {
        if (this.currentDemo) {
            this.currentDemo.animate(t, animPhase);
        }
    }
}

// Update the heights readout in the UI for the active demo.
function updateHeightsInfo(config) {
    const el = document.getElementById('heights-info');
    if (!el) return;
    const { h1, h2, h3, h4 } = config.heights;
    el.innerHTML = `<strong>${config.label}</strong><br>` +
        `<code>h1 = ${h1}</code> &nbsp; <code>h2 = ${h2}</code><br>` +
        `<code>h3 = ${h3}</code> &nbsp; <code>h4 = ${h4}</code>`;
}

// --- Three.js scene setup ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0f0f0);

// Use Z-up globally
THREE.Object3D.DEFAULT_UP.set(0, 0, 1);

const perspectiveCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
perspectiveCamera.up.set(0, 0, 1);
perspectiveCamera.position.set(8, 8, 10);
perspectiveCamera.lookAt(0, 0, 0);

// Camera switching state
let activeCamera = perspectiveCamera;
let orthoCamera = null;
let isOrthoMode = false;
let orthoFrustumHeight = 0; // world-units height of the ortho frustum

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// OrbitControls
const controls = new OrbitControls(perspectiveCamera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.screenSpacePanning = false;
controls.minDistance = 1;
controls.maxDistance = 50;
controls.maxPolarAngle = Math.PI;

const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.7);
dirLight.position.set(10, 10, 10);
scene.add(dirLight);

// Ground plane (XY plane at z=0)
const groundGeo = new THREE.PlaneGeometry(8, 8);
const groundMat = new THREE.MeshPhongMaterial({ color: 0xb0b0b0, side: THREE.DoubleSide });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.set(0, 0, 0);
ground.position.set(0, 0, 0);
scene.add(ground);

let groundPlane = ground;
let groundPlaneVisible = true;

// Initialize demo manager and load the initial (Roll) demo
const demoManager = new DemoManager(scene);
demoManager.loadDemo('roll');

// --- Animation control variables ---
let t = 0;
let animPhase = 0;
let isPlaying = false; // Start with animation not playing
let isDraggingSlider = false;
let lastTime = 0;
const PAUSE_MS = 500; // 0.5s pauses at boundaries
let isInPause = false;
let pauseUntil = 0;
// pauseMode: 'wrapAfterHoldAt1' (pause at t=1 then wrap) or 'holdAt0Start' (wrap then pause at t=0)
let pauseMode = null;

// --- Animation loop ---
function animate(currentTime) {
    requestAnimationFrame(animate);

    controls.update();

    // Update animation only if playing and not dragging slider
    if (isPlaying && !isDraggingSlider) {
        if (isInPause) {
            if (currentTime >= pauseUntil) {
                if (pauseMode === 'wrapAfterHoldAt1') {
                    // After holding at t=1, wrap to next phase and start at t=0
                    t = 0;
                    animPhase = (animPhase + 1) % 2;
                }
                // 'holdAt0Start': continue running from t=0 in the same phase
                isInPause = false;
                pauseMode = null;
                lastTime = currentTime;
            } else {
                // Still paused; keep timeline frozen and keep timebase fresh
                lastTime = currentTime;
            }
        } else {
            const deltaTime = currentTime - lastTime;
            t += deltaTime * 0.001; // Convert to seconds and scale

            if (t >= 1) {
                const nextPhase = (animPhase + 1) % 2;
                if (nextPhase === 1) {
                    // Mid-cycle: finish phase 0, pause at t=1 then wrap
                    t = 1;
                    isInPause = true;
                    pauseMode = 'wrapAfterHoldAt1';
                    pauseUntil = currentTime + PAUSE_MS;
                } else {
                    // End of cycle: finish phase 1, wrap immediately and pause at t=0
                    t = 0;
                    animPhase = nextPhase; // 0
                    isInPause = true;
                    pauseMode = 'holdAt0Start';
                    pauseUntil = currentTime + PAUSE_MS;
                }
            }

            lastTime = currentTime;
        }
    }

    // Update slider position (only if not being dragged)
    if (!isDraggingSlider) {
        const sliderValue = Math.round((animPhase * 100 + t * 100) / 2);
        document.getElementById('animation-slider').value = sliderValue;
    }

    // Update info display
    document.getElementById('phase-info').textContent = `Phase: ${animPhase}`;
    document.getElementById('time-info').textContent = `Time: ${t.toFixed(2)}`;

    demoManager.animate(t, animPhase);
    renderer.render(scene, activeCamera);
}

// Start animation loop
animate(0);

// --- Event listeners ---
window.addEventListener('resize', () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / height;

    if (isOrthoMode && orthoCamera) {
        const halfH = orthoFrustumHeight * 0.5;
        const halfW = halfH * aspect;
        orthoCamera.left = -halfW;
        orthoCamera.right = halfW;
        orthoCamera.top = halfH;
        orthoCamera.bottom = -halfH;
        orthoCamera.updateProjectionMatrix();
    } else {
        perspectiveCamera.aspect = aspect;
        perspectiveCamera.updateProjectionMatrix();
    }

    renderer.setSize(width, height);
    controls.update();
});

// View mode toggle (Perspective <-> Orthographic)
const viewToggleBtn = document.getElementById('view-toggle');
if (viewToggleBtn) {
    viewToggleBtn.addEventListener('click', () => {
        const target = controls.target.clone();

        if (!isOrthoMode) {
            // Switching to Orthographic: match current perspective framing
            const camPos = perspectiveCamera.position.clone();
            const distance = camPos.clone().sub(target).length();
            const fovRad = THREE.MathUtils.degToRad(perspectiveCamera.fov);
            orthoFrustumHeight = 2 * Math.tan(fovRad * 0.5) * distance;

            const aspect = window.innerWidth / window.innerHeight;
            const halfH = orthoFrustumHeight * 0.5;
            const halfW = halfH * aspect;

            if (!orthoCamera) {
                orthoCamera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 2000);
            } else {
                orthoCamera.left = -halfW;
                orthoCamera.right = halfW;
                orthoCamera.top = halfH;
                orthoCamera.bottom = -halfH;
                orthoCamera.near = 0.1;
                orthoCamera.far = 2000;
            }
            orthoCamera.up.set(0, 0, 1);
            orthoCamera.position.copy(camPos);
            orthoCamera.quaternion.copy(perspectiveCamera.quaternion);
            orthoCamera.updateProjectionMatrix();
            orthoCamera.lookAt(target);

            activeCamera = orthoCamera;
            controls.object = activeCamera;
            controls.update();
            isOrthoMode = true;
            viewToggleBtn.textContent = 'View: Orthographic';
        } else {
            // Switching to Perspective: try to preserve framing
            const camPos = activeCamera.position.clone();
            const distance = camPos.clone().sub(target).length();
            if (distance > 0.0001 && orthoFrustumHeight > 0) {
                const fovRad = 2 * Math.atan((orthoFrustumHeight * 0.5) / distance);
                perspectiveCamera.fov = THREE.MathUtils.radToDeg(fovRad);
            }
            perspectiveCamera.aspect = window.innerWidth / window.innerHeight;
            perspectiveCamera.up.set(0, 0, 1);
            perspectiveCamera.position.copy(camPos);
            perspectiveCamera.quaternion.copy(activeCamera.quaternion);
            perspectiveCamera.updateProjectionMatrix();
            perspectiveCamera.lookAt(target);

            activeCamera = perspectiveCamera;
            controls.object = activeCamera;
            controls.update();
            isOrthoMode = false;
            viewToggleBtn.textContent = 'View: Perspective';
        }
    });
}

// Demo selector event listener
document.getElementById('demo-selector').addEventListener('change', (event) => {
    demoManager.loadDemo(event.target.value);
});

// Ground plane toggle event listener
document.getElementById('ground-toggle').addEventListener('click', () => {
    groundPlaneVisible = !groundPlaneVisible;
    groundPlane.visible = groundPlaneVisible;

    const button = document.getElementById('ground-toggle');
    if (groundPlaneVisible) {
        button.textContent = 'Ground Plane: ON';
        button.classList.add('active');
    } else {
        button.textContent = 'Ground Plane: OFF';
        button.classList.remove('active');
    }
});

// Play/Pause button event listener
document.getElementById('play-pause').addEventListener('click', () => {
    isPlaying = !isPlaying;
    const button = document.getElementById('play-pause');

    if (isPlaying) {
        button.textContent = '⏸ Pause';
        button.classList.add('active');
        lastTime = performance.now();
    } else {
        button.textContent = '▶ Play';
        button.classList.remove('active');
    }
});

// Animation slider event listeners
const slider = document.getElementById('animation-slider');

slider.addEventListener('mousedown', () => {
    isDraggingSlider = true;
});

slider.addEventListener('mouseup', () => {
    isDraggingSlider = false;
});

slider.addEventListener('input', (event) => {
    const value = parseInt(event.target.value);
    const totalProgress = value / 100;

    // Calculate phase and time from total progress (2 phases)
    const scaled = totalProgress * 2;
    animPhase = Math.floor(scaled);
    t = scaled - animPhase;

    // Clamp slider max (value 100) to (phase=1, t=1)
    if (animPhase >= 2) {
        animPhase = 1;
        t = 1;
    }

    // Snap near end-of-phase (t -> 1) while dragging
    const SNAP_EPS = 0.04; // 4% of phase
    if (t > 1 - SNAP_EPS) {
        t = 1;
        const snappedTotal = (animPhase + t) / 2;
        event.target.value = String(Math.round(snappedTotal * 100));
    }

    // If user scrubs during a scheduled pause, cancel it; new input defines state
    isInPause = false;
    pauseMode = null;

    // Update info display
    document.getElementById('phase-info').textContent = `Phase: ${animPhase}`;
    document.getElementById('time-info').textContent = `Time: ${t.toFixed(2)}`;
});
