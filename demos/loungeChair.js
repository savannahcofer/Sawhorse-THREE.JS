// Three Block Chain Demo
// Shows three connected blocks in a chain with sequential animation

import { SawhorseBlock } from '../SawhorseBlock.js';

export class LoungeChairDemo {
    constructor(scene) {
        this.scene = scene;
        this.blocks = [];
        this.setup();
    }

    setup() {
        // Create Row 3 (Center, Maximum Displacement)
        const row3block1 = new SawhorseBlock({h1:0.7, h2:0.7, h3:0.7, h4:0.7,  color:0x3366ff, position:[0,0,0],
            anchored: false  // the first (blue) block gets anchored to the ground plane
        });
        const row3block2 = new SawhorseBlock({ h1:0.7, h2:0.7, h3:0.7, h4:0.7, color:0x3366ff, position:[0,0,0] });
        const row3block3 = new SawhorseBlock({ h1:0.7, h2:0.7, h3:0.7, h4:0.7, color:0x3366ff, position:[0,0,0] });
        const row3block4 = new SawhorseBlock({ h1:0.7, h2:0.7, h3:0.7, h4:0.7, color:0x3366ff, position:[0,0,0] });

        const row3block5 = new SawhorseBlock({h1:0.7, h2:0.7, h3:0.7, h4:0.7,  color:0x3366ff, position:[0,0,0],
            anchored: false  // the first (blue) block gets anchored to the ground plane
        });
        const row3block6 = new SawhorseBlock({ h1:0.7, h2:0.7, h3:0.7, h4:0.7, color:0x3366ff, position:[0,0,0] });
        const row3block7 = new SawhorseBlock({ h1:0.7, h2:0.7, h3:0.7, h4:0.7, color:0x3366ff, position:[0,0,0] });
        const row3block8 = new SawhorseBlock({ h1:0.7, h2:0.7, h3:0.7, h4:0.7, color:0x3366ff, position:[0,0,0] });


        row3block1.addChild(row3block2);
        row3block2.addChild(row3block3);
        row3block3.addChild(row3block4);
        row3block1.addToScene(this.scene);

        row3block5.addChild(row3block6);
        row3block6.addChild(row3block7);
        row3block7.addChild(row3block8);
        row3block5.addToScene(this.scene);
        this.blocks = [row3block1, row3block2, row3block3, row3block4,
                       row3block5, row3block6, row3block7, row3block8];
    }

    animate(t, animPhase) {
        // Two-phase animation: phase 0 (0→1), phase 1 (1→0)
        if (animPhase === 0) {
            // Phase 0: animate from 0 to 1
            this.blocks[0].setT(t);
            this.blocks[1].setT(t);
            this.blocks[2].setT(t);
            this.blocks[3].setT(t);
        } else {
            // Phase 1: animate from 1 to 0 (reverse)
            this.blocks[0].setT(1 - t);
            this.blocks[1].setT(1 - t);
            this.blocks[2].setT(1 - t);
            this.blocks[3].setT(1 - t)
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