// index.js - Main entry point for Sawhorse Simulation with multiple demos
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SingleBlockDemo } from './demos/singleBlock.js';
import { TwoBlockBridgeDemo } from './demos/twoBlockBridge.js';
import { ThreeBlockChainDemo } from './demos/threeBlockChain.js';

// Demo manager class
class DemoManager {
    constructor(scene) {
        this.scene = scene;
        this.currentDemo = null;
        this.demos = {
            'single': SingleBlockDemo,
            'two-bridge': TwoBlockBridgeDemo,
            'three-chain': ThreeBlockChainDemo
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

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(8, 8, 10);
camera.lookAt(0, 0, 3);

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

// Ground plane
const groundGeo = new THREE.PlaneGeometry(8, 8);
const groundMat = new THREE.MeshPhongMaterial({ color: 0xb0b0b0, side: THREE.DoubleSide });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
scene.add(ground);

// Initialize demo manager
const demoManager = new DemoManager(scene);

// Load initial demo (three-block chain)
demoManager.loadDemo('three-chain');

// --- Animation loop ---
let t = 0;
let animPhase = 0;

function animate() {
    requestAnimationFrame(animate);
    
    controls.update(); // Add this line
    demoManager.animate(t, animPhase);
    
    t += 0.01;
    if (t > 1) {
        t = 0;
        animPhase = (animPhase + 1) % 3;
    }
    
    renderer.render(scene, camera);
}
animate();

// --- Event listeners ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    controls.update(); // Add this line
});

// Demo selector event listener
document.getElementById('demo-selector').addEventListener('change', (event) => {
    demoManager.loadDemo(event.target.value);
});
