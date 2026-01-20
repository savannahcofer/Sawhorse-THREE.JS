// index.js - Main entry point for Sawhorse Simulation with multiple demos
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SingleBlockDemo } from './demos/singleBlock.js';
import { TwoBlockBridgeDemo } from './demos/twoBlockBridge.js';
import { ThreeBlockChainDemo } from './demos/threeBlockChain.js';
import { LoungeChairDemo } from './demos/loungeChair.js';
import { SingleBlockDemo as SingleCuboidDemo } from './demos/singleCuboid.js';
import { MirrorDemo } from './demos/mirrorDemo.js';
import { getWorldVertex } from './bridgeUtils.js';

// Demo manager class
class DemoManager {
    constructor(scene) {
        this.scene = scene;
        this.currentDemo = null;
        this.demos = {
            'single': SingleBlockDemo,
            'two-bridge': TwoBlockBridgeDemo,
            'three-chain': ThreeBlockChainDemo,
            'lounge-chair': LoungeChairDemo,
            'single-cuboid': SingleCuboidDemo,
            'mirror': MirrorDemo
        };
    }

    loadDemo(demoName) {
        // Clean up current demo
        if (this.currentDemo) {
            this.currentDemo.cleanup();
        }

        // Load new demo
        if (this.demos[demoName]) {
            this.currentDemo = new this.demos[demoName](this.scene);
        }
    }

    animate(t, animPhase) {
        if (this.currentDemo) {
            this.currentDemo.animate(t, animPhase);
        }
    }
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

// Add OrbitControls setup here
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

// Global ground plane reference and state
let groundPlane = ground;
let groundPlaneVisible = true;

// Initialize demo manager
const demoManager = new DemoManager(scene);

// Load initial demo
demoManager.loadDemo('single-cuboid');

// Ensure cuboid sliders are visible on initial load if single-cuboid is active
const initCuboidControls = document.getElementById('cuboid-controls');
if (initCuboidControls) {
    const selEl = document.getElementById('demo-selector');
    const selected = selEl ? selEl.value : 'single-cuboid';
    if (selected === 'single-cuboid') {
        initCuboidControls.style.display = 'block';
        const sAll = document.getElementById('cuboid-t-all-slider');
        const sTx = document.getElementById('cuboid-tx-slider');
        const sTy = document.getElementById('cuboid-ty-slider');
        const sTz = document.getElementById('cuboid-tz-slider');
        if (sAll && sTx && sTy && sTz) {
            sAll.value = '0';
            sTx.value = '0';
            sTy.value = '0';
            sTz.value = '0';
        }
    } else {
        initCuboidControls.style.display = 'none';
    }
}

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
            // Hold at current boundary value until pause ends
            if (currentTime >= pauseUntil) {
                // End of pause
                if (pauseMode === 'wrapAfterHoldAt1') {
                    // After holding at t=1, wrap to next phase and start at t=0
                    t = 0;
                    animPhase = (animPhase + 1) % 2;
                } else if (pauseMode === 'holdAt0Start') {
                    // After holding at t=0, continue running from t=0 in the same phase (already set)
                    // No state change needed
                }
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
        const sliderValue = Math.round((animPhase * 100 + t * 100) / 2); // Changed from 3 to 2
        document.getElementById('animation-slider').value = sliderValue;
    }
    
    // Update info display
    document.getElementById('phase-info').textContent = `Phase: ${animPhase}`;
    document.getElementById('time-info').textContent = `Time: ${t.toFixed(2)}`;
    // Update b3y–c3x distance and custom display value (only meaningful for Single Cuboid demo)
    const distEl = document.getElementById('b3y-c3x-info');
    const displayEl = document.getElementById('display-this');
    if (distEl || displayEl) {
        const demo = demoManager.currentDemo;
        const block = demo && demo.block;
        if (block && Array.isArray(block.vertices) && block.vertices.length >= 23) {
            // 14 = b3y, 22 = c3x in cuboidUtils indexing
            const p = getWorldVertex(block, 14);
            const q = getWorldVertex(block, 22);
            const d = p.distanceTo(q);
            if (distEl) distEl.textContent = `|b3y–c3x|: ${d.toFixed(3)}`;
            if (displayEl) {
                const val = block.vertices && block.vertices.display_this;
                displayEl.textContent = (typeof val === 'number' && Number.isFinite(val)) ? `display_this: ${val.toFixed(3)}` : 'display_this: —';
            }
        } else {
            if (distEl) distEl.textContent = `|b3y–c3x|: —`;
            if (displayEl) displayEl.textContent = 'display_this: —';
        }
    }
    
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
    const selected = event.target.value;
    demoManager.loadDemo(selected);
    // Show cuboid-specific controls only for single-cuboid demo
    const cuboidControls = document.getElementById('cuboid-controls');
    if (cuboidControls) {
        if (selected === 'single-cuboid') {
            cuboidControls.style.display = 'block';
            // reset cuboid sliders to 0 on load
            const sAll = document.getElementById('cuboid-t-all-slider');
            const sTx = document.getElementById('cuboid-tx-slider');
            const sTy = document.getElementById('cuboid-ty-slider');
            const sTz = document.getElementById('cuboid-tz-slider');
            if (sAll && sTx && sTy && sTz) {
                sAll.value = '0';
                sTx.value = '0';
                sTy.value = '0';
                sTz.value = '0';
            }
        } else {
            cuboidControls.style.display = 'none';
        }
    }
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

// --- Cuboid-specific slider handlers (only take effect for single-cuboid demo) ---
const cuboidAll = document.getElementById('cuboid-t-all-slider');
const cuboidTx = document.getElementById('cuboid-tx-slider');
const cuboidTy = document.getElementById('cuboid-ty-slider');
const cuboidTz = document.getElementById('cuboid-tz-slider');

function isSingleCuboidActive() {
    const sel = document.getElementById('demo-selector');
    return sel && sel.value === 'single-cuboid' && demoManager.currentDemo;
}

function toUnit(valueStr) {
    const v = parseInt(valueStr, 10);
    if (Number.isNaN(v)) return 0;
    return Math.min(1, Math.max(0, v / 100));
}

if (cuboidAll) {
    cuboidAll.addEventListener('input', (event) => {
        if (!isSingleCuboidActive()) return;
        const u = toUnit(event.target.value);
        // Keep individual sliders in sync
        if (cuboidTx) cuboidTx.value = String(Math.round(u * 100));
        if (cuboidTy) cuboidTy.value = String(Math.round(u * 100));
        if (cuboidTz) cuboidTz.value = String(Math.round(u * 100));
        // Inform demo
        if (typeof demoManager.currentDemo.setAllT === 'function') {
            demoManager.currentDemo.setAllT(u);
        }
    });
}

if (cuboidTx) {
    cuboidTx.addEventListener('input', (event) => {
        if (!isSingleCuboidActive()) return;
        const u = toUnit(event.target.value);
        if (typeof demoManager.currentDemo.setTx === 'function') {
            demoManager.currentDemo.setTx(u);
        }
    });
}

if (cuboidTy) {
    cuboidTy.addEventListener('input', (event) => {
        if (!isSingleCuboidActive()) return;
        const u = toUnit(event.target.value);
        if (typeof demoManager.currentDemo.setTy === 'function') {
            demoManager.currentDemo.setTy(u);
        }
    });
}

if (cuboidTz) {
    cuboidTz.addEventListener('input', (event) => {
        if (!isSingleCuboidActive()) return;
        const u = toUnit(event.target.value);
        if (typeof demoManager.currentDemo.setTz === 'function') {
            demoManager.currentDemo.setTz(u);
        }
    });
}
