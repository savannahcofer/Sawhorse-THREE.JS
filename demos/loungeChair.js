// Three Block Chain Demo
// Shows three connected blocks in a chain with sequential animation

import { SawhorseBlock } from '../SawhorseBlock.js';
import { createBridge } from '../createBridge.js';

export class LoungeChairDemo {
    constructor(scene) {
        this.scene = scene;
        this.blocks = [];
        this.bridge = null;
        this.setup();
    }

    setup() {
        // Create Row 1 (Center, Maximum Displacement)
        const row1block1 = new SawhorseBlock({h1:0.66, h2:0.66, h3:0.66, h4:0.66,  color:0x3366ff, position:[0,0,0],
            anchored: true});   // the first (blue) block gets anchored to the ground plane
        const row1block2 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.66, h4:0.66, color:0x3366ff, position:[0,0,0] });
        const row1block3 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.66, h4:0.66, color:0x3366ff, position:[0,0,0] });
        const row1block4 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.8, h4:0.8, color:0x3366ff, position:[0,0,0],
            antiblock: true, minZ: 0.5});
        const row1block5 = new SawhorseBlock({h1:0.66, h2:0.66, h3:0.66, h4:0.66,  color:0x3366ff, position:[-2,0,0],
            anchored: true});  // the first (blue) block gets anchored to the ground plane
        const row1block6 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.66, h4:0.66, color:0x3366ff, position:[0,0,0] });
        const row1block7 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.66, h4:0.66, color:0x3366ff, position:[0,0,0] });
        const row1block8 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.8, h4:0.8, color:0x3366ff, position:[0,0,0],
            antiblock: true, minZ: 0.5});
        const row1block9 = new SawhorseBlock({h1:0.66, h2:0.66, h3:0.66, h4:0.66,  color:0x3366ff, position:[2,0,0],
            anchored: true});  // the first (blue) block gets anchored to the ground plane
        const row1block10 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.66, h4:0.66, color:0x3366ff, position:[0,0,0] });
        const row1block11 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.66, h4:0.66, color:0x3366ff, position:[0,0,0] });
        const row1block12 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.8, h4:0.8, color:0x3366ff, position:[0,0,0],
            antiblock: true, minZ: 0.5});

        const row2block1 = new SawhorseBlock({ h1:0.35, h2:0.35, h3:0.66, h4:0.66, color:0x3366ff, position:[0,2,0],
            antiblock: true, minZ: 0.5, anchored: true});
        const row2block2 = new SawhorseBlock({ h1:0.35, h2:0.35, h3:0.66, h4:0.66, color:0x3366ff, position:[0,2,0],
            antiblock: true, minZ: 0.5});
        const row2block3 = new SawhorseBlock({ h1:0.35, h2:0.35, h3:0.66, h4:0.66, color:0x3366ff, position:[0,2,0],
            antiblock: true, minZ: 0.5});
        const row2block4 = new SawhorseBlock({ h1:0.35, h2:0.35, h3:0.66, h4:0.66, color:0x3366ff, position:[0,2,0],
            antiblock: true, minZ: 0.5});

        const row3block1 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.2, h4:0.2, color:0x3366ff, position:[0,6,0],
            antiblock: true, minZ: 0.5, anchored: true});
        const row3block2 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.2, h4:0.2, color:0x3366ff, position:[0,6,0],
            antiblock: true, minZ: 0.5});
        const row3block3 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.2, h4:0.2, color:0x3366ff, position:[0,6,0],
            antiblock: true, minZ: 0.5});
        const row3block4 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.2, h4:0.2, color:0x3366ff, position:[0,6,0],
            antiblock: true, minZ: 0.5});

        const row4block1 = new SawhorseBlock({ h1:0.5, h2:0.5, h3:0.28, h4:0.28, color:0x3366ff, position:[0,9.25,0],
            antiblock: true, minZ: 0.5, anchored: true});
        const row4block2 = new SawhorseBlock({ h1:0.5, h2:0.5, h3:0.28, h4:0.28, color:0x3366ff, position:[0,9.25,0],
            antiblock: true, minZ: 0.5});
        const row4block3 = new SawhorseBlock({ h1:0.5, h2:0.5, h3:0.28, h4:0.28, color:0x3366ff, position:[0,9.25,0],
            antiblock: true, minZ: 0.5});
        const row4block4 = new SawhorseBlock({ h1:0.5, h2:0.5, h3:0.28, h4:0.28, color:0x3366ff, position:[0,9.25,0],
            antiblock: true, minZ: 0.5});

        const row5block1 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.5, h4:0.5, color:0x3366ff, position:[0,11.25,0],
            antiblock: true, minZ: 0.5, anchored: true});
        const row5block2 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.5, h4:0.5, color:0x3366ff, position:[0,11.25,0],
            antiblock: true, minZ: 0.5});
        const row5block3 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.5, h4:0.5, color:0x3366ff, position:[0,11.25,0],
            antiblock: true, minZ: 0.5});
        const row5block4 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.5, h4:0.5, color:0x3366ff, position:[0,11.25,0],
            antiblock: true, minZ: 0.5});

        const row6block1 = new SawhorseBlock({ h1:0.8, h2:0.8, h3:0.66, h4:0.66, color:0x3366ff, position:[0,13.25,0],
            antiblock: true, minZ: 0.5, anchored: true});
        const row6block2 = new SawhorseBlock({ h1:0.8, h2:0.8, h3:0.66, h4:0.66, color:0x3366ff, position:[0,13.25,0],
            antiblock: true, minZ: 0.5});
        const row6block3 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.66, h4:0.66, color:0x3366ff, position:[0,13.25,0],
            antiblock: true, minZ: 0.5});
        const row6block4 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.66, h4:0.66, color:0x3366ff, position:[0,13.25,0],
            antiblock: true, minZ: 0.5});

        // Row 3 stack on top of block 1, 5, and 9
        row1block1.addChild(row1block2); // stack on block 1
        row1block2.addChild(row1block3);
        row1block3.addChild(row1block4);
        row1block1.addToScene(this.scene);
        row1block5.addChild(row1block6); // stack on block 5
        row1block6.addChild(row1block7);
        row1block7.addChild(row1block8);
        row1block5.addToScene(this.scene); // stack on block 9
        row1block9.addChild(row1block10);
        row1block10.addChild(row1block11);
        row1block11.addChild(row1block12);
        row1block9.addToScene(this.scene);

        row2block1.addChild(row2block2); // stack on block 1
        row2block2.addChild(row2block3);
        row2block3.addChild(row2block4);
        row2block1.addToScene(this.scene);

        row3block1.addChild(row3block2); // stack on block 1
        row3block2.addChild(row3block3);
        row3block3.addChild(row3block4);
        row3block1.addToScene(this.scene);

        row4block1.addChild(row4block2); // stack on block 1
        row4block2.addChild(row4block3);
        row4block3.addChild(row4block4);
        row4block1.addToScene(this.scene);

        row5block1.addChild(row5block2); // stack on block 1
        row5block2.addChild(row5block3);
        row5block3.addChild(row5block4);
        row5block1.addToScene(this.scene);

        row6block1.addChild(row6block2); // stack on block 1
        row6block2.addChild(row6block3);
        row6block3.addChild(row6block4);
        row6block1.addToScene(this.scene);

        this.blocks = [row1block1, row1block2, row1block3, row1block4,
                       row1block5, row1block6, row1block7, row1block8,
                       row1block9, row1block10, row1block11, row1block12,
                       row2block1, row2block2,  row2block3, row2block4,
                       row3block1, row3block2,  row3block3, row3block4,
                       row4block1, row4block2,  row4block3, row4block4,
                       row5block1, row5block2,  row5block3, row5block4,
                       row6block1, row6block2,  row6block3, row6block4];

        // Create a bridge between row1block4 and row2block4 on their top edges facing each other
        // Top face vertex indices are [0,1,2,3]; we want the edge that faces the other block
        // For blocks positioned at different Y coordinates, we use the edge along the Y direction
        const frontEdge = [0, 1]; // Edge along Y+ direction on top face
        const backEdge = [2, 3];  // Edge along Y- direction on top face
        this.bridge = createBridge(row1block4, frontEdge, row2block4, backEdge, {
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
        const value = animPhase === 0 ? t : 1 - t;
        this.blocks.forEach(block => {
            if (block && typeof block.setT === 'function') {
                block.setT(value);
            }
        });

        // Update the bridge
        if (this.bridge) {
            this.bridge.update();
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
        
        // Clean up bridge
        if (this.bridge) {
            this.scene.remove(this.bridge.mesh);
            this.bridge.dispose();
            this.bridge = null;
        }
    }
} 