uniform sampler2D image;
uniform float distanceKm;
uniform float flatness;
varying vec2 tex;
varying vec3 n;
varying float depth;
void main(){
  vec3 sampleColor=texture2D(image,tex).rgb;
  vec3 normal=normalize(n);
  float slope=dot(normal, normalize(vec3(-.52,.8,-.68)));
  float luma=dot(sampleColor,vec3(.25,.61,.14));
  // 在低反射、蓝色占优的开阔水面保留湖泊层次。
  float water=(1.-smoothstep(.085,.145,luma))*smoothstep(-.004,.014,sampleColor.b-sampleColor.r)
    *smoothstep(.88,.981,normal.y);
  vec3 outColor=pow(sampleColor,vec3(.76))*vec3(.96,1.06,1.12);
  outColor*=mix(.68,1.37,smoothstep(-.5,1.,slope));
  vec3 lake=mix(vec3(.055,.255,.34),vec3(.09,.395,.46),clamp((tex.y-.62)*3.8,0.,1.));
  outColor=mix(outColor,lake+sampleColor*.23,water*.94);
  float haze=smoothstep(.80,1.58,depth/distanceKm);
  outColor=mix(outColor,vec3(.51,.65,.73),haze*(1.-flatness)*.39);
  vec2 edge=min(tex,1.-tex);
  outColor=mix(vec3(.0588,.122,.1647),outColor,smoothstep(0.,.056,min(edge.x,edge.y)));
  gl_FragColor=vec4(outColor,1.);
}
