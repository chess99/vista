precision highp float;
varying vec2 vUv;
varying vec3 ground;
varying float lit;
uniform sampler2D albedo;
uniform sampler2D dem;
uniform sampler2D region;
uniform sampler2D farAlbedo;
uniform vec3 sunDir;
uniform vec3 seasons;
uniform vec4 weather;
uniform float orthographic;
uniform vec3 sky;
uniform float scale;
float h(vec2 uv){return texture2D(dem,uv).r;}
void main(){
  vec2 stepX=vec2(.0009756,0.);
  vec3 normal=normalize(vec3(h(vUv-stepX)-h(vUv+stepX),19.53,h(vUv-stepX.yx)-h(vUv+stepX.yx)));
  vec2 wide=(vUv-.5)/2.56+.5;
  float weight=smoothstep(.44,.488,max(abs(vUv.x-.5),abs(vUv.y-.5)));
  vec3 base=mix(texture2D(albedo,vUv).rgb,texture2D(farAlbedo,wide).rgb,weight);
  if(weight>.0){
    vec3 farN=vec3(texture2D(region,wide-stepX).r-texture2D(region,wide+stepX).r,50.,
                   texture2D(region,wide-stepX.yx).r-texture2D(region,wide+stepX.yx).r);
    normal=normalize(mix(normal,normalize(farN),weight));
  }
  float brightness=dot(base,vec3(.2126,.7152,.0722));
  float field=smoothstep(.015,.14,base.g-base.b)*smoothstep(-.045,.01,base.g-base.r);
  float water=smoothstep(.05,.17,base.b-base.r)*(1.-smoothstep(3.,16.,abs(ground.y-1575.)));
  float high=smoothstep(1650.,2800.,ground.y);
  float spring=seasons.x, autumn=seasons.y, winter=seasons.z;
  float light=smoothstep(-.21,.085,sunDir.y);
  float warm=(1.-smoothstep(.02,.36,sunDir.y))*smoothstep(-.15,.04,sunDir.y);
  float cloudy=weather.x;
  float fog=weather.y;
  float s=clamp(.7*spring*high+winter+.37*weather.w,0.,1.);
  vec3 color=mix(vec3(brightness),base,1.16);
  color*=mix(vec3(1.),vec3(.78,1.17,.84),field*spring);
  color=mix(color,vec3(1.44,.87,.39)*brightness,autumn*field);
  color=mix(color,(.41+.5*brightness+.21*normal.y)*vec3(.83,.91,.99),s*smoothstep(.11,.33,brightness+field*.1));
  float shore=smoothstep(1574.,1578.,ground.y);
  vec3 lake=mix(vec3(.024,.43,.48),vec3(.06,.73,.72),shore*.68+brightness*.47);
  color=mix(color,mix(lake,vec3(.69,.82,.9),winter*.94),water);
  float ambient=clamp(.85+dot(normal,normalize(vec3(-.3,1.,-.42)))*.17,.7,1.);
  float direct=max(0.,dot(normal,sunDir))*lit;
  vec3 shade=mix(vec3(.76,.84,.95),vec3(1.),cloudy)*ambient;
  vec3 sun=mix(vec3(1.,.94,.82),vec3(1.,.62,.26),warm);
  vec3 lighted=color*(shade+sun*direct*(.55+.48*warm)*(1.-cloudy));
  lighted+=warm*vec3(.195,.069,.018)*lit;
  lighted=mix(lighted,lighted*.71+vec3(.097,.115,.138),cloudy);
  vec3 dark=color*vec3(.23,.37,.56)+vec3(.035,.056,.102);
  color=mix(dark,lighted,light);
  float dist=length(ground-cameraPosition);
  float mist=smoothstep(scale*.47,scale*1.92,dist);
  color=mix(color,sky,mist*(.2+fog*.64)*(1.-.72*orthographic));
  vec2 border=smoothstep(vec2(.85),vec2(1.),abs(2.*wide-1.));
  color=mix(color,sky,max(border.x,border.y));
  gl_FragColor=vec4(color,1.);
}
