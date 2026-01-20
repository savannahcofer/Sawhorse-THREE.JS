// Mirror Demo
// Shows a single InverseSawhorse block with continuous folding animation

import { InverseSawhorse } from '../InverseSawhorse.js';

export class MirrorDemo {
    constructor(scene) {
        this.scene = scene;
        this.block = null;
        this.setup();
    }

    setup() {
        // Create a single InverseSawhorse block with example min/max Z values
        this.block = new InverseSawhorse({ 
            minZ1: 0.4, maxZ1: 1.2,
            minZ2: 0.4, maxZ2: 1.2,
            minZ3: 0.6, maxZ3: 1.0,
            minZ4: 0.6, maxZ4: 1.0,
            color: 0xff6633, 
            position: [0, 0, 0],
            anchored: true,
            showArrows: true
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

