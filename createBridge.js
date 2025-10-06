import * as THREE from 'three';
import { computeBridgeQuadPoints, isBridgeFlatForAllT, isQuadPlanarAtCurrentT } from './bridgeUtils.js';

// createBridge.js: Create a quad mesh bridging two edges from two blocks
//
// to add this in your code you can:
// createBridge(block1, edge1, block2, edge2, options)
//    returns { mesh, update, dispose, meta }
//
// Edge format: [i, j] or { i, j } where i,j are indices into the block's 16-vertex array

export function createBridge(block1, edge1, block2, edge2, options = {}) {
  const color = options.color ?? 0x3366ff;
  const opacity = options.opacity ?? 0.4;
  const tol = options.tol ?? 1e-4;
  const allowCoincidence = options.allowCoincidence ?? true;
  const samples = options.samples ?? 31;
  const creaseColor = options.creaseColor ?? 0x3366ff;
  const debug = options.debug ?? false;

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

  // Edge crease lines along bridge perimeter sides (a0-midA-bx0) and (bx1-midB-a1)
  const edgeGeo = new THREE.BufferGeometry();
  // 4 segments * 2 endpoints = 8 vertices
  const edgePositions = new Float32Array(8 * 3);
  edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
  const edgeMat = new THREE.LineBasicMaterial({ color: creaseColor, depthTest: false });
  const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
  edgeLines.renderOrder = 3;
  group.add(edgeLines);

  const meta = {
    pairing: flatResult.isPlanar ? flatResult.pairing : 0,
    isPlanarAcrossRange: flatResult.isPlanar,
    coincidentAtAnyT: flatResult.coincidentAtAnyT,
    maxDeviation: flatResult.maxDeviation
  };

  function midpoint(p, q) {
    return p.clone().add(q).multiplyScalar(0.5);
  }

  // ---- Debug helpers (overlay lines + text) ----
  function createTextSprite(initialText) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    function draw(text) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffffff';
      ctx.font = '28px monospace';
      ctx.textBaseline = 'top';
      const lines = String(text).split('\n');
      let y = 8;
      for (const line of lines) {
        ctx.fillText(line, 8, y);
        y += 30;
      }
    }
    draw(initialText || '');
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    const material = new THREE.SpriteMaterial({ map: texture, depthTest: false, depthWrite: false, transparent: true });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(2.2, 1.1, 1);
    return {
      sprite,
      update(text) {
        draw(text);
        texture.needsUpdate = true;
      }
    };
  }

  function setLineColor(line, hexColor) {
    if (line && line.material) {
      line.material.color.setHex(hexColor);
    }
  }

  const debugGroup = new THREE.Group();
  debugGroup.renderOrder = 4;
  debugGroup.visible = debug;
  group.add(debugGroup);

  // Four connector debug lines (using FLAT midpoints before deflection)
  function makeLine() {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(2 * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0x00ff00, depthTest: false });
    const line = new THREE.Line(geo, mat);
    line.renderOrder = 4;
    return { line, pos };
  }

  const dbgA1 = makeLine(); // a0 -> midAFlat
  const dbgB1 = makeLine(); // bx0 -> midAFlat
  const dbgA2 = makeLine(); // a1 -> midBFlat
  const dbgB2 = makeLine(); // bx1 -> midBFlat
  debugGroup.add(dbgA1.line);
  debugGroup.add(dbgB1.line);
  debugGroup.add(dbgA2.line);
  debugGroup.add(dbgB2.line);

  const debugText = createTextSprite('');
  debugGroup.add(debugText.sprite);

  // Sample across t in [0,1] to determine the maximum connector lengths
  function computeMaxLengths(block1, edge1, block2, edge2, pairing, samples) {
    // Collect full stacks for both blocks so sampling uses a consistent global state
    function getRoot(b) {
      let r = b;
      while (r && r.parent) r = r.parent;
      return r;
    }
    function collectSubtree(root) {
      const out = [];
      function dfs(node) {
        if (!node) return;
        out.push(node);
        if (node.children && node.children.length) {
          for (const c of node.children) dfs(c);
        }
      }
      dfs(root);
      return out;
    }
    function setAllT(nodes, t) {
      for (const n of nodes) n.t = t;
    }
    function updateRoots(roots) {
      for (const r of roots) r.updateGeometry();
    }

    const root1 = getRoot(block1);
    const root2 = getRoot(block2);
    const roots = root1 === root2 ? [root1] : [root1, root2];
    const nodesSet = new Set();
    for (const r of roots) {
      for (const n of collectSubtree(r)) nodesSet.add(n);
    }
    const nodes = Array.from(nodesSet);

    // Save original t for all nodes we will modify
    const origT = new Map();
    for (const n of nodes) origT.set(n, n.t);

    let maxA1 = 0; // geometryA: a0 -> midA
    let maxA2 = 0; // geometryA: a1 -> midB
    let maxB1 = 0; // geometryB: bx0 -> midA
    let maxB2 = 0; // geometryB: bx1 -> midB

    for (let i = 0; i < samples; i++) {
      const tt = i / Math.max(1, (samples - 1));
      // Set entire involved stacks to this tt, then update from roots
      setAllT(nodes, tt);
      updateRoots(roots);

      const points = computeBridgeQuadPoints(block1, edge1, block2, edge2, pairing);
      const a0 = points[0];
      const bx0 = points[1];
      const bx1 = points[2];
      const a1 = points[3];

      const midA = midpoint(a0, bx0);
      const midB = midpoint(bx1, a1);

      const dA1 = a0.distanceTo(midA);
      const dA2 = a1.distanceTo(midB);
      const dB1 = bx0.distanceTo(midA);
      const dB2 = bx1.distanceTo(midB);

      if (dA1 > maxA1) maxA1 = dA1;
      if (dA2 > maxA2) maxA2 = dA2;
      if (dB1 > maxB1) maxB1 = dB1;
      if (dB2 > maxB2) maxB2 = dB2;
    }

    // Restore original t across both stacks and update
    for (const n of nodes) n.t = origT.get(n);
    updateRoots(roots);

    return {
      geometryA: { maxLength1: maxA1, maxLength2: maxA2 },
      geometryB: { maxLength1: maxB1, maxLength2: maxB2 }
    };
  }

  // Compute downward deflection needed so that distance(p, mid\_deflected) == targetLen
  function deflectMidpointDown(mid, refPoint, targetLen) {
    const currentDist = mid.distanceTo(refPoint);
    if (targetLen <= currentDist) return mid.clone();
    const dz = Math.sqrt(Math.max(0, targetLen * targetLen - currentDist * currentDist));
    const m = mid.clone();
    m.z -= dz; // global Z-up, so deflect downwards
    return m;
  }

  function writeSurfacesFromQuad(points, pairing) {
    // points ordered by computeBridgeQuadPoints: [a0, bx0, bx1, a1]
    const a0 = points[0];
    const bx0 = points[1];
    const bx1 = points[2];
    const a1 = points[3];

    // new edges are (a0, bx0) and (bx1, a1)
    const midAFlat = midpoint(a0, bx0);
    const midBFlat = midpoint(bx1, a1);

    // Determine targets per spec (take max across the two corresponding connectors)
    const targetA = Math.max(maxLengths.geometryA.maxLength1, maxLengths.geometryB.maxLength1);
    const targetB = Math.max(maxLengths.geometryA.maxLength2, maxLengths.geometryB.maxLength2);

    // Deflect crease points downward to preserve max connector lengths
    const midA = deflectMidpointDown(midAFlat, a0, targetA);
    const midB = deflectMidpointDown(midBFlat, a1, targetB);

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

    // Update edge crease lines on sides: [a0-midA], [midA-bx0], [bx1-midB], [midB-a1]
    const epos = edgeGeo.getAttribute('position');
    epos.setXYZ(0, a0.x, a0.y, a0.z);
    epos.setXYZ(1, midA.x, midA.y, midA.z);
    epos.setXYZ(2, midA.x, midA.y, midA.z);
    epos.setXYZ(3, bx0.x, bx0.y, bx0.z);
    epos.setXYZ(4, bx1.x, bx1.y, bx1.z);
    epos.setXYZ(5, midB.x, midB.y, midB.z);
    epos.setXYZ(6, midB.x, midB.y, midB.z);
    epos.setXYZ(7, a1.x, a1.y, a1.z);
    epos.needsUpdate = true;
    edgeGeo.computeBoundingSphere();

    // --- Debug overlay update (live flat connector lengths vs precomputed max) ---
    if (debugGroup.visible) {
      const liveA1 = a0.distanceTo(midA);
      const liveB1 = bx0.distanceTo(midA);
      const liveA2 = a1.distanceTo(midB);
      const liveB2 = bx1.distanceTo(midB);

      // Update debug lines' geometry (to deflected midpoints)
      dbgA1.pos[0] = a0.x; dbgA1.pos[1] = a0.y; dbgA1.pos[2] = a0.z;
      dbgA1.pos[3] = midA.x; dbgA1.pos[4] = midA.y; dbgA1.pos[5] = midA.z;
      dbgA1.line.geometry.attributes.position.needsUpdate = true;

      dbgB1.pos[0] = bx0.x; dbgB1.pos[1] = bx0.y; dbgB1.pos[2] = bx0.z;
      dbgB1.pos[3] = midA.x; dbgB1.pos[4] = midA.y; dbgB1.pos[5] = midA.z;
      dbgB1.line.geometry.attributes.position.needsUpdate = true;

      dbgA2.pos[0] = a1.x; dbgA2.pos[1] = a1.y; dbgA2.pos[2] = a1.z;
      dbgA2.pos[3] = midB.x; dbgA2.pos[4] = midB.y; dbgA2.pos[5] = midB.z;
      dbgA2.line.geometry.attributes.position.needsUpdate = true;

      dbgB2.pos[0] = bx1.x; dbgB2.pos[1] = bx1.y; dbgB2.pos[2] = bx1.z;
      dbgB2.pos[3] = midB.x; dbgB2.pos[4] = midB.y; dbgB2.pos[5] = midB.z;
      dbgB2.line.geometry.attributes.position.needsUpdate = true;

      // Thresholding against per-connector precomputed maxima
      const maxA1 = maxLengths.geometryA.maxLength1;
      const maxB1 = maxLengths.geometryB.maxLength1;
      const maxA2 = maxLengths.geometryA.maxLength2;
      const maxB2 = maxLengths.geometryB.maxLength2;

      setLineColor(dbgA1.line, liveA1 <= maxA1 + 1e-6 ? 0x00aa00 : 0xff0000);
      setLineColor(dbgB1.line, liveB1 <= maxB1 + 1e-6 ? 0x00aa00 : 0xff0000);
      setLineColor(dbgA2.line, liveA2 <= maxA2 + 1e-6 ? 0x00aa00 : 0xff0000);
      setLineColor(dbgB2.line, liveB2 <= maxB2 + 1e-6 ? 0x00aa00 : 0xff0000);

      // Place text near crease midpoint
      const center = midpoint(midA, midB);
      debugText.sprite.position.copy(center.clone().add(new THREE.Vector3(0, 0, 0.12)));
      const txt = `A0-midA: ${liveA1.toFixed(3)} / ${maxA1.toFixed(3)}\n` +
                  `B0-midA: ${liveB1.toFixed(3)} / ${maxB1.toFixed(3)}\n` +
                  `A1-midB: ${liveA2.toFixed(3)} / ${maxA2.toFixed(3)}\n` +
                  `B1-midB: ${liveB2.toFixed(3)} / ${maxB2.toFixed(3)}`;
      debugText.update(txt);
    }
  }

  function update() {
    // Recompute flatness at current t and update vertices; hide group if not planar (unless coincident)
    const r = isQuadPlanarAtCurrentT(block1, edge1, block2, edge2, meta.pairing, { tol, allowCoincidence });
    const points = computeBridgeQuadPoints(block1, edge1, block2, edge2, meta.pairing);
    writeSurfacesFromQuad(points, meta.pairing);
    // Always render the split surfaces; the original flatness pertains to the single-quad bridge
    group.visible = true;
    creaseLine.visible = true;
    edgeLines.visible = true;
  }

  function dispose() {
    geometryA.dispose();
    geometryB.dispose();
    material.dispose();
    creaseGeo.dispose();
    creaseMat.dispose();
    edgeGeo.dispose();
    edgeMat.dispose();
  }

  // Initialize once with current state
  // Precompute maximum connector lengths across the folding range
  const maxLengths = computeMaxLengths(block1, edge1, block2, edge2, meta.pairing, samples);
  meta.maxLengths = maxLengths;

  const initialPoints = computeBridgeQuadPoints(block1, edge1, block2, edge2, meta.pairing);
  writeSurfacesFromQuad(initialPoints, meta.pairing);
  group.visible = flatResult.isPlanar; // start visible only if globally planar; update() can relax per-frame
  creaseLine.visible = group.visible;
  edgeLines.visible = group.visible;

  return { mesh: group, update, dispose, meta };
}


