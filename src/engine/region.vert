uniform float flatness;
varying vec2 tex;
varying vec3 n;
varying float depth;
void main(){
  tex=uv;
  n=normal;
  vec3 p=position;
  p.y*=1.-flatness;
  vec4 view=modelViewMatrix*vec4(p,1.);
  depth=-view.z;
  gl_Position=projectionMatrix*view;
}
