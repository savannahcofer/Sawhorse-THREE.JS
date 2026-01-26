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

export function makeBlockVector(t, h1, h2, h3, h4, d=0) {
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

export function makeInverseBlockVector(t, minZ1, maxZ1, minZ2, maxZ2, minZ3, maxZ3, minZ4, maxZ4, d=0) {
  const init_t = t;
  const minus_t = 1 - t;

  // Declare all output variables at function scope
  let a1, a2, a3, a4, a5, a6, a7, a8;
  let b1, b2, b3, b4;
  let c1, c2, c3, c4;
  let h1, h2, h3, h4;
  let hh1, hh2, hh3, hh4;


  // for h1
  if (minZ1 < maxZ1) {
    t = init_t;
    h1 = Math.sqrt(Math.abs((maxZ1)**2 - (minZ1)**2));
    hh1 = 0.5 * (1 - (minZ1/maxZ1));
    a1 = [ 1,  1,  maxZ1*(1-2*t*hh1)];
    a5 = [ 1,  1,  maxZ1*(-1+2*t*hh1)];
  } else { // minZ1 > maxZ1
    t = minus_t;
    h1 = Math.sqrt(Math.abs((minZ1)**2 - (maxZ1)**2));
    hh1 = 0.5 * (1 - (maxZ1/minZ1));
    a1 = [ 1,  1,  minZ1*(1-2*t*hh1)];
    a5 = [ 1,  1,  minZ1*(-1+2*t*hh1)];
  }
  c1 = [1-Math.sqrt(Math.abs((2*t*hh1)*(-1+t) - (h1**2)*(t**2))), 1-h1, 0];
  b1 = [1, (1-h1)+Math.sqrt(Math.abs(h1**2*(1-t**2) - 2*t*hh1*(1-t))), 0];

  // for h2
  if (minZ2 < maxZ2) {
    t = init_t;
    h2 = Math.sqrt(Math.abs((maxZ2)**2 - (minZ2)**2));
    hh2 = 0.5 * (1 - (minZ2/maxZ2));
    a2 = [ -1,  1,  maxZ2*(1-2*t*hh2)];
    a6 = [ -1,  1,  maxZ2*(-1+2*t*hh2)];
  } else {
    t = minus_t;
    h2 = Math.sqrt(Math.abs((minZ2)**2 - (maxZ2)**2));
    hh2 = 0.5 * (1 - (maxZ2/minZ2));
    a2 = [ -1,  1,  minZ2*(1-2*t*hh2)];
    a6 = [ -1,  1,  minZ2*(-1+2*t*hh2)];
  }
  c2 = [-1+Math.sqrt(Math.abs((2*t*hh2)*(-1+t) - (h2**2)*(t**2))), 1-h2, 0];
  b2 = [-1, (1-h2)+Math.sqrt(Math.abs(h2**2*(1-t**2) - 2*t*hh2*(1-t))), 0];

  // for h3
  if (minZ3 < maxZ3) {
    t = init_t;
    h3 = Math.sqrt(Math.abs((maxZ3)**2 - (minZ3)**2));
    hh3 = 0.5 * (1 - (minZ3/maxZ3));
    a3 = [ 1, -1,  maxZ3*(1-2*t*hh3)];
    a7 = [ 1, -1, maxZ3*(-1+2*t*hh3)];
  } else {
    t = minus_t;
    h3 = Math.sqrt(Math.abs((minZ3)**2 - (maxZ3)**2));
    hh3 = 0.5 * (1 - (maxZ3/minZ3));
    a3 = [ 1, -1,  minZ3*(1-2*t*hh3)];
    a7 = [ 1, -1, minZ3*(-1+2*t*hh3)];
  }
  c3 = [1-Math.sqrt(Math.abs((2*t*hh3)*(-1+t) - (h3**2)*(t**2))), -1+h3, 0];
  b3 = [1, (-1+h3)-Math.sqrt(Math.abs(h3**2*(1-t**2) - 2*t*hh3*(1-t))), 0];

  // for h4
  if (minZ4 < maxZ4) {
    t = init_t;
    h4 = Math.sqrt(Math.abs((maxZ4)**2 - (minZ4)**2));
    hh4 = 0.5 * (1 - (minZ4/maxZ4));
    a4 = [-1, -1,  maxZ4*(1-2*t*hh4)];
    a8 = [-1, -1, maxZ4*(-1+2*t*hh4)];
  } else {
    t = minus_t;
    h4 = Math.sqrt(Math.abs((minZ4)**2 - (maxZ4)**2));
    hh4 = 0.5 * (1 - (maxZ4/minZ4));
    a4 = [-1, -1,  minZ4*(1-2*t*hh4)];
    a8 = [-1, -1, minZ4*(-1+2*t*hh4)];
  }
  c4 = [-1+Math.sqrt(Math.abs((2*t*hh4)*(-1+t) - (h4**2)*(t**2))), -1+h4, 0];
  b4 = [-1, (-1+h4)-Math.sqrt(Math.abs(h4**2*(1-t**2) - 2*t*hh4*(1-t))), 0];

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

export function createBlockWireframe(vertices, color=0x3366ff, topEdgeColor=null) {
  // If no separate top edge color, use single color for all edges
  if (topEdgeColor === null) {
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

  // Separate top face edges from other edges
  // Top face vertices are 0, 1, 2, 3 - edges where both vertices are in this range
  const topPoints = [];
  const otherPoints = [];
  
  for (let i=0; i<16; ++i) {
    for (let j=i+1; j<16; ++j) {
      if (ADJ[i][j]) {
        const isTopEdge = (i < 4 && j < 4);
        const targetArray = isTopEdge ? topPoints : otherPoints;
        targetArray.push(new THREE.Vector3(...vertices[i]));
        targetArray.push(new THREE.Vector3(...vertices[j]));
      }
    }
  }

  const group = new THREE.Group();
  
  if (otherPoints.length > 0) {
    const otherGeometry = new THREE.BufferGeometry().setFromPoints(otherPoints);
    group.add(new THREE.LineSegments(otherGeometry, new THREE.LineBasicMaterial({ color, linewidth: 2 })));
  }
  
  if (topPoints.length > 0) {
    const topGeometry = new THREE.BufferGeometry().setFromPoints(topPoints);
    group.add(new THREE.LineSegments(topGeometry, new THREE.LineBasicMaterial({ color: topEdgeColor, linewidth: 2 })));
  }
  
  return group;
}

export function createArrow(origin, dir, color) {
  const arrow = new THREE.ArrowHelper(new THREE.Vector3(...dir).normalize(), new THREE.Vector3(...origin), 1.5, color, 0.3, 0.2);
  return arrow;
}

export function createBlockFaces(vertices, color=0x3366ff, opacity=0.5, topFaceOpacity=null) {
  // If topFaceOpacity not specified, use the same opacity for all faces
  if (topFaceOpacity === null) {
    topFaceOpacity = opacity;
  }

  // Define the faces based on the adjacency matrix and vertex indices
  const otherFaces = [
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
    // Bottom face (vertices 5,6,8,7)
    [4, 5, 7, 6],
    // Right face (vertices 5,6,10,9)
    [4, 5, 9, 8],
    [0, 1, 9, 8],
    // Left face (vertices 7,8,12,11)
    [6, 7, 11, 10],
    [2, 3, 11, 10]
  ];

  // Top face (vertices 1,2,4,3)
  const topFace = [0, 1, 3, 2];

  // Helper function to build geometry from face list
  function buildFaceGeometry(faceList) {
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const indices = [];
    let vertexIndex = 0;

    faceList.forEach(face => {
      if (face.length === 3) {
        face.forEach(vertexIdx => {
          positions.push(...vertices[vertexIdx]);
        });
        indices.push(vertexIndex, vertexIndex + 1, vertexIndex + 2);
        vertexIndex += 3;
      } else if (face.length === 4) {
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
    return geometry;
  }

  // If top face has different opacity, create two separate meshes in a group
  if (topFaceOpacity !== opacity) {
    const group = new THREE.Group();

    // Create other faces mesh
    const otherGeometry = buildFaceGeometry(otherFaces);
    const otherMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      side: THREE.DoubleSide
    });
    group.add(new THREE.Mesh(otherGeometry, otherMaterial));

    // Create top face mesh with different opacity
    const topGeometry = buildFaceGeometry([topFace]);
    const topMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: topFaceOpacity < 1,
      opacity: topFaceOpacity,
      side: THREE.DoubleSide
    });
    group.add(new THREE.Mesh(topGeometry, topMaterial));

    return group;
  }

  // Otherwise, create single mesh with all faces
  const allFaces = [...otherFaces, topFace];
  const geometry = buildFaceGeometry(allFaces);

  const material = new THREE.MeshBasicMaterial({
    color: color,
    transparent: true,
    opacity: opacity,
    side: THREE.DoubleSide
  });

  return new THREE.Mesh(geometry, material);
} 