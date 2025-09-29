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
            position:[0,0,0],
            anchored: true  // the first (blue) block gets anchored to the ground plane
        });
        const block2 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.7, h4:0.7, color:0xff3333, position:[0,0,0] });
        const block3 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.7, h4:0.7, color:0x33cc33, position:[0,0,0] });

        block1.addChild(block2);
        block2.addChild(block3);
        block1.addToScene(this.scene);

        this.blocks = [block1, block2, block3];
    }

    animate(t, animPhase) {
        // Two-phase animation: phase 0 (0→1), phase 1 (1→0)
        const value = animPhase === 0 ? t : 1 - t;
        this.blocks.forEach(block => {
            if (block && typeof block.setT === 'function') {
                block.setT(value);
            }
        });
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