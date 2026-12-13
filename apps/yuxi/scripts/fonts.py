"""Keep a small, self-hosted title subset. Full originals stay in the local cache."""
from pathlib import Path
import requests
from fontTools import subset
from fontTools.ttLib import TTFont
import re

root=Path(__file__).resolve().parents[1]
dest=root/'public/fonts'
dest.mkdir(parents=True,exist_ok=True)
chars='漫游玉溪滇中澄江市红塔区峨山彝族自治县元哈尼傣新平易门通海华宁川哀牢抚仙湖禄充笔架孤村小湾星云湿地青花街聂耳音乐广场杞麓落日太阳化石博物馆秀古城那诺梯田宁州碗窑戛洒花腰傣龙泉镇嶍山路桥江风景区大峡谷云南金茶马道我的旅行手记地图足迹'
for path in (root/'src').rglob('*.ts'):
    # Only headings, place names and shop signs use the two display faces.
    for short in re.findall(r"['\"]([^'\"\n]{1,16})['\"]",path.read_text('utf-8')):
        chars+=''.join(re.findall(r'[\u4e00-\u9fff]',short))
for slug,filename,name in [('mashanzheng','MaShanZheng-Regular.ttf','brush'),('zcoolxiaowei','ZCOOLXiaoWei-Regular.ttf','song')]:
    for f in [filename,'OFL.txt']:
        p=root/'.local/raw'/f if f==filename else dest/(name+'-OFL.txt')
        p.parent.mkdir(parents=True,exist_ok=True)
        if not p.exists():
            resp=requests.get('https://raw.githubusercontent.com/google/fonts/main/ofl/'+slug+'/'+f,timeout=60)
            resp.raise_for_status()
            p.write_bytes(resp.content)
    font=TTFont(root/'.local/raw'/filename,recalcTimestamp=False)
    ops=subset.Options()
    sel=subset.Subsetter(options=ops)
    sel.populate(text=chars+'，。·—《》 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    sel.subset(font)
    font.flavor='woff2'
    font.save(dest/(name+'.woff2'))
    print(name, len(set(chars)),(dest/(name+'.woff2')).stat().st_size)
