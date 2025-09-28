// Single Block Demo
// Shows a single sawhorse block with continuous folding animation

import { SawhorseBlock } from '../SawhorseBlock.js';

export class SingleBlockDemo {
    constructor(scene) {
        this.scene = scene;
        this.block = null;
        this.setup();
    }

    setup() {
        // Create a single block with interesting dimensions
        this.block = new SawhorseBlock({ 
            h1: 0.3, 
            h2: 0.3, 
            h3: 0.8, 
            h4: 0.8, 
            color: 0x9933ff, 
            position: [0, 0, 1.5],
            anchored: true
        });
        
        this.block.addToScene(this.scene);
    }

    animate(t, animPhase) {
        // Two-phase animation: phase 0 (0→1), phase 1 (1→0)
        if (animPhase === 0) {
            // Phase 0: animate from 0 to 1
            this.block.setT(t);
        } else {
            // Phase 1: animate from 1 to 0 (reverse)
            this.block.setT(1 - t);
        }
    }

    cleanup() {
        if (this.block && this.block.mesh) {
            this.scene.remove(this.block.mesh);
        }
        this.block = null;
    }
} 