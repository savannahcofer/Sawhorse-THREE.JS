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
        const block3 = new InverseSawhorse({
            minZ1: (20/60), maxZ1: 1, minZ2: (20/60), maxZ2: 1, minZ3: (20/60), maxZ3: 1.0, minZ4: (20/60), maxZ4: 1.0,
            color: 0x828282, position: [0, 0, 0], anchored: false, showArrows: false});
        // side a
        const block1a = new InverseSawhorse({
            minZ1: 1, maxZ1: (10.4/60), minZ2: (49.5/60), maxZ2: (25.25/60), minZ3: (49.5/60), maxZ3: (25.25/60), minZ4: (40/60), maxZ4: (40/60),
            color: 0x828282, position: [4, 4, 0], anchored: false, showArrows: false});
        const block2a = new InverseSawhorse({
            minZ1: (40/60), maxZ1: (40/60), minZ2: (29.5/60), maxZ2: (50/60), minZ3: (29.5/60), maxZ3: (50/60), minZ4: (20/60), maxZ4: 1,
            color: 0x828282, position: [2, 2, 0], anchored: false, showArrows: false});
        const block4a = new InverseSawhorse({
            minZ1: (49.5/60), maxZ1: (25.25/60), minZ2: (39.5/60), maxZ2: (35/60), minZ3: (40/60), maxZ3: (40/60), minZ4: (29.5/60), maxZ4: (50/60),
            color: 0x828282, position: [2, 4, 0], anchored: false, showArrows: false});
        const block4ra = new InverseSawhorse({
            minZ1: (49.5/60), maxZ1: (25.25/60), minZ2: (40/60), maxZ2: (40/60), minZ3: (39.5/60), maxZ3: (35/60), minZ4: (29.5/60), maxZ4: (50/60),
            color: 0x828282, position: [4, 2, 0], anchored: false, showArrows: false});
        const block5a = new InverseSawhorse({
            minZ1: (39.5/60), maxZ1: (35/60), minZ2: (39.5/60), maxZ2: (35/60), minZ3: (29.5/60), maxZ3: (50/60), minZ4: (29.5/60), maxZ4: (50/60),
            color: 0x828282, position: [0, 4, 0], anchored: false, showArrows: false});
        const block6a = new InverseSawhorse({
            minZ1: (29.5/60), maxZ1: (50/60), minZ2: (29.5/60), maxZ2: (50/60), minZ3: (20/60), maxZ3: 1, minZ4: (20/60), maxZ4: 1,
            color: 0x828282, position: [0, 2, 0], anchored: false, showArrows: false});

        // side b
        const block1b = new InverseSawhorse({
            minZ1: (49.5/60), maxZ1: (25.25/60), minZ2: 1, maxZ2: (10.4/60), minZ3: (40/60), maxZ3: (40/60), minZ4: (49.5/60), maxZ4: (25.25/60),
            color: 0x828282, position: [-4, 4, 0], anchored: false, showArrows: false});
        const block2b = new InverseSawhorse({
            minZ1: (29.5/60), maxZ1: (50/60), minZ2: (40/60), maxZ2: (40/60), minZ3: (20/60), maxZ3: 1, minZ4: (29.5/60), maxZ4: (50/60),
            color: 0x828282, position: [-2, 2, 0], anchored: false, showArrows: false});
        const block4b = new InverseSawhorse({
            minZ1: (40/60), maxZ1: (40/60), minZ2: (49.5/60), maxZ2: (25.25/60), minZ3: (29.5/60), maxZ3: (50/60),  minZ4: (39.5/60), maxZ4: (35/60),
            color: 0x828282, position: [-4, 2, 0], anchored: false, showArrows: false});
        const block4rb = new InverseSawhorse({
            minZ1: (39.5/60), maxZ1: (35/60), minZ2: (49.5/60), maxZ2: (25.25/60), minZ3: (29.5/60), maxZ3: (50/60), minZ4: (40/60), maxZ4: (40/60),
            color: 0x828282, position: [-2, 4, 0], anchored: false, showArrows: false});
        const block5b = new InverseSawhorse({
            minZ1: (29.5/60), maxZ1: (50/60), minZ2: (39.5/60), maxZ2: (35/60), minZ3: (29.5/60), maxZ3: (50/60), minZ4: (39.5/60), maxZ4: (35/60),
            color: 0x828282, position: [-4, 0, 0], anchored: false, showArrows: false});
        const block6b = new InverseSawhorse({
            minZ1: (20/60), maxZ1: 1, minZ2: (29.5/60), maxZ2: (50/60), minZ3: (20/60), maxZ3: 1, minZ4: (29.5/60), maxZ4: (50/60),
            color: 0x828282, position: [-2, 0, 0], anchored: false, showArrows: false});

        // side c
        const block1c = new InverseSawhorse({
            minZ1: (40/60), maxZ1: (40/60), minZ2: (49.5/60), maxZ2: (25.25/60), minZ3: (49.5/60), maxZ3: (25.25/60), minZ4: 1, maxZ4: (10.4/60),
            color: 0x828282, position: [-4, -4, 0], anchored: false, showArrows: false});
        const block2c = new InverseSawhorse({
            minZ1: (20/60), maxZ1: 1, minZ2: (29.5/60), maxZ2: (50/60), minZ3: (29.5/60), maxZ3: (50/60), minZ4: (40/60), maxZ4: (40/60),
            color: 0x828282, position: [-2, -2, 0], anchored: false, showArrows: false});
        const block4c = new InverseSawhorse({
            minZ1: (29.5/60), maxZ1: (50/60), minZ2: (39.5/60), maxZ2: (35/60), minZ3: (40/60), maxZ3: (40/60), minZ4: (49.5/60), maxZ4: (25.25/60),
            color: 0x828282, position: [-4, -2, 0], anchored: false, showArrows: false});
        const block4rc = new InverseSawhorse({
            minZ1: (29.5/60), maxZ1: (50/60), minZ2: (40/60), maxZ2: (40/60), minZ3: (39.5/60), maxZ3: (35/60), minZ4: (49.5/60), maxZ4: (25.25/60),
            color: 0x828282, position: [-2, -4, 0], anchored: false, showArrows: false});
        const block5c = new InverseSawhorse({
            minZ1: (29.5/60), maxZ1: (50/60), minZ2: (29.5/60), maxZ2: (50/60), minZ3: (39.5/60), maxZ3: (35/60), minZ4: (39.5/60), maxZ4: (35/60),
            color: 0x828282, position: [0, -4, 0], anchored: false, showArrows: false});
        const block6c = new InverseSawhorse({
            minZ1: (20/60), maxZ1: 1, minZ2: (20/60), maxZ2: 1, minZ3: (29.5/60), maxZ3: (50/60), minZ4: (29.5/60), maxZ4: (50/60),
            color: 0x828282, position: [0, -2, 0], anchored: false, showArrows: false});

        // side d
        const block1d = new InverseSawhorse({
            minZ1: (49.5/60), maxZ1: (25.25/60), minZ2: (40/60), maxZ2: (40/60), minZ3: 1, maxZ3: (10.4/60), minZ4: (49.5/60), maxZ4: (25.25/60),
            color: 0x828282, position: [4, -4, 0], anchored: false, showArrows: false});
        const block2d = new InverseSawhorse({
            minZ1: (29.5/60), maxZ1: (50/60), minZ2: (20/60), maxZ2: 1, minZ3: (40/60), maxZ3: (40/60), minZ4: (29.5/60), maxZ4: (50/60),
            color: 0x828282, position: [2, -2, 0], anchored: false, showArrows: false});
        const block4d = new InverseSawhorse({
            minZ1: (40/60), maxZ1: (40/60), minZ2: (29.5/60), maxZ2: (50/60), minZ3: (49.5/60), maxZ3: (25.25/60), minZ4: (39.5/60), maxZ4: (35/60),
            color: 0x828282, position: [2, -4, 0], anchored: false, showArrows: false});
        const block4rd = new InverseSawhorse({
            minZ1: (39.5/60), maxZ1: (35/60), minZ2: (29.5/60), maxZ2: (50/60), minZ3: (49.5/60), maxZ3: (25.25/60), minZ4: (40/60), maxZ4: (40/60),
            color: 0x828282, position: [4, -2, 0], anchored: false, showArrows: false});
        const block5d = new InverseSawhorse({
            minZ1: (39.5/60), maxZ1: (35/60), minZ2: (29.5/60), maxZ2: (50/60), minZ3: (39.5/60), maxZ3: (35/60), minZ4: (29.5/60), maxZ4: (50/60),
            color: 0x828282, position: [4, 0, 0], anchored: false, showArrows: false});
        const block6d = new InverseSawhorse({
            minZ1: (29.5/60), maxZ1: (50/60), minZ2: (20/60), maxZ2: 1, minZ3: (29.5/60), maxZ3: (50/60), minZ4: (20/60), maxZ4: 1,
            color: 0x828282, position: [2, 0, 0], anchored: false, showArrows: false});


        block3.addToScene(this.scene);
        // side a
        block1a.addToScene(this.scene);
        block2a.addToScene(this.scene);
        block4a.addToScene(this.scene);
        block4ra.addToScene(this.scene);
        block5a.addToScene(this.scene);
        block6a.addToScene(this.scene);
        // side b
        block1b.addToScene(this.scene);
        block2b.addToScene(this.scene);
        block4b.addToScene(this.scene);
        block4rb.addToScene(this.scene)
        block5b.addToScene(this.scene);
        block6b.addToScene(this.scene);
        // side c
        block1c.addToScene(this.scene);
        block2c.addToScene(this.scene);
        block4c.addToScene(this.scene);
        block4rc.addToScene(this.scene);
        block5c.addToScene(this.scene);
        block6c.addToScene(this.scene);
        // side d
        block1d.addToScene(this.scene);
        block2d.addToScene(this.scene);
        block4d.addToScene(this.scene);
        block4rd.addToScene(this.scene);
        block5d.addToScene(this.scene);
        block6d.addToScene(this.scene);

        this.blocks = [block3, block1a, block2a, block4a, block4ra, block5a, block6a,
                               block1b, block2b, block4b, block4rb, block5b, block6b,
                               block1c, block2c, block4c, block4rc, block5c, block6c,
                               block1d, block2d, block4d, block4rd, block5d, block6d];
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
