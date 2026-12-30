import { DirectionalLight, Group, HemisphereLight } from 'three';

/** Sun with shadows, plus soft sky fill. Colours come from the environment. */
export class Lighting {
  constructor() {
    this.object = new Group();
    this.object.name = 'Lighting';

    this.fill = new HemisphereLight();

    this.sun = new DirectionalLight();
    this.sun.position.set(13, 23, 1);
    this.sun.target.position.set(0, 0, -22);
    this.sun.shadow.normalBias = 0.03;

    // Shadows cover a long, narrow strip of road, from behind Dara to about 55 m ahead.
    // Turning the shadow camera sideways lines its wide axis up with the road.
    const shadowCamera = this.sun.shadow.camera;
    shadowCamera.up.set(1, 0, 0);
    shadowCamera.left = -26;
    shadowCamera.right = 26;
    shadowCamera.top = 14;
    shadowCamera.bottom = -14;
    shadowCamera.near = 1;
    shadowCamera.far = 65;

    this.object.add(this.fill, this.sun, this.sun.target);
  }

  setAtmosphere({ sun, sunIntensity, fillSky, fillGround, fillIntensity }) {
    this.sun.color.copy(sun);
    this.sun.intensity = sunIntensity;
    this.fill.color.copy(fillSky);
    this.fill.groundColor.copy(fillGround);
    this.fill.intensity = fillIntensity;
  }

  /** `shadowMap` is [width, height], or null to turn shadows off. */
  setQuality({ shadowMap }) {
    this.sun.castShadow = shadowMap !== null;
    const { shadow } = this.sun;
    shadow.map?.dispose(); // Created again at the new size when needed.
    shadow.map = null;
    if (shadowMap) shadow.mapSize.set(...shadowMap);
  }

  dispose() {
    this.sun.dispose();
  }
}
