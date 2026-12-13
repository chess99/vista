function itinerary(name: string, message: string, stops: string[]) {
  return { name, message, stops }
}
export const trails = [
  itinerary('初见玉溪', '先去抚仙湖听水，进城走过聂耳广场的琴桥，再去青花街和秀山，最后看梯田。', [
    'fuxian',
    'nieer',
    'qinghua',
    'xiushan',
    'nanuo',
  ]),
  itinerary(
    '环抚仙湖',
    '从北岸的花田出发，经禄充和明星鱼洞登上孤山，最后在东岸的小湾村和太阳山小镇看湖。',
    ['fuhai', 'fuxian', 'mingxing', 'gushan', 'xiaowan', 'sunhill'],
  ),
  itinerary('三湖之间', '在抚仙湖看白帆，到星云湖寻找白鹭，再沿杞麓湖岸走进通海老街。', [
    'fuxian',
    'xingyun',
    'qilu',
    'tonghai',
    'xiushan',
  ]),
  itinerary('古海与窑火', '从寒武纪海洋生物走到古滇青铜器，再看青花瓷和华宁陶，最后在温泉边歇脚。', [
    'fossils',
    'lijiashan',
    'qinghua',
    'wanyao',
    'xiangbi',
  ]),
  itinerary('林深听水', '在磨盘山的樱花树下起步，穿过金山和十里河古道，再到石门峡和南恩看水。', [
    'mopan',
    'ailao',
    'caravan',
    'shimen',
    'nanen',
  ]),
  itinerary('红河谷的风', '从陇西世族庄园下到戛洒坝子，沿红河去看第一湾、跨江列车和那诺梯田。', [
    'manor',
    'gasa',
    'honghe',
    'yuanjiang',
    'zhega',
    'nanuo',
  ]),
  itinerary(
    '滇中旧街',
    '从绿汁的矿镇老街出发，沿龙泉长廊走到湖岸，再往峨山逛竹林、古镇和玉溪的陶瓷厂旧址。',
    ['lvzhi', 'longquan', 'bamboo', 'xie', 'qinghua'],
  ),
  itinerary('城里的灯', '从红塔山俯看城区，走过音乐广场和公园，再到青花街与嶍峨古镇逛集市。', [
    'hongta',
    'nieer',
    'park',
    'qinghua',
    'xie',
  ]),
]
