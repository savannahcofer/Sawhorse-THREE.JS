// Mirror Demo
// Shows a single InverseSawhorse block with continuous folding animation

import { InverseSawhorse } from '../InverseSawhorse.js';

export class MirrorDemo {
    constructor(scene) {
        this.scene = scene;
        this.blocks = [];
        this.setup();
    }

    setup() {
        const block1a = new InverseSawhorse({
            minZ1: 1, maxZ1: (10.4/60), minZ2: (25.25/60), maxZ2: (49.5/60), minZ3: (25.25/60), maxZ3: (49.5/60), minZ4: 0.66, maxZ4: 0.66,
            color: 0x828282, position: [2, 2, 0], anchored: false, showArrows: false});
        const block3 = new InverseSawhorse({
            minZ1: (20/60), maxZ1: 1, minZ2: (20/60), maxZ2: 1, minZ3: (20/60), maxZ3: 1.0, minZ4: (20/60), maxZ4: 1.0,
            color: 0x828282, position: [0, 0, 0], anchored: false, showArrows: false});

        block1a.addToScene(this.scene);
        block3.addToScene(this.scene);

        this.blocks = [block1a, block3];
    }

    animate(t, animPhase) {
        const value = animPhase === 0 ? t : 1 - t;
        this.blocks.forEach(block => {
            if (block && typeof block.setT === 'function') {
                block.setT(value);
            }
        });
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
