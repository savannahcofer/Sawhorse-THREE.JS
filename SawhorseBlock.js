import * as THREE from 'three';
import { makeBlockVector, getTopCentroid, getTopNormal, createBlockWireframe, createBlockFaces, createArrow, ADJ, getBottomCentroid } from './blockUtils.js';

export class SawhorseBlock {
  constructor(params) {
    this.h1 = params.h1 ?? 0.2;
    this.h2 = params.h2 ?? 0.2;
    this.h3 = params.h3 ?? 0.7;
    this.h4 = params.h4 ?? 0.7;
    this.color = params.color ?? 0x3366ff;
    this.position = params.position ?? [0,0,0];
    this.t = params.t ?? 0;
    this.opacity = params.opacity ?? 0.5; // Add opacity parameter
    this.anchored = params.anchored ?? false;
    this.groundLevel = params.groundLevel ?? 0; // Y-coordinate of ground plane
    this.children = [];
    this.parent = null;
    this.arrow = null;
    this.vertices = makeBlockVector(this.t, this.h1, this.h2, this.h3, this.h4);
    
    // Create both wireframe and faces
    this.wireframe = createBlockWireframe(this.vertices, this.color);
    this.faces = createBlockFaces(this.vertices, this.color, this.opacity);
    
    // Group them together
    this.mesh = new THREE.Group();
    this.mesh.add(this.wireframe);
    this.mesh.add(this.faces);
    
    this.mesh.position.set(...this.position);

    // Root orientation:
    // anchored root: no fixed rotation (we align the bottom face to ground dynamically)
    // non-anchored root: fix systematic rotation by -90° around X
    if (!params.parent) {
      if (this.anchored) {
        this.mesh.rotation.set(0, 0, 0);
      }
    }
    
    this.mesh.userData.block = this;
    this.arrow = null;
  }

  addToScene(scene) {
    scene.add(this.mesh);
    if (this.arrow) scene.add(this.arrow);
    this.children.forEach(child => child.addToScene(this.mesh));
  }

  addChild(childBlock) {
    this.children.push(childBlock);
    childBlock.parent = this;
    this.mesh.add(childBlock.mesh);
    if (childBlock.arrow) this.mesh.add(childBlock.arrow);
  }

  setPosition(x, y, z) {
    this.mesh.position.set(x, y, z);
  }

  setT(t) {
    this.t = t;
    this.updateGeometry();
  }

  // this is for anchoring the parent block to the ground plane
  anchorToGround(translatedVertices) {
    if (!this.anchored) return;

    // Get bottom face centroid from the translated vertices
    const bottomCentroid = getBottomCentroid(translatedVertices);

    // Calculate the Y offset needed to place bottom face on ground
    const yOffset = this.groundLevel - bottomCentroid[1];

    // Apply the offset to the mesh position
    this.mesh.position.y = this.position[1] + yOffset;
  }

  // this is the function that applies the transformation to all the block
  updateGeometry() {
    this.vertices = makeBlockVector(this.t, this.h1, this.h2, this.h3, this.h4);
    let verts = this.vertices;

    // Root transform: keep geometry in local space; adjust rotation+position for anchoring
    if (!this.parent) {
      if (this.anchored) {
        // 1) Align bottom face plane normal to +Y
        const v4 = new THREE.Vector3(...verts[4]);
        const v5 = new THREE.Vector3(...verts[5]);
        const v6 = new THREE.Vector3(...verts[6]);
        const a = v5.clone().sub(v4);
        const b = v6.clone().sub(v4);
        const n = a.clone().cross(b);
        if (n.lengthSq() < 1e-12) n.set(0, 1, 0); // fallback if degenerate
        n.normalize();
        const up = new THREE.Vector3(0, 1, 0);
        const qAlign = new THREE.Quaternion().setFromUnitVectors(n, up);
        this.mesh.quaternion.copy(qAlign);

        // 2) Place the bottom face on the ground plane
        const bc = getBottomCentroid(verts);
        const bcRot = new THREE.Vector3(bc[0], bc[1], bc[2]).applyQuaternion(qAlign);
        this.mesh.position.set(
            this.position[0],
            this.position[1] + (this.groundLevel - bcRot.y),
            this.position[2]
        );
      } else {
        this.mesh.position.set(this.position[0], this.position[1], this.position[2]);
      }
    }
    
    // Update wireframe
    const points = [];
    for (let i=0; i<16; ++i) {
      for (let j=i+1; j<16; ++j) {
        if (ADJ[i][j]) {
          points.push(new THREE.Vector3(...verts[i]));
          points.push(new THREE.Vector3(...verts[j]));
        }
      }
    }
    this.wireframe.geometry.setFromPoints(points);
    
    // Update faces
    this.mesh.remove(this.faces);
    this.faces = createBlockFaces(verts, this.color, this.opacity);
    this.mesh.add(this.faces);
    
    if (this.arrow) this.mesh.remove(this.arrow);
    const cent = getTopCentroid(verts);
    const norm = getTopNormal(verts);
    this.arrow = createArrow(cent, norm, 0xff0000);
    this.mesh.add(this.arrow);
    
    this.children.forEach(child => child.updateGeometry());
  }
} 