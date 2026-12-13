"""Export the outlines of architectural signs only. Fonts are licensed under the OFL."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
import json,requests
root=Path(__file__).resolve().parents[1]
fontpath=root/'.local/raw/NotoSansSC.ttf'
if not fontpath.is_file():
    try:
        url='https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/'
        text=requests.get(url+'OFL.txt',timeout=10)
        text.raise_for_status()
        font=requests.get(url+'NotoSansSC%5Bwght%5D.ttf',timeout=110)
        font.raise_for_status()
        fontpath.parent.mkdir(exist_ok=True,parents=True)
        fontpath.write_bytes(font.content)
        (root/'public/fonts/sans-OFL.txt').write_text('\n'.join(line.rstrip() for line in text.text.splitlines())+'\n',encoding='utf8')
    except requests.RequestException:fontpath=root/'.local/raw/ZCOOLXiaoWei-Regular.ttf'
tt=TTFont(fontpath)
if 'fvar' in tt:
    from fontTools.varLib.instancer import instantiateVariableFont
    tt=instantiateVariableFont(tt,{'wght':570},inplace=True)
gs=tt.getGlyphSet()
cmap=tt.getBestCmap()
letters='青花街玉溪市红塔区创意文旅化街陶瓷艺术馆聂耳广场公园音乐纪念碑云南李家山铜器博物馆澄江化石地世界自然遗产省通海古城文庙秀山涌金寺明星鱼洞抚仙湖禄充笔架山太阳山华宁碗窑村那诺梯田嶍峨城来薰门'
letters+='聂耳大剧院玉溪市图书馆青少年宫聂耳纪念馆玉溪红塔红塔山云南李家山青铜器博物馆澄江化石地世界自然遗产博物馆云南省自然博物馆古滇青铜文化澄江化石库生命大爆发生命大演化生物多样性玉湖红塔公园创业示范街区合和酒店陶冶千秋来薰门來薰門文明坊大成殿古柏阁魁星阁仙湖新平哀牢山戛洒元江大桥石门峡'
letters+='門禮明文路義關賢域聖今古冠道地天配德邦名樂禮牆宮仞萬寺金湧上天真玄秋千冶陶大嶺埂窯'
letters+='島名下天樓海瀛亭抗浪鱼禄充玉皇阁寒武纪生命起源双塔卢祖庙宝刹'
letters+='隴西世族福迤南古道哀牢山金山原始森林石門峽峨山竹峰大明清代炼铁炉太陽小镇鎮湖畔云南人家厘高桥'
letters+='红河第一湾观景台元江双线特大桥花腰傣平寨那诺梯田华宁象鼻温泉仙湖小篆街落日飞桥'
letters+='绿汁镇百货商店电影院滇铜文化展示馆单身栋让狮凤山低头叫绿汁江让路磨盘山国家森林公园樱花湖'
class Outline(BasePen):
    def __init__(self):
        super().__init__(gs)
        self.paths=[]
    def pair(self,p):
        return [round(a*1000/tt['head'].unitsPerEm) for a in p]
    def _moveTo(self,p):self.paths.append([0,*self.pair(p)])
    def _lineTo(self,p):self.paths[-1]+=[1,*self.pair(p)]
    def _qCurveToOne(self,a,b):self.paths[-1]+=[2,*self.pair(a),*self.pair(b)]
    def _curveToOne(self,a,b,c):self.paths[-1]+=[3,*self.pair(a),*self.pair(b),*self.pair(c)]
glyphs={}
for ch in sorted(set(letters)):
    if ord(ch) not in cmap:print('unavailable',ch);continue
    pen=Outline()
    gs[cmap[ord(ch)]].draw(pen)
    glyphs[ch]=pen.paths
# The steel letters on the arcade roof are much thinner than the street marker.
regular=TTFont(fontpath)
if 'fvar' in regular:
    regular=instantiateVariableFont(regular,{'wght':370},inplace=True)
gs=regular.getGlyphSet()
for ch in '青花街':
    pen=Outline()
    gs[cmap[ord(ch)]].draw(pen)
    glyphs[ch+'-roof']=pen.paths
payload=json.dumps(glyphs,ensure_ascii=False,separators=(',',':'))
(root/'src/world/outlines.json').write_text(payload+'\n',encoding='utf8')
print(fontpath.name,len(glyphs),len(payload))
