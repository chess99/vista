import type { Destination } from '../world/types'
import type { Zone } from '../world/zone'
import { shoppingStreet } from './sunhill/street'
import { landscape, viewSide } from './sunhill/vista'

export const sunhillTrip:Destination={
  id:'sunhill',name:'太阳山小镇',district:'澄江市',area:'仙湖小篆街与落日飞桥',theme:'人文',
  coord:[102.9652,24.5764],bearing:126,elevation:1827,
  summary:'从抚仙湖东岸往半山走，太阳山小镇的红墙和尖屋顶从树梢间露出来。逛过仙湖小篆街，再去北边的落日飞桥，湖面一路向西展开。',
  taste:['澄江藕粉','藕粉先用少量凉水调匀，再用沸水冲成半透明的糊。撒上红糖、碎花生和芝麻，趁热吃。'],
  spots:[
    {title:'仙湖小篆街',pos:[4.927,56.56],look:[4.167,26.019,33.617],portraitPos:[3.73,58.541],portrait:[7.249,26.764,37.717],note:'这里也曾叫太阳山市集。沿着铺石坡街往前，暗红色的八角塔楼先露出尖顶，转过街角，能看到白墙上的墨绿窗框。'},
    {title:'转角花窗',pos:[3.81,24.617],look:[-8.413,28.47,21.612],portrait:[-7.784,28.221,21.843],note:'木花箱沿着台阶排开，抬头还能看到路灯上悬着的花篮。山墙上的尖顶窗让光线一直照到二楼。'},
    {title:'沿街回望',pos:[2.172,-25.819],look:[-.284,29.091,-6.864],portraitPos:[-.211,-23.361],portrait:[5.417,29.917,-12.142],note:'两边的塔楼一深一浅，拱窗从一层开到檐下。顺着坡向下看，电话亭、遮阳伞和花车沿着街道一一排开。'},
    {title:'圆阶广场',pos:[9.091,-35.347],look:[9.314,31.137,-51.972],portraitPos:[8.499,-30.783],portrait:[8.773,30.781,-49.811],note:'街道尽头，弧形木台阶在两排山墙前围出小广场。两座房子中间立着一条细长的拱窗，顶上覆着橙红色的瓦。'},
    {title:'看湖露台',pos:[30.573,2.977],look:[49.674,24.993,21.713],portraitPos:[28.592,3.369],portrait:[41.52,25.34,11.771],note:'伞下的桌椅朝向抚仙湖。越过玻璃栏板，可以看见坡地上的树梢，远处是湖西岸的山脊。'},
    {title:'落日飞桥',pos:[37.513,62.178],look:[51.363,22.073,66.795],note:'小镇北边的另一处山坡上，白色步桥顺着等高线拐弯。从桥面看出去，晴天傍晚能看见夕阳向抚仙湖西岸落下。'}
  ]
}

export function sunhill(zone:Zone){
  landscape(zone)
  shoppingStreet(zone)
  viewSide(zone)
}
