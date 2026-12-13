import { Group } from 'three'
import type { Destination } from '../world/types'
import type { Zone } from '../world/zone'
import { Builder } from '../world/mesh'
import { cos, sin, type XZ } from '../world/math'

export { fields as gasa } from './villages/gasa'
export const dai:Destination={
  id:'gasa',name:'戛洒',district:'新平县',area:'平寨 · 花腰田间',theme:'人文',
  coord:[101.5632,24.05565],bearing:345,elevation:589,
  summary:'哀牢山下，戛洒镇平寨村的花腰田间，十七栋土掌房围住一片稻田。沿田埂走一圈，能看到竹编、织锦和花腰傣的手工土陶。',
  taste:['戛洒黄牛汤锅','牛肉切成大块，和牛杂一起慢炖。上桌时常配一小碟蘸水，薄荷和香菜带来清香。'],
  spots:[
    {title:'花腰田间',pos:[32.411,9.721],look:[9.632,3.363,-11.391],portrait:[13.391,3.581,-11.814],note:'水稻顺着田埂长成一片片弧线。周围的土掌房以手工土坯砌外墙，灰瓦下面是一道窄檐，二楼阳台缩进墙里。'},
    {title:'田埂上的花腰傣',pos:[5.213,-.614],look:[7.766,2.424,-2.617],portrait:[7.816,2.411,-2.532],note:'田间展示的这身服饰，红短衣配绿袖，胸前和腰间都缀着银饰。扁担两头是小巧的竹编器，腰间层层缠绕的彩带给花腰傣带来了这个名字。'},
    {title:'传习馆',pos:[-19.481,-18.353],look:[-19.16,2.028,-23.786],portraitPos:[-17.776,-16.363],portrait:[-18.726,1.913,-22.148],note:'长条织锦展开后，能看见细密的菱形纹和相间的色带。旁边的陶罐和竹器，也都是平寨的日常用具。'},
    {title:'戛洒汤锅',pos:[4.648,19.879],look:[4.96,2.589,21.981],note:'圆簸箕上围着一圈小碗，正中是热腾腾的牛肉汤锅。先尝原汤，再蘸一点糊辣椒，是戛洒人熟悉的吃法。'}
  ]
}
export { zhega } from './villages/zhega'
export const tropical:Destination={
  id:'zhega',name:'者嘎村',district:'元江县',area:'者嘎水库与傣家老巷',theme:'古镇',
  coord:[102.04816,23.53969],bearing:146,elevation:431,
  summary:'在元江县澧江街道，者嘎水库边的土掌房顺坡层层叠起。巷子从屋檐下穿过，通向树荫里的泉眼和做傣锦的人家。',
  taste:['酸辣芒果','青芒果切片，拌上盐和辣椒，酸脆里透着果香。熟芒果则柔软甜润，是另一种滋味。'],
  spots:[
    {title:'水库看寨',pos:[-1.414,53.629],look:[1.164,4.879,11.983],note:'水库边的平屋顶，从岸边一层层铺到坡上。村里还保留着许多土木结构的老房子，近年新添的砖房也在其中。'},
    {title:'土掌房老巷',pos:[5.36,12.733],look:[4.711,3.751,6.818],note:'窄巷上有一段段石阶。墙脚垒着大小不一的石块，往上是厚厚的土坯，抬头还能看见托住平屋顶的木椽。'},
    {title:'傣锦人家',pos:[-1.227,-2.018],look:[-4.338,4.862,-6.158],portrait:[-3.517,4.839,-5.329],note:'木织机旁晾着织好的花带。者嘎的傣锦和蒙面情歌都由村里人代代传习，村里还设有民族手工艺研发中心。'},
    {title:'树下古泉',pos:[-22.913,-10.96],look:[-24.379,5.48,-16.921],portraitPos:[-24.19,-9.187],portrait:[-24.122,5.288,-16.713],note:'树荫下，泉水从茅草顶的小屋里流出来。门楣上是“千年古泉”四个字，墙脚一道石槽把水引向林间。'}
  ]
}
export { hotSprings as xiangbi } from './villages/xiangbi'
export const springs:Destination={
  id:'xiangbi',name:'象鼻温泉',district:'华宁县',area:'林间汤池',theme:'山野',mist:1.84,
  coord:[102.95392,24.13264],bearing:17,elevation:1743,
  summary:'在华宁县城南边，象鼻温泉的汤池顺着山坡分布。屋顶铺着茅草，树影落在池水里。顺着水声走，能遇到四只扬起长鼻的白象。',
  taste:['华宁香肠','华宁的腌腊香肠切片后蒸熟，瘦肉和油脂交错，常与当地的陶碗一起端上桌。'],
  spots:[
    {title:'象鼻水疗池',pos:[-.84,7.771],look:[-2.177,1.32,.982],portrait:[-3.073,1.363,1.681],note:'长池一边靠着灰墙，另一边朝树林敞开。四只白象坐在池沿，鼻尖喷出的水柱在池面溅起一圈圈白沫。'},
    {title:'旋涡池',pos:[-15.919,.086],look:[-15.929,1.946,-8.661],note:'双层茅檐下，木柱围成一圈。池面中间的水不断打转，木架和枝叶的倒影跟着摇晃。'},
    {title:'林间石径',pos:[7.062,-6.931],look:[9.166,3.089,-17.941],note:'草地上铺着不规则的浅色石板。循着脚下的石板走到台阶边，更高一层的池亭从树梢间露出茅檐。'},
    {title:'叠水泉',pos:[16.582,-1.574],look:[16.832,1.707,-8.331],portrait:[16.772,1.719,-7.416],note:'穿过两边的绿叶，木牌后面是一道薄薄的水帘。泉水从高处沿石壁跌入池子，在落水处铺开一层细密的泡沫。'}
  ]
}

export function butterflies(zone:Zone,center:XZ,n:number,scale=1){
  const {rng:r}=zone
  const variant=['#46c6f3','#ffae24','#eceab3','#be76d4'].map(c=>{
    const w=new Builder()
    w.oval(.078,.015,-.034,.081,.01,.056,'#261e2a','plain',9,4,.137)
    w.oval(.052,.014,.043,.051,.01,.045,'#221d29','plain',9,4,.156)
    w.oval(.068,.02,-.028,.064,.009,.039,c,'plain',9,4)
    w.oval(.045,.021,.036,.038,.009,.036,c,'plain',9,4)
    for(const s of [1,2,3])w.oval(.126-s*.016,.027,-.086+s*.013,.009,.004,.007,'#fff2c7','plain',5,3)
    const part=new Group()
    w.finish(part,zone.sky.get,false)
    return part
  })
  for(let j=0;j<n;j++){
    const model=r.pick(variant)
    const a=model.clone(),b=model.clone()
    const group=new Group()
    group.add(a,b);b.scale.x=-1;zone.group.add(group)
    const x=center[0]+r.range(-6.9,6.7),z=center[1]+r.range(-5.7,5.4),k=r.angle(),h=zone.h(x,z)+r.range(.79,1.82)
    group.scale.setScalar(r.range(.55,1.16)*scale)
    zone.animate.push(t=>{
      const u=t*.733+k
      group.position.set(x+sin(u)*1.9,h+.226*sin(u*2.512)+.086*cos(t*3.9+k),z+.98*cos(u*2))
      group.rotation.y=Math.atan2(-1.9*cos(u),1.96*sin(u*2))
      a.rotation.z=.51+.818*sin(t*26.04+k);b.rotation.z=-a.rotation.z
    })
  }
}
