import * as THREE from "three";

export function createHmMetalMaterial(hex: string): THREE.MeshPhysicalMaterial {
  const color = new THREE.Color(hex);
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 1,
    roughness: 0.2,
    reflectivity: 1,
    clearcoat: 0.15,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.1,
  });
}