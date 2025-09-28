// Three Block Chain Demo
// Shows three connected blocks in a chain with sequential animation

import { SawhorseBlock } from '../SawhorseBlock.js';

export class ThreeBlockChainDemo {
    constructor(scene) {
        this.scene = scene;
        this.blocks = [];
        this.setup();
    }

    setup() {
        // Create three connected blocks in a chain
        // Create three connected blocks in a chain
        const block1 = new SawhorseBlock({
            h1:0.2, h2:0.2, h3:0.7, h4:0.7,
            color:0x3366ff,
            position:[0,0,1],
            anchored: true  // the first (blue) block gets anchored to the ground plane
        });
        const block2 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.7, h4:0.7, color:0xff3333, position:[0,0,4] });
        const block3 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.7, h4:0.7, color:0x33cc33, position:[0,0,6] });

        block1.addChild(block2);
        block2.addChild(block3);
        block1.addToScene(this.scene);

        this.blocks = [block1, block2, block3];
    }

    animate(t, animPhase) {
        // Two-phase animation: phase 0 (0→1), phase 1 (1→0)
        if (animPhase === 0) {
            // Phase 0: animate from 0 to 1
            this.blocks[0].setT(t);
            this.blocks[1].setT(t);
            this.blocks[2].setT(t);
        } else {
            // Phase 1: animate from 1 to 0 (reverse)
            this.blocks[0].setT(1 - t);
            this.blocks[1].setT(1 - t);
            this.blocks[2].setT(1 - t);
        }
    }

    cleanup() {
        // Remove blocks from scene
        this.blocks.forEach(block => {
            if (block.mesh) {
                this.scene.remove(block.mesh);
            }
        });
        this.blocks = [];
    }
} 