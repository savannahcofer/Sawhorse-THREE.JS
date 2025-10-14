import * as THREE from 'three';
import {
  makeBlockVector,
  getTopCentroid,
  getTopNormal,
  createBlockWireframe,
  createBlockFaces,
  createArrow,
  ADJ,
  getBottomCentroid,
  makeAntiBlockVector
} from './cuboidUtils.js';

// Small helper to create a camera-facing text sprite for vertex labels
function createTextSprite(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '64px monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  const x = canvas.width / 2;
  const y = canvas.height / 2;
  // outline for readability
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, x, y);
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({ map: texture, depthTest: false, depthWrite: false, transparent: true });
  const sprite = new THREE.Sprite(material);
  // world units; tuned for ~2x2x2 sized blocks
  sprite.scale.set(0.35, 0.18, 1);
  return sprite;
}

export class CuboidBlock {
  constructor(params) {
    // Accept both x-suffixed and plain h1..h4 inputs
    this.h1x = params.h1x ?? params.h1 ?? 0.5;
    this.h2x = params.h2x ?? params.h2 ?? 0.5;
    this.h3x = params.h3x ?? params.h3 ?? 0.5;
    this.h4x = params.h4x ?? params.h4 ?? 0.5;
    this.h1y = params.h1y ?? 0.5;
    this.h2y = params.h2y ?? 0.5;
    this.h3y = params.h3y ?? 0.5;
    this.h4y = params.h4y ?? 0.5;
    this.h1z = params.h1z ?? 0.5;
    this.h2z = params.h2z ?? 0.5;
    this.h3z = params.h3z ?? 0.5;
    this.h4z = params.h4z ?? 0.5;
    this.color = params.color ?? 0x3366ff;
    this.position = params.position ?? [0,0,0];
    this.tx = params.tx ?? 0;
    this.ty = params.ty ?? 0;
    this.tz = params.tz ?? 0;
    this.opacity = params.opacity ?? 0.3; // Add opacity parameter
    this.anchored = params.anchored ?? false;
    this.groundLevel = params.groundLevel ?? 0; // Z-coordinate of ground plane (Z-up)
    this.antiblock = params.antiblock ?? false; // default to block (not antiblock)
    this.minZ = params.minZ ?? 0.5;
    this.showArrows = params.showArrows ?? true; // default to showing arrows
    this.children = [];
    this.parent = null;
    this.arrow = null;
    // Initialize geometry based on selected block type
    if (this.antiblock) {
      this.vertices = makeAntiBlockVector(this.tx, this.h1x, this.h2x, this.h3x, this.h4x, 0, this.minZ);
    } else {
      this.vertices = makeBlockVector(
        this.tx,
        this.h1x, this.h2x, this.h3x, this.h4x,
        this.ty,
        this.h1y, this.h2y, this.h3y, this.h4y,
        this.tz,
        this.h1z, this.h2z, this.h3z, this.h4z,
        0
      );
    }
    
    // Create both wireframe and faces
    this.wireframe = createBlockWireframe(this.vertices, this.color);
    this.faces = createBlockFaces(this.vertices, this.color, this.opacity);
    
    // Group them together
    this.mesh = new THREE.Group();
    this.mesh.add(this.wireframe);
    this.mesh.add(this.faces);
    
    this.mesh.position.set(...this.position);

    // Root orientation (Z-up):
    // anchored root: no fixed rotation (we align the bottom face to ground dynamically)
    // non-anchored root: no default rotation in Z-up
    if (!params.parent) {
      if (this.anchored) {
        this.mesh.rotation.set(0, 0, 0);
      }
    }
    
    this.mesh.userData.block = this;
    this.arrow = null;

    // Vertex labels (cuboid-only)
    this.showVertexLabels = params.showVertexLabels ?? true;
    this.labelsGroup = new THREE.Group();
    this.labelsGroup.renderOrder = 10;
    this.vertexLabelSprites = null;
    if (this.showVertexLabels) {
      const labelNames = [
        'a1','a2','a3','a4','a5','a6','a7','a8',
        'b1x','b2x','b3x','b4x',
        'b1y','b2y','b3y','b4y',
        'c1z','c2z','c3z','c4z',
        'c1x', 'c2x', 'c3x', 'c4x',
        'b1z', 'b2z', 'b3z', 'b4z', // driven z vertices
        'c1x', 'c2x', 'c3x', 'c4x',
        'c5y', 'c6y', 'c7y', 'c8y', // passive z vertices
        'c5y', 'c6y', 'c7y', 'c8y',
        'c5z', 'c6z', 'c7z', 'c8z'
      ];
      const count = Math.min(labelNames.length, this.vertices.length);
      this.vertexLabelSprites = [];
      for (let i = 0; i < count; i++) {
        const sprite = createTextSprite(labelNames[i]);
        this.vertexLabelSprites.push(sprite);
        this.labelsGroup.add(sprite);
      }
      this.mesh.add(this.labelsGroup);
    }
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
    this.tx = t;
    this.updateGeometry();
  }

  // Axis-specific setters to drive x/y/z folding independently
  setTx(t) {
    this.tx = t;
    this.updateGeometry();
  }

  setTy(t) {
    this.ty = t;
    this.updateGeometry();
  }

  setTz(t) {
    this.tz = t;
    this.updateGeometry();
  }

  setAllT(t) {
    this.tx = t;
    this.ty = t;
    this.tz = t;
    this.updateGeometry();
  }

  // this is for anchoring the parent block to the ground plane (Z-up)
  anchorToGround(translatedVertices) {
    if (!this.anchored) return;

    // Get bottom face centroid from the translated vertices
    const bottomCentroid = getBottomCentroid(translatedVertices);

    // Calculate the Z offset needed to place bottom face on ground (Z-up)
    const zOffset = this.groundLevel - bottomCentroid[2];

    // Apply the offset to the mesh position
    this.mesh.position.z = this.position[2] + zOffset;
  }

  // this is the function that applies the transformation to all the block
  updateGeometry() {
    // Recompute vertices based on selected block type
    if (this.antiblock) {
      this.vertices = makeAntiBlockVector(this.tx, this.h1x, this.h2x, this.h3x, this.h4x, 0, this.minZ);
    } else {
      this.vertices = makeBlockVector(
        this.tx,
        this.h1x, this.h2x, this.h3x, this.h4x,
        this.ty,
        this.h1y, this.h2y, this.h3y, this.h4y,
        this.tz,
        this.h1z, this.h2z, this.h3z, this.h4z,
        0
      );
    }
    let verts = this.vertices;

    // Root transform (Z-up): keep geometry in local space; adjust rotation+position for anchoring
    if (!this.parent) {
      if (this.anchored) {
        // 1) Align bottom face plane normal to +Z
        const v4 = new THREE.Vector3(...verts[4]);
        const v5 = new THREE.Vector3(...verts[5]);
        const v6 = new THREE.Vector3(...verts[6]);
        const a = v5.clone().sub(v4);
        const b = v6.clone().sub(v4);
        const n = a.clone().cross(b);
        if (n.lengthSq() < 1e-12) n.set(0, 0, 1); // fallback if degenerate
        n.normalize();
        const up = new THREE.Vector3(0, 0, 1);
        const qAlign = new THREE.Quaternion().setFromUnitVectors(n, up);
        this.mesh.quaternion.copy(qAlign);

        // 2) Place the bottom face on the ground plane (z = groundLevel)
        const bc = getBottomCentroid(verts);
        const bcRot = new THREE.Vector3(bc[0], bc[1], bc[2]).applyQuaternion(qAlign);
        // Keep the bottom centroid fixed in world XY while aligning Z to ground
        // World bottom-centroid = mesh.position + bcRot → set mesh.position.xy to cancel bcRot.xy
        this.mesh.position.set(
            this.position[0] - bcRot.x,
            this.position[1] - bcRot.y,
            this.position[2] + (this.groundLevel - bcRot.z)
        );
      } else {
        this.mesh.position.set(this.position[0], this.position[1], this.position[2]);
      }
    }
    
    // Update wireframe
    const points = [];
    const n = Math.min(ADJ.length, verts.length);
    for (let i=0; i<n; ++i) {
      for (let j=i+1; j<n; ++j) {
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
    if (this.showArrows) {
      const cent = getTopCentroid(verts);
      const norm = getTopNormal(verts);
      this.arrow = createArrow(cent, norm, 0xff0000);
      this.mesh.add(this.arrow);
    } else {
      this.arrow = null;
    }

    // Update vertex label positions for all vertices present
    if (this.vertexLabelSprites) {
      const topNormalArr = getTopNormal(verts);
      const topNormal = new THREE.Vector3(topNormalArr[0], topNormalArr[1], topNormalArr[2]);
      if (topNormal.lengthSq() < 1e-12) topNormal.set(0, 0, 1);
      topNormal.normalize();
      const count = Math.min(this.vertexLabelSprites.length, verts.length);
      for (let i = 0; i < count; i++) {
        // Top: indices 0..3, Bottom: 4..7, Mid-plane (b/c): 8..19
        const isTop = (i >= 0 && i <= 3);
        const isBottom = (i >= 4 && i <= 7);
        const isMid = !isTop && !isBottom;
        const base = new THREE.Vector3(verts[i][0], verts[i][1], verts[i][2]);
        const scale = isMid ? 0.06 : 0.08;
        // Offset all labels along +top normal for readability (depthTest:false ensures visibility)
        const v = base.add(topNormal.clone().multiplyScalar(scale));
        this.vertexLabelSprites[i].position.copy(v);
      }
    }

    // If this block has a parent, align this block's bottom face to the parent's top face
    if (this.parent) {
      const parentVerts = this.parent.vertices;
      const childVerts = verts;

      // Build orthonormal frame on parent's top face using vertices 0 (a1), 1 (a2), 3 (a4) (Z-up)
      const p0 = new THREE.Vector3(...parentVerts[0]);
      const p1 = new THREE.Vector3(...parentVerts[1]);
      const p3 = new THREE.Vector3(...parentVerts[3]);
      const pU = p1.clone().sub(p0);
      const pVraw = p3.clone().sub(p0);
      let pW = pU.clone().cross(pVraw);
      if (pU.lengthSq() < 1e-12 || pVraw.lengthSq() < 1e-12 || pW.lengthSq() < 1e-12) {
        // Degenerate case, skip alignment
      } else {
        pU.normalize();
        pW.normalize();
        const pV = pW.clone().cross(pU).normalize();
        const parentBasis = new THREE.Matrix4().makeBasis(pU, pV, pW);
        const qParent = new THREE.Quaternion().setFromRotationMatrix(parentBasis);

        // Build orthonormal frame on child's bottom face using vertices 4 (a5), 5 (a6), 7 (a8) (Z-up)
        const c4 = new THREE.Vector3(...childVerts[4]);
        const c5 = new THREE.Vector3(...childVerts[5]);
        const c7 = new THREE.Vector3(...childVerts[7]);
        const cU = c5.clone().sub(c4);
        const cVraw = c7.clone().sub(c4);
        let cW = cU.clone().cross(cVraw);
        if (cU.lengthSq() >= 1e-12 && cVraw.lengthSq() >= 1e-12 && cW.lengthSq() >= 1e-12) {
          // Flip bottom normal so it faces the parent's top normal direction (Z-up)
          cU.normalize();
          cW.normalize().multiplyScalar(-1);
          const cV = cW.clone().cross(cU).normalize();
          const childBasis = new THREE.Matrix4().makeBasis(cU, cV, cW);
          const qChild = new THREE.Quaternion().setFromRotationMatrix(childBasis);

          // Rotation that maps child's bottom face frame to parent's top face frame
          const qMap = qParent.clone().multiply(qChild.clone().invert());

          // Position: map child's bottom centroid to parent's top centroid in parent local space
          const parentTopC = getTopCentroid(parentVerts);
          const childBottomC = getBottomCentroid(childVerts);
          const childBottomCVec = new THREE.Vector3(childBottomC[0], childBottomC[1], childBottomC[2]).applyQuaternion(qMap);
          const targetPos = new THREE.Vector3(parentTopC[0], parentTopC[1], parentTopC[2]).sub(childBottomCVec);

          // Ensure the child extends away from the parent (not upside down)
          const childTopC = getTopCentroid(childVerts);
          const childTopCVec = new THREE.Vector3(childTopC[0], childTopC[1], childTopC[2]).applyQuaternion(qMap);
          const heightVec = childTopCVec.clone().sub(childBottomCVec); // in parent local frame

          if (heightVec.dot(pW) < 0) {
            // Flip 180° around an in-plane axis to place the child above the parent
            // Rotating around pU (an edge direction in the contact plane) inverts the normal direction
            const qFlip = new THREE.Quaternion().setFromAxisAngle(pU, Math.PI);
            const qMap2 = qFlip.clone().multiply(qMap);
            const childBottomCVec2 = new THREE.Vector3(childBottomC[0], childBottomC[1], childBottomC[2]).applyQuaternion(qMap2);
            const targetPos2 = new THREE.Vector3(parentTopC[0], parentTopC[1], parentTopC[2]).sub(childBottomCVec2);
            this.mesh.quaternion.copy(qMap2);
            this.mesh.position.copy(targetPos2);
          } else {
            this.mesh.quaternion.copy(qMap);
            this.mesh.position.copy(targetPos);
          }
        }
      }
    }
    // finally update each of the children blocks by calling this exact funciton
    this.children.forEach(child => child.updateGeometry());
  }
} 