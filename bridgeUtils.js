import * as THREE from 'three';

// bridgeUtils.js - Utilities for testing and computing a quad "bridge" between two block edges
//
// Public API:
// - normalizeEdge(edge)
// - getWorldVertex(block, vertexIndex)
// - getWorldEdgeEndpoints(block, edge)
// - computeBridgeQuadPoints(block1, edge1, block2, edge2, pairing)
// - isQuadPlanarAtCurrentT(block1, edge1, block2, edge2, pairing, options)
// - isBridgeFlatForAllT(block1, edge1, block2, edge2, options)
// - findValidBridgePairing(block1, edge1, block2, edge2, options)

export function normalizeEdge(edge) {
  if (Array.isArray(edge) && edge.length === 2) {
    const i = edge[0];
    const j = edge[1];
    if (Number.isInteger(i) && Number.isInteger(j)) return [i, j];
  }
  if (edge && typeof edge === 'object' && Number.isInteger(edge.i) && Number.isInteger(edge.j)) {
    return [edge.i, edge.j];
  }
  throw new Error('Edge must be [i, j] indices or an object { i, j }');
}

export function getWorldVertex(block, vertexIndex) {
  const v = block.vertices[vertexIndex];
  const vec = new THREE.Vector3(v[0], v[1], v[2]);
  return block.mesh.localToWorld(vec.clone());
}

export function getWorldEdgeEndpoints(block, edge) {
  const [i, j] = normalizeEdge(edge);
  const p0 = getWorldVertex(block, i);
  const p1 = getWorldVertex(block, j);
  return [p0, p1];
}

export function computeBridgeQuadPoints(block1, edge1, block2, edge2, pairing = 0) {
  const [a0, a1] = getWorldEdgeEndpoints(block1, edge1);
  const [b0, b1] = getWorldEdgeEndpoints(block2, edge2);
  if (pairing === 0) {
    // Order vertices around the quad: a0 -> b0 -> b1 -> a1
    return [a0, b0, b1, a1];
  } else {
    // Reverse pairing: a0 -> b1 -> b0 -> a1
    return [a0, b1, b0, a1];
  }
}

function vectorDistance(a, b) {
  return a.clone().sub(b).length();
}

function minDistanceBetweenSegments(p0, p1, q0, q1) {
  // Algorithm adapted from standard closest-points on two segments in 3D
  const u = p1.clone().sub(p0);
  const v = q1.clone().sub(q0);
  const w = p0.clone().sub(q0);
  const a = u.dot(u);
  const b = u.dot(v);
  const c = v.dot(v);
  const d = u.dot(w);
  const e = v.dot(w);
  const D = a * c - b * b;
  let sc, sN, sD = D;
  let tc, tN, tD = D;

  const EPS = 1e-12;
  if (D < EPS) {
    sN = 0.0;
    sD = 1.0;
    tN = e;
    tD = c;
  } else {
    sN = (b * e - c * d);
    tN = (a * e - b * d);
    if (sN < 0) { sN = 0; tN = e; tD = c; }
    else if (sN > sD) { sN = sD; tN = e + b; tD = c; }
  }

  if (tN < 0) {
    tN = 0;
    if (-d < 0) sN = 0; else if (-d > a) sN = sD; else { sN = -d; sD = a; }
  } else if (tN > tD) {
    tN = tD;
    if ((-d + b) < 0) sN = 0; else if ((-d + b) > a) sN = sD; else { sN = (-d + b); sD = a; }
  }

  sc = Math.abs(sN) < EPS ? 0 : sN / sD;
  tc = Math.abs(tN) < EPS ? 0 : tN / tD;

  const dP = w.clone().add(u.clone().multiplyScalar(sc)).sub(v.clone().multiplyScalar(tc));
  return dP.length();
}

function areSegmentsCoincident(p0, p1, q0, q1, tolDist = 1e-4, tolAngle = 1e-6) {
  const u = p1.clone().sub(p0);
  const v = q1.clone().sub(q0);
  const lenU = u.length();
  const lenV = v.length();
  if (lenU < tolDist || lenV < tolDist) return false; // degenerate segment
  const cross = u.clone().normalize().cross(v.clone().normalize()).length();
  if (cross > tolAngle) return false; // not colinear

  // Check distances of q endpoints to line p
  const n = u.clone().normalize();
  // Distance from point r to line (p0, n)
  const distToLine = (r) => n.clone().cross(r.clone().sub(p0)).length();
  if (distToLine(q0) > tolDist || distToLine(q1) > tolDist) return false;

  // Check projection overlap
  const proj = (r) => r.clone().sub(p0).dot(n);
  const a0 = 0;
  const a1 = lenU;
  let b0 = proj(q0);
  let b1 = proj(q1);
  if (b0 > b1) { const t = b0; b0 = b1; b1 = t; }
  // Convert a-interval to ordered [min,max]
  const i0 = Math.min(a0, a1);
  const i1 = Math.max(a0, a1);
  // Overlap if ranges intersect
  const overlap = !(b1 < i0 - tolDist || b0 > i1 + tolDist);
  return overlap;
}

function planarityDeviation(p0, p1, q0, q1) {
  // Compute distance of q1 to plane defined by (p0, p1, q0), normalized by a characteristic length
  const u = p1.clone().sub(p0);
  const v = q0.clone().sub(p0);
  let n = u.clone().cross(v);
  const nLen = n.length();
  const scale = Math.max(u.length(), v.length(), q1.clone().sub(p0).length(), 1e-9);
  if (nLen < 1e-12) {
    // Nearly colinear or degenerate, treat as planar (deviation 0)
    return 0;
  }
  n = n.normalize();
  const d = Math.abs(q1.clone().sub(p0).dot(n));
  return d / scale;
}

export function isQuadPlanarAtCurrentT(block1, edge1, block2, edge2, pairing = 0, options = {}) {
  const tol = options.tol ?? 1e-4;
  const allowCoincidence = options.allowCoincidence ?? true;

  const [a0, a1] = getWorldEdgeEndpoints(block1, edge1);
  const [b0, b1] = getWorldEdgeEndpoints(block2, edge2);

  const p0 = a0;
  const p1 = a1;
  const q0 = pairing === 0 ? b0 : b1;
  const q1 = pairing === 0 ? b1 : b0;

  // Coincidence handling
  if (allowCoincidence) {
    const coincident = areSegmentsCoincident(p0, p1, q0, q1, tol, 1e-6);
    if (coincident) return { planar: true, deviation: 0, coincident: true };
  }

  const dev = planarityDeviation(p0, p1, q0, q1);
  return { planar: dev <= tol, deviation: dev, coincident: false };
}

export function isBridgeFlatForAllT(block1, edge1, block2, edge2, options = {}) {
  const samples = options.samples ?? 31; // inclusive of endpoints
  const tol = options.tol ?? 1e-4;
  const allowCoincidence = options.allowCoincidence ?? true;
  const preferPairing = options.pairing; // optional 0 or 1

  const origT1 = block1.t;
  const origT2 = block2.t;

  let maxDevPair0 = 0;
  let okPair0 = true;
  let coincidentAny0 = false;

  let maxDevPair1 = 0;
  let okPair1 = true;
  let coincidentAny1 = false;

  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    block1.setT(t);
    block2.setT(t);

    const r0 = isQuadPlanarAtCurrentT(block1, edge1, block2, edge2, 0, { tol, allowCoincidence });
    const r1 = isQuadPlanarAtCurrentT(block1, edge1, block2, edge2, 1, { tol, allowCoincidence });

    maxDevPair0 = Math.max(maxDevPair0, r0.deviation);
    maxDevPair1 = Math.max(maxDevPair1, r1.deviation);
    coincidentAny0 = coincidentAny0 || r0.coincident;
    coincidentAny1 = coincidentAny1 || r1.coincident;
    okPair0 = okPair0 && r0.planar;
    okPair1 = okPair1 && r1.planar;

    if (!okPair0 && !okPair1) break;
  }

  // restore original t
  block1.setT(origT1);
  block2.setT(origT2);

  // Apply pairing preference
  if (preferPairing === 0 && okPair0) {
    return { isPlanar: true, pairing: 0, coincidentAtAnyT: coincidentAny0, maxDeviation: maxDevPair0 };
  }
  if (preferPairing === 1 && okPair1) {
    return { isPlanar: true, pairing: 1, coincidentAtAnyT: coincidentAny1, maxDeviation: maxDevPair1 };
  }

  if (okPair0 && (!okPair1 || maxDevPair0 <= maxDevPair1)) {
    return { isPlanar: true, pairing: 0, coincidentAtAnyT: coincidentAny0, maxDeviation: maxDevPair0 };
  }
  if (okPair1) {
    return { isPlanar: true, pairing: 1, coincidentAtAnyT: coincidentAny1, maxDeviation: maxDevPair1 };
  }
  return { isPlanar: false, pairing: null, coincidentAtAnyT: false, maxDeviation: Math.min(maxDevPair0, maxDevPair1) };
}

export function findValidBridgePairing(block1, edge1, block2, edge2, options = {}) {
  return isBridgeFlatForAllT(block1, edge1, block2, edge2, options);
}


