// Single Block Demo
// Shows a single sawhorse block with continuous folding animation

import { CuboidBlock } from '../CuboidBlock.js';

export class SingleBlockDemo {
    constructor(scene) {
        this.scene = scene;
        this.block = null;
        this.useManual = false;
        this.manualTx = 0;
        this.manualTy = 0;
        this.manualTz = 0;
        this.setup();
    }

    setup() {
        // Create a single block with interesting dimensions
        this.block = new CuboidBlock({
            h1x: 0.3, 
            h2x: 0.3, 
            h3x: 0.8, 
            h4x: 0.8, 
            color: 0x9933ff, 
            position: [0, 0, 0],
            anchored: false
        });
        
        this.block.addToScene(this.scene);
    }

    animate(t, animPhase) {
        // If user is adjusting sliders, honor manual t_x and ignore global animation
        if (this.useManual) {
            this.block.setT(this.manualTx);
            return;
        }

        // Two-phase animation: phase 0 (0→1), phase 1 (1→0)
        const value = animPhase === 0 ? t : 1 - t;
        this.block.setT(value);
    }

    cleanup() {
        if (this.block && this.block.mesh) {
            this.scene.remove(this.block.mesh);
        }
        this.block = null;
    }

    // --- Slider-driven controls ---
    setAllT(u) {
        this.useManual = true;
        this.manualTx = u;
        this.manualTy = u;
        this.manualTz = u;
        this.block.setT(u);
    }

    setTx(u) {
        this.useManual = true;
        this.manualTx = u;
        this.block.setT(u);
    }

    setTy(u) {
        this.useManual = true;
        this.manualTy = u;
        // no-op for geometry currently
    }

    setTz(u) {
        this.useManual = true;
        this.manualTz = u;
        // no-op for geometry currently
    }

    clearManualT() {
        this.useManual = false;
    }
} 