// Three Block Chain Demo
// Shows three connected blocks in a chain with sequential animation

import { SawhorseBlock } from '../SawhorseBlock.js';
import { BridgeManager } from '../BridgeManager.js';
import { getWorldVertex } from '../bridgeUtils.js';

const CHAIR_BLOCK_COLOR = 0x5edcff;
const CHAIR_EDGE_COLOR = 0x378ea6;

export class LoungeChairDemo {
    constructor(scene) {
        this.scene = scene;
        this.blocks = [];
        this.bridgeManagers = []; // managed by BridgeManager
        this.setup();
    }


    setup() {
        const xOffsets = [0, 2, 4, 6];
        this.blocks = [];
        this.bridgeManagers = [];
        for (const x of xOffsets) {
            const { blocks, manager } = this.createChairAtX(x);
            this.blocks.push(...blocks);
            this.bridgeManagers.push(manager);
        }
    }

    createChairAtX(xOffset) {
        // Create Row 1 (Center, Maximum Displacement)
        const row1block1 = new SawhorseBlock({h1:0.66, h2:0.66, h3:0.66, h4:0.66,  color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,0,0],
            anchored: true, showArrows: false});
        const row1block2 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.66, h4:0.66, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,0,0], showArrows: false });
        const row1block3 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.66, h4:0.66, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,0,0], showArrows: false });
        const row1block4 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.8, h4:0.8, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,0,0],
            antiblock: true, minZ: 0.5, showArrows: false});

        const row2block1 = new SawhorseBlock({ h1:0.35, h2:0.35, h3:0.66, h4:0.66, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,2,0],
            antiblock: true, minZ: 0.5, anchored: true, showArrows: false});
        const row2block2 = new SawhorseBlock({ h1:0.35, h2:0.35, h3:0.66, h4:0.66, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,2,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row2block3 = new SawhorseBlock({ h1:0.35, h2:0.35, h3:0.66, h4:0.66, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,2,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row2block4 = new SawhorseBlock({ h1:0.35, h2:0.35, h3:0.66, h4:0.66, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,2,0],
            antiblock: true, minZ: 0.5, showArrows: false});

        const row3block1 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.2, h4:0.2, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,6,0],
            antiblock: true, minZ: 0.5, anchored: true, showArrows: false});
        const row3block2 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.2, h4:0.2, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,6,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row3block3 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.2, h4:0.2, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,6,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row3block4 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.2, h4:0.2, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,6,0],
            antiblock: true, minZ: 0.5, showArrows: false});

        const row4block1 = new SawhorseBlock({ h1:0.5, h2:0.5, h3:0.28, h4:0.28, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,9.25,0],
            antiblock: true, minZ: 0.5, anchored: true, showArrows: false});
        const row4block2 = new SawhorseBlock({ h1:0.5, h2:0.5, h3:0.28, h4:0.28, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,9.25,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row4block3 = new SawhorseBlock({ h1:0.5, h2:0.5, h3:0.28, h4:0.28, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,9.25,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row4block4 = new SawhorseBlock({ h1:0.5, h2:0.5, h3:0.28, h4:0.28, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,9.25,0],
            antiblock: true, minZ: 0.5, showArrows: false});

        const row5block1 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.5, h4:0.5, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,11.25,0],
            antiblock: true, minZ: 0.5, anchored: true, showArrows: false});
        const row5block2 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.5, h4:0.5, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,11.25,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row5block3 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.5, h4:0.5, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,11.25,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row5block4 = new SawhorseBlock({ h1:0.66, h2:0.66, h3:0.5, h4:0.5, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,11.25,0],
            antiblock: true, minZ: 0.5, showArrows: false});

        const row6block1 = new SawhorseBlock({ h1:0.8, h2:0.8, h3:0.66, h4:0.66, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,13.25,0],
            antiblock: true, minZ: 0.5, anchored: true, showArrows: false});
        const row6block2 = new SawhorseBlock({ h1:0.8, h2:0.8, h3:0.66, h4:0.66, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,13.25,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row6block3 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.66, h4:0.66, color:CHAIR_BLOCK_COLOR, edgeColor:CHAIR_EDGE_COLOR, position:[xOffset,13.25,0],
            antiblock: true, minZ: 0.5, showArrows: false});
        const row6block4 = new SawhorseBlock({ h1:0.2, h2:0.2, h3:0.66, h4:0.66, 
            color: xOffset === 6 ? 0xF2970C : CHAIR_BLOCK_COLOR, 
            edgeColor: xOffset === 6 ? 0x000000 : CHAIR_EDGE_COLOR, 
            position:[xOffset,13.25,0],
            antiblock: true, minZ: 0.5, showArrows: false});

        // Stack per row and add to scene
        row1block1.addChild(row1block2);
        row1block2.addChild(row1block3);
        row1block3.addChild(row1block4);
        row1block1.addToScene(this.scene);

        row2block1.addChild(row2block2);
        row2block2.addChild(row2block3);
        row2block3.addChild(row2block4);
        row2block1.addToScene(this.scene);

        row3block1.addChild(row3block2);
        row3block2.addChild(row3block3);
        row3block3.addChild(row3block4);
        row3block1.addToScene(this.scene);

        row4block1.addChild(row4block2);
        row4block2.addChild(row4block3);
        row4block3.addChild(row4block4);
        row4block1.addToScene(this.scene);

        row5block1.addChild(row5block2);
        row5block2.addChild(row5block3);
        row5block3.addChild(row5block4);
        row5block1.addToScene(this.scene);

        row6block1.addChild(row6block2);
        row6block2.addChild(row6block3);
        row6block3.addChild(row6block4);
        row6block1.addToScene(this.scene);

        const blocks = [row1block1, row1block2, row1block3, row1block4,
                        row2block1, row2block2,  row2block3, row2block4,
                        row3block1, row3block2,  row3block3, row3block4,
                        row4block1, row4block2,  row4block3, row4block4,
                        row5block1, row5block2,  row5block3, row5block4,
                        row6block1, row6block2,  row6block3, row6block4];

        // Bridges for this chair instance
        const eA = [0, 1], eB = [2, 3];
        const manager = new BridgeManager(this.scene, { color: CHAIR_BLOCK_COLOR, creaseColor: CHAIR_EDGE_COLOR, debug: false });
        const pairs = [
            { block1: row1block1, edge1: eA, block2: row2block1, edge2: eB },
            { block1: row1block2, edge1: eA, block2: row2block2, edge2: eB },
            { block1: row1block3, edge1: eA, block2: row2block3, edge2: eB },
            { block1: row1block4, edge1: eA, block2: row2block4, edge2: eB },
            { block1: row2block1, edge1: eA, block2: row3block1, edge2: eB },
            { block1: row2block2, edge1: eA, block2: row3block2, edge2: eB },
            { block1: row2block3, edge1: eA, block2: row3block3, edge2: eB },
            { block1: row2block4, edge1: eA, block2: row3block4, edge2: eB },
            { block1: row3block1, edge1: eA, block2: row4block1, edge2: eB },
            { block1: row3block2, edge1: eA, block2: row4block2, edge2: eB },
            { block1: row3block3, edge1: eA, block2: row4block3, edge2: eB },
            { block1: row3block4, edge1: eA, block2: row4block4, edge2: eB },
            { block1: row4block1, edge1: eA, block2: row5block1, edge2: eB },
            { block1: row4block2, edge1: eA, block2: row5block2, edge2: eB },
            { block1: row4block3, edge1: eA, block2: row5block3, edge2: eB },
            { block1: row4block4, edge1: eA, block2: row5block4, edge2: eB },
            { block1: row5block1, edge1: eA, block2: row6block1, edge2: eB },
            { block1: row5block2, edge1: eA, block2: row6block2, edge2: eB },
            { block1: row5block3, edge1: eA, block2: row6block3, edge2: eB },
            { block1: row5block4, edge1: eA, block2: row6block4, edge2: eB }
        ];
        manager.addMany(pairs);

        // add bridges on the ground
        manager.addBridge(row2block1, [4, 5], row3block1, [6, 7],
            {color: CHAIR_BLOCK_COLOR, creaseColor: CHAIR_EDGE_COLOR, opacity: 0.4, debug: false});
        manager.addBridge(row3block1, [4, 5], row4block1, [6, 7],
            {color: CHAIR_BLOCK_COLOR, creaseColor: CHAIR_EDGE_COLOR, opacity: 0.4, debug: false});

        return { blocks, manager };
    }

    animate(t, animPhase) {
        // Two-phase animation: phase 0 (0→1), phase 1 (1→0)
        const value = animPhase === 0 ? t : 1 - t;
        this.blocks.forEach(block => {
            if (block && typeof block.setT === 'function') {
                block.setT(value);
            }
        });

        if (this.bridgeManagers && this.bridgeManagers.length) {
            this.bridgeManagers.forEach(m => m.update());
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

        if (this.bridgeManagers && this.bridgeManagers.length) {
            this.bridgeManagers.forEach(m => m.dispose());
        }
        this.bridgeManagers = [];
    }
} 