import { Frustum, Matrix4, type Box3, type Camera } from "three";

const frustum = new Frustum();
const matrix = new Matrix4();

// Depth test made before drawing: is any part of this box in front of the camera and inside its view?
export function isInSight(box: Box3, camera: Camera): boolean {
  matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  return frustum.setFromProjectionMatrix(matrix).intersectsBox(box);
}
