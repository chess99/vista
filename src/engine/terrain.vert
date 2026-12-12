precision highp float;
varying vec2 vUv;
varying vec3 ground;
varying float lit;
uniform vec4 dimensions;
uniform sampler2D dem;
uniform sampler2D region;
uniform vec3 sunDir;
void main() {
  ground = position;
  vUv = position.xz/dimensions.x + 0.5;
  // 沿太阳方向查询 DEM 遮挡。近处密采样、远处按几何级数增加步长。
  vec2 dir=normalize(sunDir.xz);
  float slope=sunDir.y/max(length(sunDir.xz),.001);
  float d=max(22.,1.5*dimensions.x/dimensions.z);
  float obstruction=-1.;
  if(sunDir.y>0.){
    for(int i=0;i<25;i++){
      vec2 samplePoint=vUv+dir*d/dimensions.x;
      float h=any(greaterThan(abs(samplePoint-.5),vec2(.5))) ?
       texture2D(region,(samplePoint-.5)/dimensions.y+.5).r : texture2D(dem,samplePoint).r;
      obstruction=max(obstruction,(h-ground.y-5.)/d);
      d*=1.275;
    }
  }
  lit=smoothstep(-.04,.035,slope-obstruction)*smoothstep(-.015,.035,sunDir.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}
