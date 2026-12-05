import { useThree } from '@react-three/fiber';
import { useLayoutEffect, type RefObject } from 'react';
import * as THREE from 'three';
import { BASE_TILT, CHASSIS } from './units';

const LOOK_AT = new THREE.Vector3(0.35, -0.5, 0.5);
const WIDE_LAYOUT = 1000; // px; below this the hero stacks and the unit sits under the text
const TEXT_GAP = 32; // px between the hero text and the unit
const BLEED = 0.14; // share of the unit allowed past the right edge, like a cropped product shot
const MAX_ZOOM = 1.2;

// The box the chassis fills at rest (without the mouse tilt), for measuring.
// It is the world-aligned box around the turned chassis, so it leaves room
// for the corners to swing when the mouse tilts the unit.
const chassisCorners = (() => {
  const rest = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(BASE_TILT.x, BASE_TILT.y, 0));
  const half = new THREE.Vector3(CHASSIS.w / 2, CHASSIS.h / 2, CHASSIS.d / 2);
  const box = new THREE.Box3(half.clone().negate(), half).applyMatrix4(rest);
  const corners: THREE.Vector3[] = [];
  for (let i = 0; i < 8; i++) {
    corners.push(new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  }
  return corners;
})();

/** Screen box of the chassis as fractions of the canvas (0..1). */
function projectedSpan(camera: THREE.PerspectiveCamera) {
  camera.updateMatrixWorld();
  const span = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  const p = new THREE.Vector3();
  for (const corner of chassisCorners) {
    p.copy(corner).project(camera);
    const x = (p.x + 1) / 2;
    const y = (1 - p.y) / 2;
    span.left = Math.min(span.left, x);
    span.right = Math.max(span.right, x);
    span.top = Math.min(span.top, y);
    span.bottom = Math.max(span.bottom, y);
  }
  return span;
}

/**
 * Places the unit: on wide screens it fills the space right of the hero text
 * (zoomed out if that space is narrow) and lines up with the text's middle;
 * when the hero stacks it is centred and as large as fits.
 */
export function Framing({ textRef }: { textRef: RefObject<HTMLElement | null> }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width: w, height: h } = useThree((s) => s.size);
  const canvas = useThree((s) => s.gl.domElement);

  // three.js cameras are meant to be changed in place; r3f renders the result
  /* oxlint-disable react/immutability */
  useLayoutEffect(() => {
    const fit = () => {
      camera.aspect = w / h;
      camera.zoom = 1;
      camera.clearViewOffset();
      camera.lookAt(LOOK_AT);
      camera.updateProjectionMatrix();
      const text = textRef.current;
      let zoom: number;
      let target: { x: number; y: number }; // where the unit's centre goes, in px
      if (!text || w < WIDE_LAYOUT) {
        const span = projectedSpan(camera);
        zoom = Math.min(1, 0.94 / (span.right - span.left));
        target = { x: w / 2, y: h / 2 };
      } else {
        // the room right of the text, measured from its widest line
        const box = canvas.getBoundingClientRect();
        const textRight = Math.max(...[...text.children].map((c) => c.getBoundingClientRect().right));
        const left = textRight - box.left + TEXT_GAP;
        const textBox = text.getBoundingClientRect();
        const span = projectedSpan(camera);
        zoom = Math.min(MAX_ZOOM, (w - left) / ((span.right - span.left) * w * (1 - BLEED)));
        const width = (span.right - span.left) * w * zoom;
        target = { x: left + width / 2, y: (textBox.top + textBox.bottom) / 2 - box.top };
      }
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
      const fitted = projectedSpan(camera);
      camera.setViewOffset(w, h, ((fitted.left + fitted.right) / 2) * w - target.x, ((fitted.top + fitted.bottom) / 2) * h - target.y, w, h);
      camera.updateProjectionMatrix();
    };
    fit();
    // the text can reflow without the canvas resizing (fonts loading, zoom)
    const observer = new ResizeObserver(fit);
    if (textRef.current) observer.observe(textRef.current);
    return () => observer.disconnect();
  }, [camera, w, h, canvas, textRef]);
  /* oxlint-enable react/immutability */

  return null;
}
