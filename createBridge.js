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
  const creaseColor = options.creaseColor ?? 0x111111;

  // Determine if a flat bridging quad exists across the whole folding range and which pairing to use
  const flatResult = isBridgeFlatForAllT(
    block1,
    edge1,
    block2,
    edge2,
    { tol, allowCoincidence, samples, pairing: options.pairing }
  );

  // Group that will hold two surface meshes and a crease line
  const group = new THREE.Group();
  group.renderOrder = 2; // draw above wireframes
  group.userData.bridge = { block1, edge1, block2, edge2 };

  // Prepare two quad geometries (each triangulated) for the split surfaces
  const geometryA = new THREE.BufferGeometry();
  const positionsA = new Float32Array(4 * 3);
  geometryA.setAttribute('position', new THREE.BufferAttribute(positionsA, 3));
  geometryA.setIndex([0, 1, 2, 0, 2, 3]);

  const geometryB = new THREE.BufferGeometry();
  const positionsB = new Float32Array(4 * 3);
  geometryB.setAttribute('position', new THREE.BufferAttribute(positionsB, 3));
  geometryB.setIndex([0, 1, 2, 0, 2, 3]);

  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide });
  const meshA = new THREE.Mesh(geometryA, material);
  const meshB = new THREE.Mesh(geometryB, material);
  meshA.renderOrder = 2;
  meshB.renderOrder = 2;

  group.add(meshA);
  group.add(meshB);

  // Crease line between midpoints of the two "new" edges
  const creaseGeo = new THREE.BufferGeometry();
  const creasePositions = new Float32Array(2 * 3);
  creaseGeo.setAttribute('position', new THREE.BufferAttribute(creasePositions, 3));
  const creaseMat = new THREE.LineBasicMaterial({ color: creaseColor, depthTest: false });
  const creaseLine = new THREE.Line(creaseGeo, creaseMat);
  creaseLine.renderOrder = 3;
  group.add(creaseLine);

  const meta = {
    pairing: flatResult.isPlanar ? flatResult.pairing : 0,
    isPlanarAcrossRange: flatResult.isPlanar,
    coincidentAtAnyT: flatResult.coincidentAtAnyT,
    maxDeviation: flatResult.maxDeviation
  };

  function midpoint(p, q) {
    return p.clone().add(q).multiplyScalar(0.5);
  }

  function writeSurfacesFromQuad(points, pairing) {
    // points ordered by computeBridgeQuadPoints: [a0, bx0, bx1, a1]
    const a0 = points[0];
    const bx0 = points[1];
    const bx1 = points[2];
    const a1 = points[3];

    // new edges are (a0, bx0) and (bx1, a1)
    const midA = midpoint(a0, bx0);
    const midB = midpoint(bx1, a1);

    // Surface near block1 edge: [a0, midA, midB, a1]
    const posA = geometryA.getAttribute('position');
    posA.setXYZ(0, a0.x, a0.y, a0.z);
    posA.setXYZ(1, midA.x, midA.y, midA.z);
    posA.setXYZ(2, midB.x, midB.y, midB.z);
    posA.setXYZ(3, a1.x, a1.y, a1.z);
    posA.needsUpdate = true;
    geometryA.computeVertexNormals();
    geometryA.computeBoundingSphere();

    // Surface near block2 edge: [bx0, bx1, midB, midA]
    const posB = geometryB.getAttribute('position');
    posB.setXYZ(0, bx0.x, bx0.y, bx0.z);
    posB.setXYZ(1, bx1.x, bx1.y, bx1.z);
    posB.setXYZ(2, midB.x, midB.y, midB.z);
    posB.setXYZ(3, midA.x, midA.y, midA.z);
    posB.needsUpdate = true;
    geometryB.computeVertexNormals();
    geometryB.computeBoundingSphere();

    // Update crease line [midA, midB]
    const cpos = creaseGeo.getAttribute('position');
    cpos.setXYZ(0, midA.x, midA.y, midA.z);
    cpos.setXYZ(1, midB.x, midB.y, midB.z);
    cpos.needsUpdate = true;
    creaseGeo.computeBoundingSphere();
  }

  function update() {
    // Recompute flatness at current t and update vertices; hide group if not planar (unless coincident)
    const r = isQuadPlanarAtCurrentT(block1, edge1, block2, edge2, meta.pairing, { tol, allowCoincidence });
    const points = computeBridgeQuadPoints(block1, edge1, block2, edge2, meta.pairing);
    writeSurfacesFromQuad(points, meta.pairing);
    group.visible = r.planar || (allowCoincidence && r.coincident);
    creaseLine.visible = group.visible;
  }

  function dispose() {
    geometryA.dispose();
    geometryB.dispose();
    material.dispose();
    creaseGeo.dispose();
    creaseMat.dispose();
  }

  // Initialize once with current state
  const initialPoints = computeBridgeQuadPoints(block1, edge1, block2, edge2, meta.pairing);
  writeSurfacesFromQuad(initialPoints, meta.pairing);
  group.visible = flatResult.isPlanar; // start visible only if globally planar; update() can relax per-frame
  creaseLine.visible = group.visible;

  return { mesh: group, update, dispose, meta };
}


