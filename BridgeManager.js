import { createBridge } from './createBridge.js';

// BridgeManager - manages a collection of bridges (creation, update, cleanup)
export class BridgeManager {
    constructor(scene, defaultOptions = {}) {
        this.scene = scene;
        this.defaultOptions = defaultOptions;
        this.bridges = [];
    }

    addBridge(block1, edge1, block2, edge2, options = {}) {
        const bridge = createBridge(block1, edge1, block2, edge2, { ...this.defaultOptions, ...options });
        if (bridge && bridge.mesh) {
            this.scene.add(bridge.mesh);
        }
        this.bridges.push(bridge);
        return bridge;
    }

    addMany(pairs, commonOptions = {}) {
        // pairs: array of { block1, edge1, block2, edge2, options? }
        const created = [];
        for (const spec of pairs) {
            const { block1, edge1, block2, edge2, options } = spec;
            const bridge = this.addBridge(block1, edge1, block2, edge2, { ...commonOptions, ...(options || {}) });
            created.push(bridge);
        }
        return created;
    }

    update() {
        for (const bridge of this.bridges) {
            if (bridge && typeof bridge.update === 'function') {
                bridge.update();
            }
        }
    }

    removeAt(index) {
        if (index < 0 || index >= this.bridges.length) return;
        const bridge = this.bridges[index];
        if (bridge && bridge.mesh) {
            this.scene.remove(bridge.mesh);
        }
        if (bridge && typeof bridge.dispose === 'function') {
            bridge.dispose();
        }
        this.bridges.splice(index, 1);
    }

    dispose() {
        for (const bridge of this.bridges) {
            if (bridge && bridge.mesh) {
                this.scene.remove(bridge.mesh);
            }
            if (bridge && typeof bridge.dispose === 'function') {
                bridge.dispose();
            }
        }
        this.bridges = [];
    }
}


