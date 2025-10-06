// index.js - Main entry point for Sawhorse Simulation with multiple demos
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SingleBlockDemo } from './demos/singleBlock.js';
import { TwoBlockBridgeDemo } from './demos/twoBlockBridge.js';
import { ThreeBlockChainDemo } from './demos/threeBlockChain.js';
import { LoungeChairDemo } from './demos/loungeChair.js';
import { SingleBlockDemo as SingleCuboidDemo } from './demos/singleCuboid.js';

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
            'single-cuboid': SingleCuboidDemo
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

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.up.set(0, 0, 1);
camera.position.set(8, 8, 10);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Add OrbitControls setup here
const controls = new OrbitControls(camera, renderer.domElement);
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

// Load initial demo (three-block chain)
demoManager.loadDemo('lounge-chair');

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
    
    demoManager.animate(t, animPhase);
    renderer.render(scene, camera);
}

// Start animation loop
animate(0);

// --- Event listeners ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    controls.update();
});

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
