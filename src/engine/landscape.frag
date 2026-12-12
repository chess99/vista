#version 300 es
precision highp float;
in vec2 uv;
out vec4 finalColor;

uniform sampler2D landscape;
uniform sampler2D regions;
uniform vec4 framing;
uniform vec4 solar; // elevation, relative azimuth, morning, cloud inversion
uniform vec4 climate; // cloud, fog, rain, snow
uniform vec4 season; // spring, autumn, winter, exposure
uniform vec3 lens; // field of view, image aspect, original golden color
uniform float clock;
uniform float original;
uniform float realBase;
uniform vec4 snowLight; // 主峰在画幅内的位置、雪坡下缘、太阳与天际线的角差
uniform vec4 lightBands;
uniform float basis;

float hash(vec2 p) {
  vec3 p3=fract(p.xyx*vec3(.1031,.11369,.13787));
  p3+=dot(p3,p3.yzx+19.19);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p) {
  vec2 a=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),
             mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);
}
float cloudField(vec2 q) {
  return .54*noise(q)+.26*noise(q*2.02+23.)+.13*noise(q*4.12+8.)+.07*noise(q*8.23+9.);
}
float luminance(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 saturation(vec3 c, float s){return mix(vec3(luminance(c)),c,s);}

float precipitation(vec2 p,float t,float scale,float snowy) {
  vec2 q=p*scale;
  q.x+=mix(.23*q.y, .38*sin(t*.72+q.y*.3),snowy);
  q.y-=t*scale*mix(.94,.09,snowy);
  q.y*=mix(.15,1.,snowy);
  vec2 id=floor(q);
  float r=hash(id);
  vec2 n=vec2(hash(id+15.3),hash(id+33.7))-.5;
  vec2 d=fract(q)-.5-n*.72;
  d.y*=mix(.064,1.,snowy);
  float radius=mix(.012,.052,snowy)*(.4+r);
  return (1.-smoothstep(radius*.35,radius*1.4,length(d)))*smoothstep(.53,.83,r);
}

void main() {
  vec2 st=framing.xy+uv*framing.zw;
  vec3 base=texture(landscape,st).rgb;
  if(original>.5){finalColor=vec4(base,1.);return;}
  vec2 mask=texture(regions,st).rg;
  float sky=mask.r;
  float lakeBlur=textureLod(regions,st,3.5).g;
  float wet=smoothstep(.009,.14,base.b-base.r)*smoothstep(.085,.23,base.g);
  float water=lakeBlur*(1.-smoothstep(.045,.18,base.g-base.b))*(.42+.58*wet);
  float light=luminance(base);
  float cloud=climate.x, haze=climate.y, rain=climate.z, snow=climate.w;
  float altitude=solar.x;
  float day=smoothstep(-11.,3.8,altitude);
  float late=smoothstep(-5.,3.,altitude)*(1.-smoothstep(4.,16.,altitude));
  float dusk=(1.-smoothstep(-2.,5.,altitude))*smoothstep(-13.,-3.,altitude);
  float morning=solar.z;
  float peaks=1.-smoothstep(.15,.53,st.y);
  vec2 plane=vec2(st.x*lens.y,st.y);
  float surface=(1.-sky)*(1.-water);
  float seed=hash(floor(plane*2200.));
  vec3 color=base;
  // 夏季金色基调来自主景原本的侧光。其余角度随太阳高度动态着色。
  float herb=smoothstep(.005,.105,base.g-base.b)*smoothstep(-.09,.006,base.g-base.r)
     *smoothstep(.055,.31,light)*surface;
  float spring=season.x*realBase, autumn=season.y*realBase, winter=season.z*realBase;
  vec3 springGreen=vec3(.80,1.16,.90);
  color*=mix(vec3(1.),springGreen,spring*herb);
  vec3 amber=vec3(light*1.54,light*.86,light*.36);
  color=mix(color,amber,autumn*herb*(.7+.3*noise(plane*29.)));
  float frost=clamp(winter+.46*spring+.26*snow*realBase,0.,1.);
  if(frost>.001){
    float snowline=1.-smoothstep(.23,.51,st.y+noise(plane*18.)*.08);
    float rock=light+.14*herb+.095*noise(plane*82.)+seed*.036;
    float cover=smoothstep(.32-.14*winter,.78-.25*winter,rock);
    cover*=mix(snowline,1.,max(winter,snow*.6));
    vec3 powder=vec3(.78,.878,1.)*(.46+.68*light+min(herb,.8)*.21+seed*.026);
    powder+=vec3(.052,.018,0.)*smoothstep(.54,.78,light);
    color=mix(color,saturation(color,.32)*vec3(.76,.84,.98),frost*surface);
    color=mix(color,powder,frost*surface*cover);
    color=mix(color,vec3(.345,.57,.76)*(.51+light*.94+seed*.022),water*winter*.81);
  }
  float warm=late*(1.-cloud*.75);
  vec3 sunlight=mix(vec3(1.037,1.04,1.058),vec3(1.08,1.004,.91),warm);
  color*=sunlight;
  // 晨光从东侧进入山谷，傍晚从山脊西侧退去。山影中的冷暖对比随高度衰减。
  float wash=smoothstep(.22,.74,1.-st.y)*(.58+.42*light);
  vec3 tint=mix(vec3(.052,.002,-.02),vec3(.015,-.011,.044),morning);
  color+=tint*surface*wash*warm;
  color*=1.-morning*warm*.13*(1.-peaks)*surface;
  color+=vec3(-.023,.005,.032)*surface*smoothstep(7.,39.,altitude)*lens.z;
  color+=vec3(.073,.026,-.009)*warm*peaks*(1.-lens.z)*smoothstep(.27,.92,light);
  color+=vec3(-.043,.004,.031)*lens.z*(1.-late)*smoothstep(.4,.85,light);
  // 飞来寺三个焦段共用峰顶和东坡的遮挡角。图像高度仅用于近似雪线在照片内的位置。
  if(basis>.5) {
    float slope=clamp((st.y-snowLight.y)/(snowLight.z-snowLight.y),0.,1.);
    // 把离散坡面对应的遮挡差约束到局部半影，避免把被深谷挡住的一点涂成整条阴影线。
    float detail=clamp((light-luminance(textureLod(landscape,st,4.1).rgb))*2.,-.27,.27);
    float reliefNoise=cloudField(plane*vec2(23.,32.))-.5;
    float reliefSlope=clamp(slope-.22*detail+.18*reliefNoise,0.,1.);
    float upper=mix(snowLight.w,lightBands.x,smoothstep(0.,.4,reliefSlope));
    float lower=mix(lightBands.y,lightBands.z,smoothstep(.62,.86,reliefSlope));
    float gap=mix(upper,max(lower,upper-3.),smoothstep(.38,.9,reliefSlope));
    gap=mix(gap,max(lightBands.w,upper-4.),smoothstep(.88,1.,reliefSlope));
    float topGap=gap-1.55*reliefSlope-1.8*abs(st.x-snowLight.x);
    float exposed=smoothstep(-.65,.73,topGap+detail+.48*reliefNoise);
    float snowfield=smoothstep(.14,.48,light)*surface*(1.-smoothstep(snowLight.z-.03,snowLight.z+.13,st.y));
    float gray=dot(base,vec3(.41,.39,.2));
    vec3 ice=vec3(.89,.963,1.04)*gray;
    if(basis<1.5)ice*=1.14;
    vec3 amberSnow=vec3(1.41,.86,.37)*gray;
    vec3 shadeSnow=ice*vec3(.50,.60,.74);
    float golden=smoothstep(-1.1,.15,snowLight.w)*(1.-smoothstep(2.,12.,solar.x))*(1.-cloud);
    vec3 peaksLit=mix(ice,amberSnow,golden);
    if(basis<1.5)peaksLit=mix(peaksLit,base*vec3(1.10,1.01,.95),golden*.67);
    vec3 relief=mix(shadeSnow,peaksLit,mix(exposed,.77,cloud));
    color=mix(color,relief,snowfield*mix(.63,.99,morning));
  }
  // 云层有独立风速。谷底的空气透视由山体高度和天气共同控制。
  float veil=cloudField(vec2(plane.x*3.7-clock*.011,st.y*8.));
  color*=1.+(veil-.48)*(.048+cloud*.27)*surface;
  vec3 daylightSky=mix(vec3(.175,.425,.68),vec3(.72,.84,.94),smoothstep(-.13,.33,st.y));
  vec3 goldSky=mix(vec3(.27,.48,.68),vec3(1.,.746,.494),smoothstep(-.02,.32,st.y));
  vec3 firmament=mix(daylightSky,goldSky,warm);
  firmament+=morning*vec3(.075,-.024,.086)*(warm+dusk);
  float cirrus=smoothstep(.64,.91,light);
  firmament=mix(firmament,mix(vec3(.998,.998,1.),vec3(1.,.83,.71),warm),cirrus*.81);
  if(basis>.5)firmament=mix(firmament,mix(vec3(.21,.375,.57),vec3(.95,.75,.566),smoothstep(.03,.52,st.y)),warm*.6);
  firmament=mix(mix(firmament,base,basis>0.5?.66:.51),vec3(.68,.72,.75)*(.85+.35*veil),cloud*.87);
  float fogDistance=mix(.81*(1.-smoothstep(.39,.82,st.y)),.29,textureLod(regions,st,5.3).g)+.15*sky;
  color=mix(color,firmament,sky);
  color=mix(color,saturation(color,.5)*vec3(.81,.86,.93),cloud*(1.-sky)*.78);
  float wisps=smoothstep(.24,.78,veil)*(.65+.35*noise(vec2(plane.x*6.-clock*.013,plane.y*14.)));
  float mist=clamp((.055*cloud+haze*(.72+wisps*.61))*fogDistance+wisps*haze*.26,0.,.97);
  color=mix(color,vec3(.784,.824,.854),mist);
  color+=dusk*mix(vec3(.32,.105,.04),vec3(.206,.082,.15),morning)*peaks*(sky+surface*light);
  if(solar.w>.5){
    // 河谷低云有不同的运动速度和遮蔽范围，近处保留山脊与前景。
    float waves=cloudField(plane*vec2(5.5,7.)+clock*vec2(.011,0.));
    float billow=cloudField(plane*vec2(12.,24.)-clock*vec2(.026,.004)+waves);
    float height=(basis>.5?.57:.49)+.22*(waves-.5)+.14*(billow-.5);
    float bank=smoothstep(height-.038,height+.072,st.y)*(1.-smoothstep(.60,.91,st.y+.055*waves));
    float ridge=smoothstep(.06,.21,light+billow*.10);
    vec3 vapor=mix(vec3(.59,.69,.80),vec3(.99,.992,.96),smoothstep(.20,.79,billow+.2*(height-st.y)));
    vapor+=warm*vec3(.065,.012,-.069);
    color=mix(color,vapor,bank*mix(.45,.97,ridge)*(1.-sky));
  }
  // 小波高的水面只改变法线相关的镜面高光，保持海岸线与纹理坐标固定。
  if(water>.001 && season.z<.98){
    vec2 q=plane*vec2(54.,455.);
    float facets=noise(q+clock*vec2(.094,.58))*.56+noise(q*vec2(2.3,1.48)+clock*vec2(-.23,.67))*.44;
    float glint=smoothstep(.77,.96,facets+.026*sin(clock+st.x*37.));
    color+=(vec3(.49,.85,1.)*(facets-.5)*.101+vec3(1.,.95,.81)*glint*.24)
             *water*(1.-winter)*(1.-haze);
  }
  float midnight=1.-smoothstep(-16.,-4.,altitude);
  vec3 darkSky=mix(vec3(.018,.046,.13),vec3(.13,.235,.36),smoothstep(-.05,.35,st.y));
  vec3 twilight=mix(vec3(.102,.193,.35),vec3(.91,.506,.386),smoothstep(-.04,.3,st.y));
  darkSky=mix(darkSky,twilight,dusk*.85);
  vec3 moonlit=vec3(.14,.255,.416)*pow(max(.001,luminance(color)),.85);
  moonlit+=vec3(.035,.046,.066)*(.56+peaks);
  if(sky>.01 && midnight>.01){
    vec2 star=plane*204.;
    vec2 cell=floor(star);
    float b=hash(cell+3.3);
    vec2 pos=fract(star)-.18-vec2(hash(cell+1.),hash(cell+2.))*.64;
    float spark=(1.-smoothstep(.01,.08+.098*b,length(pos)))*smoothstep(.942,.997,b);
    darkSky+=spark*(1.-cloud)*midnight*(.83+.16*sin(clock*.88+cell.x));
    darkSky+=.036*veil;
  }
  vec3 night=mix(moonlit,darkSky,sky)+dusk*vec3(.17,.125,.14)*light;
  color=mix(night,color,day);
  // 太阳在真实方位落在画面范围内且没有被轮廓挡住时，才投射天空光晕。
  float dx=(st.x-.5)*lens.x-solar.y;
  float dy=(.38-st.y)*lens.x/lens.y-altitude;
  float dist=length(vec2(dx,dy));
  float glow=exp(-dist*.041)*.16+exp(-dist*.19)*.9;
  color+=vec3(1.,.78,.46)*glow*sky*(1.-cloud)*day;
  if(rain+snow>.001) {
    float a=precipitation(plane,clock,59.,snow);
    float b=precipitation(plane,clock*1.18,34.,snow);
    float c=precipitation(plane,clock*1.34,17.,snow);
    float particles=(a*.33+b*.57+c*.71)*(snow+rain*.61);
    color=mix(color,vec3(.9,.95,1.),particles*(.5+.48*day));
  }
  color*=exp2(season.w*.56);
  color+=.006*(seed-.5);
  finalColor=vec4(color,1.);
}
