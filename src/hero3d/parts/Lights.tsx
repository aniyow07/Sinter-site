import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useScene } from '../scene';

/** One warm spotlight from the upper left, a cool rim from behind, and soft studio reflections. */
export function Lights() {
  const { lighting } = useScene();
  const { gl, scene } = useThree();
  const target = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    pmrem.dispose();
    // the scene is a three.js object, changed in place by design
    // oxlint-disable-next-line react/immutability
    scene.environment = environment;
    return () => {
      scene.environment = null;
      environment.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    // oxlint-disable-next-line react/immutability
    scene.environmentIntensity = lighting.environment;
  }, [scene, lighting.environment]);

  return (
    <>
      <primitive object={target} />
      <spotLight position={[-3, 13, 4]} target={target} color="#ffe6cc" intensity={lighting.spot}
        distance={40} angle={0.42} penumbra={0.6} decay={1.6}
        castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.01} shadow-radius={5} />
      <directionalLight position={[6, 3, -8]} color="#9fb6ff" intensity={0.5} />
      <ambientLight intensity={lighting.ambient} />
    </>
  );
}
