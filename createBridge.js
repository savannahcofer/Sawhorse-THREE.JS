import * as THREE from 'three';
import { computeBridgeQuadPoints, isBridgeFlatForAllT, isQuadPlanarAtCurrentT } from './bridgeUtils.js';

// createBridge.js - Create a quad mesh bridging two edges from two blocks
//
// Public API:
// - createBridge(block1, edge1, block2, edge2, options)
//    returns { mesh, update, dispose, meta }
//
// Edge format: [i, j] or { i, j } where i,j are indices into the block's 16-vertex array

export function createBridge(block1, edge1, block2, edge2, options = {}) {
  const color = options.color ?? 0x22aa88;
  const opacity = options.opacity ?? 0.6;
  const tol = options.tol ?? 1e-4;
  const allowCoincidence = options.allowCoincidence ?? true;
  const samples = options.samples ?? 31;

  // Determine if a flat bridging quad exists across the whole folding range and which pairing to use
  const flatResult = isBridgeFlatForAllT(block1, edge1, block2, edge2, { tol, allowCoincidence, samples, pairing: options.pairing });

  const geometry = new THREE.BufferGeometry();
  // 4 vertices (quad), but we triangulate as two triangles → 6 indices
  const positions = new Float32Array(4 * 3);
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();

  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 2; // draw above wireframes
  mesh.userData.bridge = { block1, edge1, block2, edge2 };

  const meta = {
    pairing: flatResult.isPlanar ? flatResult.pairing : 0,
    isPlanarAcrossRange: flatResult.isPlanar,
    coincidentAtAnyT: flatResult.coincidentAtAnyT,
    maxDeviation: flatResult.maxDeviation
  };

  function writePositionsFromPoints(points) {
    const pos = geometry.getAttribute('position');
    for (let i = 0; i < 4; i++) {
      const p = points[i];
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }

  function update() {
    // Recompute flatness at current t and update vertices; hide mesh if not planar (unless coincident)
    const r = isQuadPlanarAtCurrentT(block1, edge1, block2, edge2, meta.pairing, { tol, allowCoincidence });
    const points = computeBridgeQuadPoints(block1, edge1, block2, edge2, meta.pairing);
    writePositionsFromPoints(points);
    mesh.visible = r.planar || (allowCoincidence && r.coincident);
  }

  function dispose() {
    geometry.dispose();
    material.dispose();
  }

  // Initialize once with current state
  const initialPoints = computeBridgeQuadPoints(block1, edge1, block2, edge2, meta.pairing);
  writePositionsFromPoints(initialPoints);
  mesh.visible = flatResult.isPlanar; // start visible only if globally planar; update() can relax per-frame

  return { mesh, update, dispose, meta };
}


