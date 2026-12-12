declare module '@mapbox/martini' {
  export default class Martini {
    constructor(size: number)
    createTile(terrain: Float32Array): {
      getMesh(tolerance: number): { vertices: Uint16Array; triangles: Uint32Array }
    }
  }
}
