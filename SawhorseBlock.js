import * as THREE from 'three';
import { makeBlockVector, translateVertices, getTopCentroid, getTopNormal, createBlockWireframe, createBlockFaces, createArrow, ADJ } from './blockUtils.js';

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
    
    // Fix the systematic rotation issue - rotate 90 degrees around X-axis
    // Only apply rotation if this block has no parent (is a root block)
    if (!params.parent) {
      this.mesh.rotation.x = - Math.PI / 2;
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

  updateGeometry() {
    this.vertices = makeBlockVector(this.t, this.h1, this.h2, this.h3, this.h4);
    let verts = this.vertices;
    if (!this.parent) verts = translateVertices(verts, ...this.position);
    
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