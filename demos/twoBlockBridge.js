// Two Block Bridge Demo
// Shows two blocks connected to form a bridge-like structure

import { SawhorseBlock } from '../SawhorseBlock.js';
import { createBridge } from '../createBridge.js';

export class TwoBlockBridgeDemo {
    constructor(scene) {
        this.scene = scene;
        this.blocks = [];
        this.bridge = null;
        this.setup();
    }

    setup() {
        // Create two blocks positioned to form a bridge
        const block1 = new SawhorseBlock({ 
            h1: 0.4, 
            h2: 0.4, 
            h3: 0.7,
            h4: 0.7,
            color: 0xff6600, 
            position: [0, 0, 1],
            anchored: true
        });
        
        const block2 = new SawhorseBlock({ 
            h1: 0.7,
            h2: 0.7,
            h3: 0.4,
            h4: 0.4,
            color: 0x0066ff, 
            position: [0, 0, -1],
            anchored: true
        });

        // Connect the blocks
        block1.addToScene(this.scene);
        block2.addToScene(this.scene);

        this.blocks = [block1, block2];

        // Create a bridge between the top-face edges that face each other
        // Top face vertex indices are [0,1,2,3]; choose the edge along y=+1 → [0,1] on both blocks
        const frontEdge = [0, 1];
        const backEdge = [2, 3];
        this.bridge = createBridge(block1, frontEdge, block2, backEdge, {
            color: 0x22aa88,
            opacity: 0.6,
            tol: 1e-4,
            allowCoincidence: true,
            samples: 31
        });
        this.scene.add(this.bridge.mesh);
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

        if (this.bridge) this.bridge.update();
    }

    cleanup() {
        this.blocks.forEach(block => {
            if (block.mesh) {
                this.scene.remove(block.mesh);
            }
        });
        this.blocks = [];
        if (this.bridge) {
            this.scene.remove(this.bridge.mesh);
            this.bridge.dispose();
            this.bridge = null;
        }
    }
} 