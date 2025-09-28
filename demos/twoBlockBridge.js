// Two Block Bridge Demo
// Shows two blocks connected to form a bridge-like structure

import { SawhorseBlock } from '../SawhorseBlock.js';

export class TwoBlockBridgeDemo {
    constructor(scene) {
        this.scene = scene;
        this.blocks = [];
        this.setup();
    }

    setup() {
        // Create two blocks positioned to form a bridge
        const block1 = new SawhorseBlock({ 
            h1: 0.4, 
            h2: 0.4, 
            h3: 0.6, 
            h4: 0.6, 
            color: 0xff6600, 
            position: [-1.5, 0, 1],
            anchored: true
        });
        
        const block2 = new SawhorseBlock({ 
            h1: 0.4, 
            h2: 0.4, 
            h3: 0.6, 
            h4: 0.6, 
            color: 0x0066ff, 
            position: [1.5, 0, 1],
            anchored: true
        });

        // Connect the blocks
        block1.addChild(block2);
        block1.addToScene(this.scene);

        this.blocks = [block1, block2];
    }

    animate(t, animPhase) {
        // Two-phase animation: phase 0 (0→1), phase 1 (1→0)
        if (animPhase === 0) {
            // Phase 0: animate from 0 to 1
            this.blocks[0].setT(t);
            this.blocks[1].setT(t);
        } else {
            // Phase 1: animate from 1 to 0 (reverse)
            this.blocks[0].setT(1 - t);
            this.blocks[1].setT(1 - t);
        }
    }

    cleanup() {
        this.blocks.forEach(block => {
            if (block.mesh) {
                this.scene.remove(block.mesh);
            }
        });
        this.blocks = [];
    }
} 