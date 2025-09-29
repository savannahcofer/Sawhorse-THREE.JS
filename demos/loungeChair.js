// Three Block Chain Demo
// Shows three connected blocks in a chain with sequential animation

import { SawhorseBlock } from '../SawhorseBlock.js';
import { createBridge } from '../createBridge.js';
import { getWorldVertex } from '../bridgeUtils.js';

export class LoungeChairDemo {
    constructor(scene) {
        this.scene = scene;
        this.blocks = [];
        this.bridge12 = null;
        this.bridge23 = null;
        this.bridge34 = null;
        this.bridge45 = null;
        this.bridge56 = null;
        this.setup();
    }

    // Choose the pair of top edges that face each other between two blocks
    // Returns a tuple: [edgeForA, edgeForB]
    chooseFacingTopEdges(blockA, blockB) {
        // Candidate top edges defined by vertex index pairs
        const topEdges = [ [0,1], [2,3], [0,2], [1,3] ];
        
        // Compute world midpoints for each candidate edge on both blocks
        const edgeMid = (block, edge) => {
            const [i, j] = edge;
            const p0 = getWorldVertex(block, i);
            const p1 = getWorldVertex(block, j);
            return p0.clone().add(p1).multiplyScalar(0.5);
        };

        let bestPair = [[0,1],[2,3]];
        let bestScore = Infinity;
        
        for (const eA of topEdges) {
            const mA = edgeMid(blockA, eA);
            for (const eB of topEdges) {
                const mB = edgeMid(blockB, eB);
                // Prefer pairs whose midpoints are closest in XY and reasonably close in Z
                const dx = mA.x - mB.x;
                const dy = mA.y - mB.y;
                const dz = mA.z - mB.z;
                const planarDist2 = dx*dx + dy*dy;
                const score = planarDist2 + 0.1 * dz*dz; // downweight Z diff a bit
                if (score < bestScore) {
                    bestScore = score;
                    bestPair = [eA, eB];
                }
            }
        }
        return bestPair;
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

        // Making the bridges!
        // Top face vertex indices are [0,1,2,3]; we want the edge that faces the other block
        // For blocks positioned at different Y coordinates, we need to select the correct edges
        // Since blocks are arranged along Y-axis, we want edges that face each other
        // Dynamically choose facing top edges for each consecutive pair
        const [e12A, e12B] = this.chooseFacingTopEdges(row1block4, row2block4);
        const [e23A, e23B] = this.chooseFacingTopEdges(row2block4, row3block4);
        const [e34A, e34B] = this.chooseFacingTopEdges(row3block4, row4block4);
        const [e45A, e45B] = this.chooseFacingTopEdges(row4block4, row5block4);
        const [e56A, e56B] = this.chooseFacingTopEdges(row5block4, row6block4);

        this.bridge12 = createBridge(row1block4, e12A, row2block4, e12B, {color: 0x3366ff});
        this.bridge23 = createBridge(row2block4, e23A, row3block4, e23B, {color: 0x3366ff});
        this.bridge34 = createBridge(row3block4, e34A, row4block4, e34B, {color: 0x3366ff});
        this.bridge45 = createBridge(row4block4, e45A, row5block4, e45B, {color: 0x3366ff});
        this.bridge56 = createBridge(row5block4, e56A, row6block4, e56B, {color: 0x3366ff});
        this.scene.add(this.bridge12.mesh);
        this.scene.add(this.bridge23.mesh);
        this.scene.add(this.bridge34.mesh);
        this.scene.add(this.bridge45.mesh);
        this.scene.add(this.bridge56.mesh);
    }

    animate(t, animPhase) {
        // Two-phase animation: phase 0 (0→1), phase 1 (1→0)
        const value = animPhase === 0 ? t : 1 - t;
        this.blocks.forEach(block => {
            if (block && typeof block.setT === 'function') {
                block.setT(value);
            }
        });

        // Update all bridges
        if (this.bridge12) this.bridge12.update();
        if (this.bridge23) this.bridge23.update();
        if (this.bridge34) this.bridge34.update();
        if (this.bridge45) this.bridge45.update();
        if (this.bridge56) this.bridge56.update();
    }

    cleanup() {
        // Remove blocks from scene
        this.blocks.forEach(block => {
            if (block.mesh) {
                this.scene.remove(block.mesh);
            }
        });
        this.blocks = [];
        
        // Clean up all bridges
        if (this.bridge12) {
            this.scene.remove(this.bridge12.mesh);
            this.bridge12.dispose();
            this.bridge12 = null;
        }
        if (this.bridge23) {
            this.scene.remove(this.bridge23.mesh);
            this.bridge23.dispose();
            this.bridge23 = null;
        }
        if (this.bridge34) {
            this.scene.remove(this.bridge34.mesh);
            this.bridge34.dispose();
            this.bridge34 = null;
        }
        if (this.bridge45) {
            this.scene.remove(this.bridge45.mesh);
            this.bridge45.dispose();
            this.bridge45 = null;
        }
        if (this.bridge56) {
            this.scene.remove(this.bridge56.mesh);
            this.bridge56.dispose();
            this.bridge56 = null;
        }
    }
} 