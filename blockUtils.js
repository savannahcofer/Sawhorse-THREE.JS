import * as THREE from 'three';
// blockUtils.js - Helper functions and constants for Sawhorse blocks

export const ADJ = [
  [0,1,1,0,0,0,0,0,1,0,0,0,1,0,0,0],
  [1,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0],
  [1,0,0,1,0,0,0,0,0,0,1,0,0,0,1,0],
  [0,1,1,0,0,0,0,0,0,0,0,1,0,0,0,1],
  [0,0,0,0,0,1,1,0,1,0,0,0,1,0,0,0],
  [0,0,0,0,1,0,0,1,0,1,0,0,0,1,0,0],
  [0,0,0,0,1,0,0,1,0,0,1,0,0,0,1,0],
  [0,0,0,0,0,1,1,0,0,0,0,1,0,0,0,1],
  [1,0,0,0,1,0,0,0,0,1,0,0,1,0,0,0],
  [0,1,0,0,0,1,0,0,1,0,0,0,0,1,0,0],
  [0,0,1,0,0,0,1,0,0,0,0,1,0,0,1,0],
  [0,0,0,1,0,0,0,1,0,0,1,0,0,0,0,1],
  [1,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0],
  [0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,1],
  [0,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0],
  [0,0,0,1,0,0,0,1,0,0,0,1,0,1,0,0]
];

export function makeBlockVector(t, h1=0.2, h2=0.2, h3=0.7, h4=0.7, d=0) {
  const hh1 = 1 - Math.sqrt(1 - h1**2);
  const hh2 = 1 - Math.sqrt(1 - h2**2);
  const hh3 = 1 - Math.sqrt(1 - h3**2);
  const hh4 = 1 - Math.sqrt(1 - h4**2);
  const a1 = [ 1,  1,  1-2*t*hh1];
  const a2 = [-1,  1,  1-2*t*hh2];
  const a3 = [ 1, -1,  1-2*t*hh3];
  const a4 = [-1, -1,  1-2*t*hh4];
  const a5 = [ 1,  1, -1+2*t*hh1];
  const a6 = [-1,  1, -1+2*t*hh2];
  const a7 = [ 1, -1, -1+2*t*hh3];
  const a8 = [-1, -1, -1+2*t*hh4];
  const c1 = [1-Math.sqrt(Math.abs((2*t*hh1)*(-1+t) - (h1**2)*(t**2))), 1-h1, 0];
  const c2 = [-1+Math.sqrt(Math.abs((2*t*hh2)*(-1+t) - (h2**2)*(t**2))), 1-h2, 0];
  const c3 = [1-Math.sqrt(Math.abs((2*t*hh3)*(-1+t) - (h3**2)*(t**2))), -1+h3, 0];
  const c4 = [-1+Math.sqrt(Math.abs((2*t*hh4)*(-1+t) - (h4**2)*(t**2))), -1+h4, 0];
  const b1 = [1, (1-h1)+Math.sqrt(h1**2*(1-t**2) - 2*t*hh1*(1-t)), 0];
  const b2 = [-1, (1-h2)+Math.sqrt(h2**2*(1-t**2) - 2*t*hh2*(1-t)), 0];
  const b3 = [1, (-1+h3)-Math.sqrt(h3**2*(1-t**2) - 2*t*hh3*(1-t)), 0];
  const b4 = [-1, (-1+h4)-Math.sqrt(h4**2*(1-t**2) - 2*t*hh4*(1-t)), 0];
  return [a1,a2,a3,a4,a5,a6,a7,a8,b1,b2,b3,b4,c1,c2,c3,c4];
}

export function translateVertices(vertices, x, y, z) {
  return vertices.map(([vx,vy,vz]) => [vx+x, vy+y, vz+z]);
}

export function getTopCentroid(vertices) {
  let x=0, y=0, z=0;
  for (let i=0; i<4; ++i) {
    x += vertices[i][0];
    y += vertices[i][1];
    z += vertices[i][2];
  }
  return [x/4, y/4, z/4];
}

export function getTopNormal(vertices) {
  const v1 = vertices[0], v2 = vertices[1], v3 = vertices[2];
  const a = [v2[0]-v1[0], v2[1]-v1[1], v2[2]-v1[2]];
  const b = [v3[0]-v1[0], v3[1]-v1[1], v3[2]-v1[2]];
  return [
    a[1]*b[2] - a[2]*b[1],
    a[2]*b[0] - a[0]*b[2],
    a[0]*b[1] - a[1]*b[0]
  ];
}

export function createBlockWireframe(vertices, color=0x3366ff) {
  const points = [];
  for (let i=0; i<16; ++i) {
    for (let j=i+1; j<16; ++j) {
      if (ADJ[i][j]) {
        points.push(new THREE.Vector3(...vertices[i]));
        points.push(new THREE.Vector3(...vertices[j]));
      }
    }
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, linewidth: 2 }));
}

export function createArrow(origin, dir, color) {
  const arrow = new THREE.ArrowHelper(new THREE.Vector3(...dir).normalize(), new THREE.Vector3(...origin), 1.5, color, 0.3, 0.2);
  return arrow;
} 