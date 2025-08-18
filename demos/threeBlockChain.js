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
        const block1 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.7, h4:0.7, color:0x3366ff, position:[0,0,1] });
        const block2 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.7, h4:0.7, color:0xff3333, position:[0,0,2] });
        const block3 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.7, h4:0.7, color:0x33cc33, position:[0,0,2] });

        block1.addChild(block2);
        block2.addChild(block3);
        block1.addToScene(this.scene);

        this.blocks = [block1, block2, block3];
    }

    animate(t, animPhase) {
        // Animation logic: cycle through three phases
        let t1 = 0, t2 = 0, t3 = 0;
        if (animPhase === 0) {
            t1 = t;
        } else if (animPhase === 1) {
            t1 = 1; t2 = t;
        } else {
            t1 = 1; t2 = 1; t3 = t;
        }
        
        this.blocks[0].setT(t1);
        this.blocks[1].setT(t2);
        this.blocks[2].setT(t3);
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