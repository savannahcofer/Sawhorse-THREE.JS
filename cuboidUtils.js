import * as THREE from 'three';
// blockUtils.js - Helper functions and constants for Sawhorse blocks

export const ADJ = [
  [0,1,1,0,0,0,0,0,1,0,0,0,1,0,0,0], // 0 (a1): 1 (a2), 2 (a3), 8 (b1x), 12 (c1x)
  [1,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0], // 1 (a2): 0 (a1), 3 (a4), 9 (b2x), 13 (c2x)
  [1,0,0,1,0,0,0,0,0,0,1,0,0,0,1,0], // 2 (a3): 0 (a1), 3 (a4), 10 (b3x), 14 (c3x)
  [0,1,1,0,0,0,0,0,0,0,0,1,0,0,0,1], // 3 (a4): 1 (a2), 2 (a3), 11 (b4x), 15 (c4x)
  [0,0,0,0,0,1,1,0,1,0,0,0,1,0,0,0], // 4 (a5): 5 (a6), 6 (a7), 8 (b1x), 12 (c1x)
  [0,0,0,0,1,0,0,1,0,1,0,0,0,1,0,0], // 5 (a6): 4 (a5), 7 (a8), 9 (b2x), 13 (c2x)
  [0,0,0,0,1,0,0,1,0,0,1,0,0,0,1,0], // 6 (a7): 4 (a5), 7 (a8), 10 (b3x), 14 (c3x)
  [0,0,0,0,0,1,1,0,0,0,0,1,0,0,0,1], // 7 (a8): 5 (a6), 6 (a7), 11 (b4x), 15 (c4x)
  [1,0,0,0,1,0,0,0,0,1,0,0,1,0,0,0], // 8 (b1x): 0 (a1), 4 (a5), 9 (b2x), 12 (c1x)
  [0,1,0,0,0,1,0,0,1,0,0,0,0,1,0,0], // 9 (b2x): 1 (a2), 5 (a6), 8 (b1x), 13 (c2x)
  [0,0,1,0,0,0,1,0,0,0,0,1,0,0,1,0], // 10 (b3x): 2 (a3), 6 (a7), 11 (b4x), 14 (c3x)
  [0,0,0,1,0,0,0,1,0,0,1,0,0,0,0,1], // 11 (b4x): 3 (a4), 7 (a8), 10 (b3x), 15 (c4x)
  [1,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0], // 12 (c1x): 0 (a1), 4 (a5), 8 (b1x), 14 (c3x)
  [0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,1], // 13 (c2x): 1 (a2), 5 (a6), 9 (b2x), 15 (c4x)
  [0,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0], // 14 (c3x): 2 (a3), 6 (a7), 10 (b3x), 12 (c1x)
  [0,0,0,1,0,0,0,1,0,0,0,1,0,1,0,0]  // 15 (c4x): 3 (a4), 7 (a8), 11 (b4x), 13 (c2x)
];

export function makeBlockVector(tx, h1x, h2x, h3x, h4x,
                                ty, h1y, h2y, h3y, h4y,
                                tz, h1z, h2z, h3z, h4z, d=0) {
  const hh1x = 1 - Math.sqrt(1 - h1x**2);
  const hh2x = 1 - Math.sqrt(1 - h2x**2);
  const hh3x = 1 - Math.sqrt(1 - h3x**2);
  const hh4x = 1 - Math.sqrt(1 - h4x**2);
  const a1 = [ 1,  1,  1-2*tx*hh1x];
  const a2 = [-1,  1,  1-2*tx*hh2x];
  const a3 = [ 1, -1,  1-2*tx*hh3x];
  const a4 = [-1, -1,  1-2*tx*hh4x];
  const a5 = [ 1,  1, -1+2*tx*hh1x];
  const a6 = [-1,  1, -1+2*tx*hh2x];
  const a7 = [ 1, -1, -1+2*tx*hh3x];
  const a8 = [-1, -1, -1+2*tx*hh4x];
  const c1x = [1-Math.sqrt(Math.abs((2*tx*hh1x)*(-1+tx) - (h1x**2)*(tx**2))), 1-h1x, 0];
  const c2x = [-1+Math.sqrt(Math.abs((2*tx*hh2x)*(-1+tx) - (h2x**2)*(tx**2))), 1-h2x, 0];
  const c3x = [1-Math.sqrt(Math.abs((2*tx*hh3x)*(-1+tx) - (h3x**2)*(tx**2))), -1+h3x, 0];
  const c4x = [-1+Math.sqrt(Math.abs((2*tx*hh4x)*(-1+tx) - (h4x**2)*(tx**2))), -1+h4x, 0];
  const b1x = [1, (1-h1x)+Math.sqrt(h1x**2*(1-tx**2) - 2*tx*hh1x*(1-tx)), 0];
  const b2x = [-1, (1-h2x)+Math.sqrt(h2x**2*(1-tx**2) - 2*tx*hh2x*(1-tx)), 0];
  const b3x = [1, (-1+h3x)-Math.sqrt(h3x**2*(1-tx**2) - 2*tx*hh3x*(1-tx)), 0];
  const b4x = [-1, (-1+h4x)-Math.sqrt(h4x**2*(1-tx**2) - 2*tx*hh4x*(1-tx)), 0];
  const b1y = [(1-h1y)+Math.sqrt(h1y**2*(1-ty**2) - 2*ty*hh1y*(1-ty)), 1, 0];
  const b2y = [(1-h2y)+Math.sqrt(h2y**2*(1-ty**2) - 2*ty*hh2y*(1-ty)), -1, 0];
  const b3y = [(-1+h3y)-Math.sqrt(h3y**2*(1-ty**2) - 2*ty*hh3y*(1-ty)), 1, 0];
  const b4y = [(-1+h4y)-Math.sqrt(h4y**2*(1-ty**2) - 2*ty*hh4y*(1-ty)), -1, 0];
  return [a1,a2,a3,a4,a5,a6,a7,a8,b1x,b2x,b3x,b4x,b1y,b2y,b3y,b4y,
          c1x,c2x,c3x,c4x];
}

export function makeAntiBlockVector(t, h1, h2, h3, h4, d=0, minZ) {
  const maxZ1 = Math.sqrt((minZ)**2 + h1**2);
  const maxZ2 = Math.sqrt((minZ)**2 + h2**2);
  const maxZ3 = Math.sqrt((minZ)**2 + h3**2);
  const maxZ4 = Math.sqrt((minZ)**2 + h4**2);

  const hh1 = 0.5 * (1 - (minZ/maxZ1));
  const hh2 = 0.5 * (1 - (minZ/maxZ2));
  const hh3 = 0.5 * (1 - (minZ/maxZ3));
  const hh4 = 0.5 * (1 - (minZ/maxZ4));
  const a1 = [ 1,  1,  maxZ1*(1-2*t*hh1)];
  const a2 = [-1,  1,  maxZ2*(1-2*t*hh2)];
  const a3 = [ 1, -1,  maxZ3*(1-2*t*hh3)];
  const a4 = [-1, -1,  maxZ4*(1-2*t*hh4)];
  const a5 = [ 1,  1, maxZ1*(-1+2*t*hh1)];
  const a6 = [-1,  1, maxZ2*(-1+2*t*hh2)];
  const a7 = [ 1, -1, maxZ3*(-1+2*t*hh3)];
  const a8 = [-1, -1, maxZ4*(-1+2*t*hh4)];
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

export function getBottomCentroid(vertices) {
  let x=0, y=0, z=0;
  for (let i=4; i<8; ++i) { // Bottom face vertices are indices 4-7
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

export function createBlockFaces(vertices, color=0x3366ff, opacity=0.5) {
  // Define the faces based on the adjacency matrix and vertex indices
  // These face definitions are based on the MATLAB code patterns I found
  const faces = [
    // Front face (vertices 1,3,15,13)
    [0, 2, 14, 12],
    [4, 6, 14, 12],
    [4, 8, 12],
    [0, 8, 12],
    [2, 10, 14],
    [6, 10, 14],
    // Back face (vertices 2,4,16,14)
    [1, 3, 15, 13],
    [5, 7, 15, 13],
    [5, 9, 13],
    [1, 9, 13],
    [3, 11, 15],
    [7, 11, 15],
    // Top face (vertices 1,2,4,3)
    [0, 1, 3, 2],
    // Bottom face (vertices 5,6,8,7)
    [4, 5, 7, 6],
    // Right face (vertices 5,6,10,9)
    [4, 5, 9, 8],
    [0, 1, 9, 8],
    // Left face (vertices 7,8,12,11)
    [6, 7, 11, 10],
    [2, 3, 11, 10]
  ];

  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const indices = [];

  // Create vertices and indices for all faces
  let vertexIndex = 0;
  faces.forEach(face => {
    if (face.length === 3) {
      // Triangle
      face.forEach(vertexIdx => {
        positions.push(...vertices[vertexIdx]);
      });
      indices.push(vertexIndex, vertexIndex + 1, vertexIndex + 2);
      vertexIndex += 3;
    } else if (face.length === 4) {
      // Quad - triangulate into two triangles
      face.forEach(vertexIdx => {
        positions.push(...vertices[vertexIdx]);
      });
      indices.push(vertexIndex, vertexIndex + 1, vertexIndex + 2);
      indices.push(vertexIndex, vertexIndex + 2, vertexIndex + 3);
      vertexIndex += 4;
    }
  });

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const material = new THREE.MeshBasicMaterial({
    color: color,
    transparent: true,
    opacity: opacity,
    side: THREE.DoubleSide
  });

  return new THREE.Mesh(geometry, material);
} 