"""Reassemble a browser snapshot in Blender with editable, packed PBR materials and camera markers."""
import sys,json,math
from pathlib import Path
from math import pi,sin,cos
import bpy
from mathutils import Vector

root=Path(__file__).resolve().parents[1]
args=sys.argv[sys.argv.index('--')+1:]
key=args[0]
cache=root/'.local/scenes'
dest=root/'.local'/'blender-tuning' if '--draft' in args else root/'outputs'
if '--stage' in args:dest=root/'.local'/'assembled'
(dest/'Blender').mkdir(exist_ok=True,parents=True)
info=json.loads((cache/f'{key}.json').read_text('utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
prefs=bpy.context.preferences
prefs.filepaths.save_version=1
bpy.ops.import_scene.gltf(filepath=str(cache/f'{key}.glb'),import_pack_images=True,merge_vertices=False)
sc=bpy.context.scene
sc.name='玉溪 · '+info['name']
sc.unit_settings.system='METRIC'
sc.render.engine='CYCLES'
sc.render.resolution_x=1600
sc.render.resolution_y=1000
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.render.fps=24
sc.render.use_persistent_data=False
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=.34
sc.cycles.samples=32
sc.cycles.preview_samples=8
sc.cycles.max_bounces=6
sc.cycles.diffuse_bounces=2
sc.cycles.transmission_bounces=4
sc.cycles.transparent_max_bounces=52
sc.cycles.use_denoising=True
sc.cycles.use_adaptive_sampling=True
sc.cycles.adaptive_threshold=.057
sc.render.film_transparent=False

def vec(p):return Vector((p[0],-p[2],p[1]))
def node(tree,kind,x,y,label=''):
    n=tree.nodes.new(kind)
    n.location=(x,y)
    if label:n.label=label
    return n
def connect(tree,output,target):
    if isinstance(output,(int,float,tuple)):target.default_value=output
    else:tree.links.new(output,target)
def math_node(t,f,a,b,x,y):
    n=node(t,'ShaderNodeMath',x,y);n.operation=f
    connect(t,a,n.inputs[0])
    if b is not None:connect(t,b,n.inputs[1])
    return n.outputs[0]
def mixer(t,factor,a,b,x,y,label,mode='MIX'):
    n=node(t,'ShaderNodeMixRGB',x,y,label)
    n.blend_type=mode
    for out,inp in zip((factor,a,b),n.inputs):connect(t,out,inp)
    return n.outputs[0]
def image_data(name):
    p=str(root/'public/materials'/(name+'.webp'))
    img=bpy.data.images.load(p,check_existing=True)
    if not img.packed_file:img.pack()
    return img
def image(t,name,uv,x,y):
    n=node(t,'ShaderNodeTexImage',x,y,name);n.image=image_data(name)
    connect(t,uv,n.inputs[0])
    return n.outputs['Color']
def input_of(bsdf,k):
    if bsdf.inputs[k].is_linked:return bsdf.inputs[k].links[0].from_socket
    return tuple(bsdf.inputs[k].default_value)

def world():
    w=bpy.data.worlds.new(info['name']+' · 日光')
    sc.world=w
    tree=w.node_tree
    if not tree:
        w.use_nodes=True;tree=w.node_tree
    tree.nodes.clear()
    out=node(tree,'ShaderNodeOutputWorld',1180,240)
    light=node(tree,'ShaderNodeBackground',960,260)
    light.inputs['Strength'].default_value=.865
    p=node(tree,'ShaderNodeTexCoord',-890,260).outputs['Generated']
    axes=node(tree,'ShaderNodeSeparateXYZ',-673,200);connect(tree,p,axes.inputs[0])
    a=math_node(tree,'ARCTAN2',axes.outputs[0],axes.outputs[1],-463,350)
    a=math_node(tree,'MULTIPLY',a,.5/pi,-261,350)
    a=math_node(tree,'ADD',a,.594,-45,350)
    h=math_node(tree,'MAXIMUM',axes.outputs[2],.056,-463,30)
    h=math_node(tree,'ARCSINE',h,None,-261,30)
    h=math_node(tree,'MULTIPLY',h,2/pi,-45,30)
    uv=node(tree,'ShaderNodeCombineXYZ',175,246)
    connect(tree,a,uv.inputs[0]);connect(tree,h,uv.inputs[1])
    clouds=image(tree,'blue',uv.outputs[0],380,280)
    tint=mixer(tree,1,clouds,(.69,1.02,1.27,1),735,270,'晴昼','MULTIPLY')
    # When the viewpoint overlooks a valley or lake the sky map stops at the
    # horizon. Feather its bottom edge into haze, including in reflections.
    if key in {'sunhill','nanuo','fuxian'}:
        haze=node(tree,'ShaderNodeMapRange',510,-216,'地平线雾带')
        haze.interpolation_type='SMOOTHERSTEP'
        connect(tree,axes.outputs[2],haze.inputs[0]);connect(tree,0.,haze.inputs[1]);connect(tree,.156,haze.inputs[2])
        tint=mixer(tree,haze.outputs[0],(.517,.703,.88,1),tint,976,117,'远空')
        light.location.x=1192;out.location.x=1420
    connect(tree,tint,light.inputs[0]);connect(tree,light.outputs[0],out.inputs['Surface'])
    return w

batches={}
def collection(name):
    if name not in batches:
        group=bpy.data.collections.new(name)
        sc.collection.children.link(group);batches[name]=group
    return batches[name]
def move(obj,category):
    for old in list(obj.users_collection):old.objects.unlink(obj)
    collection(category).objects.link(obj)

world()
for i,point in enumerate(info.get('lights',[])):
    light=bpy.data.lights.new(f'展厅灯 {i+1}','POINT')
    light.energy=point['power']*4*pi
    light.color=point['color']
    light.shadow_soft_size=.61
    obj=bpy.data.objects.new(light.name,light)
    collection('日光与机位').objects.link(obj)
    obj.location=vec(point['pos'])
sun_data=bpy.data.lights.new('午后太阳','SUN')
sun_data.energy=3.39
sun_data.angle=.078
sun_data.color=(1,.892,.747)
sun=bpy.data.objects.new('午后太阳',sun_data)
sun.location=vec(info['sun'])*58
sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
collection('日光与机位').objects.link(sun)
fill=bpy.data.lights.new('柔光反射板','AREA')
fill.shape='DISK';fill.size=14
fill.energy=1970;fill.color=(.844,.938,1.0)
soft=bpy.data.objects.new('柔光反射板',fill)
first=info['cameras'][0]
origin=vec((first['x'],first['y'],first['z']))
soft.location=origin+Vector((1.6,1.4,9.4))
soft.rotation_euler=Vector((sin(first['yaw']),cos(first['yaw']),-.68)).to_track_quat('-Z','Y').to_euler()
collection('日光与机位').objects.link(soft)
textures={'bark':.044,'brick':.206,'cedar':.167,'earth':.098,'gravel':.375,'meadow':.24,'pavers':.144,
 'plaster':.253,'rock':.072,'sand':.181,'slate':.103,'straw':.086,'tiles':.115,'walls':.052,'wood':.082}
leaves={'crown','blade','fern','drape','pine','bamboo','palm','reed','spike','petal','frond','smallLeaf','zhuLeaves','lvIvy','lvLeaf','lvFlower'}
exposed={'greenStone','blackCliff','oxide','slatePath','oak','mossyOak'}
surface={'masonry','flagstone','metalRoof','tileRoof','terracotta','timber','red-stone','lvBrick','longxiAshlar','adobe'}
lights={'festoon':1.11,'ceilingLamp':2.91,'edgeLight':1.38,'lantern':1.24,'cabinet-top':1.43,'displayCase':.76,'azure-reveal':.56}
# Dense evergreen crowns and exhibit haze differ from the open lakeshore.
if key in {'ailao','bamboo','caravan','shimen'}:
    sun_data.energy=4.06
    sc.view_settings.exposure=.61
    fill.energy=1306
# Skylight reaching sheltered paths, reflected by the pool and the cliff faces.
def bounce(location,power,radius,hue):
    lamp=bpy.data.lights.new('漫反射补光','POINT')
    lamp.energy=power;lamp.shadow_soft_size=radius;lamp.color=hue
    lamp.specular_factor=.21
    obj=bpy.data.objects.new(lamp.name,lamp)
    obj.location=vec(location)
    collection('日光与机位').objects.link(obj)
if key=='shimen':
    for x,y,z in [(0,8.1,37),(1,7.6,27),(1,8.5,16),(0,9,5),(.25,9.3,-7),(-.5,10,-18),
                  (-1,10,-30),(-1,11,-42),(0,13,-53),(0,16,-63)]:
        bounce((x,y,z),1070,2.45,(.82,.935,1.))
if key=='xiangbi':
    for x,y,z in [(-.66,2.94,4.83),(.65,3.08,-.06),(-.41,2.93,-4.87),(-15.84,2.73,-8.36),(16.81,2.74,-8.94)]:
        bounce((x,y,z),238,1.25,(1.,.94,.82))
# Indirect light under trees and covered arcades. Locations follow the
# architectural openings, so the same lighting remains in every camera.
shade=(.798,.924,1.)
clay=(1.,.818,.637)
for pos,watts,radius,hue in {
    'qinghua': [((-11.8,3.89,14.6),352,1.55,clay),((-17.3,4.24,10.1),481,1.85,clay),
                ((-7.7,4.74,9.8),322,2.05,clay),((-16.8,4.4,18.2),340,1.66,clay)],
    'mingxing': [((-3.85,4.52,22.86),365,1.56,shade),((-6.21,4.75,27.75),394,1.7,shade)],
    'fuxian': [((2.29,4.9,52.65),305,1.74,shade),((-30.18,6.7,7.58),196,1.64,clay)],
    'ailao': [((.3,5.7,26.21),331,2.5,shade),((3.76,5.66,13.9),364,2.28,shade),
              ((-2.63,6.84,.12),264,2.48,shade),((3.4,9.18,-19.1),208,1.8,shade)],
    'caravan': [((29.65,10.32,18.12),296,2.35,shade),((37.51,5.5,-16.25),220,2.13,shade),
                ((7.2,5.9,-22.1),211,1.94,clay),((-7.71,6.65,-35.8),434,2.35,shade),
                ((-25.89,6.54,-29.2),401,2.35,shade),((-28.7,6.48,-15.77),430,2.3,shade)],
    'xie': [((-20.1,3.13,-3.61),205,1.08,clay)],
    'gasa': [((-19.18,3.21,-20.8),129,1.04,clay)],
    'wanyao': [((-2.85,3.19,6.62),237,1.17,clay),((-3.6,3.64,-17.1),128,1.1,clay)],
    'zhega': [((5.22,5.21,9.25),230,1.58,clay),((-23.84,7.49,-12.67),143,1.5,shade)],
    'manor': [((.34,9.22,-26.45),832,2.64,shade),((.17,10.33,-32.7),696,2.39,clay),
              ((-20.72,9.22,-24.26),519,2.14,shade)],
    'xiushan': [((.35,32.32,27.94),65,.71,clay),((17.68,18.5,-13.3),1073,2.97,shade),
                ((17.52,21.5,-9.7),694,2.64,clay)],
    'tonghai': [((0,11.45,-40),1285,3.81,clay)],
    'longquan': [((-11.25,5.53,-4.44),90,.87,clay),((-11.87,5.51,-9.17),73,.94,clay)]
}.get(key,[]):bounce(pos,watts,radius,hue)
if key=='gasa':sc.cycles.transparent_max_bounces=152
if key in {'lijiashan','fossils'}:
    fill.energy=1023
titles={'waterside':'重檐水亭','fishingBoat':'木篷渔船','plain':'彩绘构件','wood':'木构与栈道','bark':'树干与绳柱',
 'walls':'石砌基座','brick':'砖石','plaster':'粉墙','rock':'湖岸石','pavers':'铺地','slate':'青石','tiles':'屋瓦',
 'terrain':'近景地貌','crown':'阔叶','pine':'松针','drape':'垂柳','blade':'草叶','fern':'蕨叶','petal':'繁花',
 'spike':'草花','reed':'芦苇','oxTable':'牛虎铜案','anomalocaris':'奇虾','model':'彩绘雕饰','verdigris':'铜绿',
 'traveler':'游客','vendor':'摊贩','artisan':'匠人','bamboo':'竹叶','palm':'棕榈','glaze':'陶釉','porcelain':'青花','brocade':'织纹'}
titles.update({
 'glass':'深色窗面','glazing':'透光玻璃','steel':'金属框架','facade':'街坊窗墙','masonry':'清水砖','terracotta':'陶砖铺地',
 'tileRoof':'筒瓦','metalRoof':'金属屋盖','timber':'木饰面','flagstone':'石板','festoon':'球灯','lantern':'灯笼','ceilingLamp':'照明灯具',
 'edgeLight':'轮廓灯带','displayCase':'展示背光','greenStone':'苔石','blackCliff':'湿岩','mossyOak':'附苔树干','oak':'林木',
 'oxide':'层石','frond':'羽状蕨叶','smallLeaf':'枝梢','slatePath':'拼石步道','warm-spring':'泉水','jets':'象鼻水柱','slate':'板岩',
 'archive-polish':'展馆地面','cabinet-glass':'展柜玻璃','cabinet-shadow':'展柜内衬','cabinet-top':'展柜灯','gallery-white':'展墙',
 'hillside-pool':'山地水池','spring-water':'山泉','zhuLeaves':'竹梢','zhuCulm':'竹竿','ribbon':'飘带','xiushanWindow':'月窗',
 'lvIvy':'攀藤','lvMural':'墙画','lvBrick':'矿镇砖墙','lvFlower':'凤凰花','longxiFrame':'庄园门窗','manorSilk':'织物',
 'engraved-gold':'金字','red-stone':'赭红塔身','terrain':'近景地貌','斜岩水膜':'南恩瀑流','镜田':'蓄水梯田'
})

def bump_from(t,source,bs,strength,distance,x=-245,y=-147):
    bump=node(t,'ShaderNodeBump',x,y,'表面高差')
    bump.inputs['Strength'].default_value=strength
    bump.inputs['Distance'].default_value=distance
    connect(t,source,bump.inputs['Height'])
    connect(t,bump.outputs['Normal'],bs.inputs['Normal'])

def component(t,source,i,x,y):
    n=node(t,'ShaderNodeSeparateXYZ',x,y)
    connect(t,source,n.inputs[0]);return n.outputs[i]

def emit_bsdf(t,bs,amount):
    base=input_of(bs,'Base Color')
    connect(t,base,bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value=amount

def scaled(t,value,scale,x,y):
    n=node(t,'ShaderNodeVectorMath',x,y)
    n.operation='SCALE';connect(t,value,n.inputs[0]);n.inputs['Scale'].default_value=scale
    return n.outputs[0]

def wet_slab(t,bs,kind):
    base=input_of(bs,'Base Color')
    uv=node(t,'ShaderNodeTexCoord',-1378,-392)
    src='bark' if kind in {'oak','mossyOak'} else 'rock'
    im=node(t,'ShaderNodeTexImage',-1113,-61,'岩石与树皮')
    im.image=image_data(src)
    if src=='rock':
        coords=scaled(t,uv.outputs['Object'],.413,-1303,-82)
        im.projection='BOX';im.projection_blend=.24
        connect(t,coords,im.inputs['Vector'])
    else:connect(t,uv.outputs['UV'],im.inputs['Vector'])
    lum=node(t,'ShaderNodeRGBToBW',-827,-27)
    connect(t,im.outputs['Color'],lum.inputs['Color'])
    lining=math_node(t,'MULTIPLY',lum.outputs[0],1/textures[src],-601,-25)
    stone=mixer(t,.58,base,lining,-400,373,'岩纹','MULTIPLY')
    if kind in {'mossyOak','greenStone','oak'} and not (key=='lijiashan' and kind=='oak'):
        spores=node(t,'ShaderNodeTexNoise',-1095,-481,'附生苔藓')
        spores.inputs['Scale'].default_value=2.146
        spores.inputs['Detail'].default_value=5
        spores.inputs['Roughness'].default_value=.686
        connect(t,uv.outputs['Object'],spores.inputs['Vector'])
        geo=node(t,'ShaderNodeNewGeometry',-1306,-911)
        top=component(t,geo.outputs['Normal'],2,-1052,-809)
        v=math_node(t,'MULTIPLY',top,.127,-862,-861)
        f=math_node(t,'ADD',spores.outputs['Fac'],v,-634,-638)
        coverage=node(t,'ShaderNodeMapRange',-398,-558,'积苔范围')
        coverage.inputs['From Min'].default_value=.391 if kind!='oak' else .577
        coverage.inputs['From Max'].default_value=.684
        coverage.inputs['To Max'].default_value=.783 if kind!='oak' else .449
        connect(t,f,coverage.inputs['Value'])
        tuft=mixer(t,.721,(.147,.211,.032,1),lining,-351,1,'湿苔','MULTIPLY')
        stone=mixer(t,coverage.outputs[0],stone,tuft,-102,181,'阴湿苔斑')
    connect(t,stone,bs.inputs['Base Color'])
    bump_from(t,lining,bs,.276,.052,-171,-194)
    bs.inputs['Roughness'].default_value=.376 if kind=='blackCliff' else .752

def windows(t,bs):
    base=input_of(bs,'Base Color')
    n=node(t,'ShaderNodeTexCoord',-1307,-31)
    sep=node(t,'ShaderNodeSeparateXYZ',-1128,-28)
    connect(t,n.outputs['Object'],sep.inputs[0])
    u=math_node(t,'MULTIPLY',sep.outputs[1],.57,-970,-16)
    u=math_node(t,'ADD',sep.outputs[0],u,-821,-11)
    def panel(q,f,y):
        a=math_node(t,'MULTIPLY',q,f,-672,y)
        a=math_node(t,'FRACT',a,None,-492,y)
        a=math_node(t,'SUBTRACT',a,.5,-308,y)
        a=math_node(t,'ABSOLUTE',a,None,-122,y)
        return math_node(t,'LESS_THAN',a,.307,39,y)
    x=panel(u,.83,-9);y=panel(sep.outputs[2],.623,-238)
    win=math_node(t,'MULTIPLY',x,y,218,-77)
    g=node(t,'ShaderNodeNewGeometry',-903,-624)
    vertical=component(t,g.outputs['Normal'],2,-697,-641)
    upright=math_node(t,'ABSOLUTE',vertical,None,-491,-628)
    wall=math_node(t,'LESS_THAN',upright,.38,-306,-574)
    mask=math_node(t,'MULTIPLY',win,wall,394,-165)
    out=mixer(t,mask,base,(.059,.107,.147,1),617,214,'窗洞')
    connect(t,out,bs.inputs['Base Color']);bs.location=(861,292)
    for n in t.nodes:
        if n.type=='OUTPUT_MATERIAL':n.location=(1160,267)

seen=set()
for obj in list(sc.objects):
    if obj.type!='MESH':
        if obj.type=='EMPTY':
            for child in list(obj.children):
                mat=child.matrix_world.copy();child.parent=None;child.matrix_world=mat
            bpy.data.objects.remove(obj,do_unlink=True)
        continue
    kind=obj.get('kind',obj.active_material.name)
    original=obj.get('original',obj.name)
    obj.name=titles.get(original,titles.get(kind,original))
    if original=='行人':group='街坊与行人'
    elif original in {'行车','坡道停车'}:group='交通'
    elif kind in leaves or kind in {'bark','oak','mossyOak','zhuCulm'}:group='树木与花草'
    elif kind in {'水面','镜田','山谷低云','飞瀑','远山','terrain','rock','斜岩水膜','blackCliff','greenStone','jets','spring-water','warm-spring','hillside-pool'}:group='水域与山地'
    elif kind in {'model','verdigris','shell'}:group='Blender 原生造型'
    elif kind in textures or kind in surface or kind in {'plain','steel','glass','glazing','facade'}:group='建筑与陈设'
    else:group='招牌与灯饰'
    move(obj,group)
    mat=obj.active_material
    if mat in seen:continue
    seen.add(mat)
    mat.name=titles.get(kind,kind)
    t=mat.node_tree
    bs=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not bs:continue
    bs.inputs['Roughness'].default_value=.731
    if kind in exposed:
        wet_slab(t,bs,kind)
    elif kind in surface:
        source=next((n for n in t.nodes if n.type=='TEX_IMAGE'),None)
        if source:bump_from(t,source.outputs['Color'],bs,.317,.024 if kind!='timber' else .007)
        if kind=='metalRoof':
            bs.inputs['Metallic'].default_value=.244
            bs.inputs['Roughness'].default_value=.48
    elif kind in textures or kind=='terrain':
        base=input_of(bs,'Base Color')
        if not isinstance(base,tuple):base.node.location=(-950,420)
        uv=node(t,'ShaderNodeTexCoord',-1280,-43).outputs['UV']
        src=kind if kind!='terrain' else 'earth'
        raw=image(t,src,uv,-1055,-75)
        if kind=='terrain':
            # Blend local rock grain onto steep banks and cuttings.
            geo=node(t,'ShaderNodeNewGeometry',-1562,-716)
            vertical=component(t,geo.outputs['Normal'],2,-1386,-716)
            up=math_node(t,'ABSOLUTE',vertical,None,-1226,-716)
            factor=node(t,'ShaderNodeMapRange',-1016,-756,'坡度')
            factor.inputs['From Min'].default_value=.546;factor.inputs['From Max'].default_value=.917
            factor.inputs['To Min'].default_value=1;factor.inputs['To Max'].default_value=0
            connect(t,up,factor.inputs['Value'])
            surface_at=scaled(t,geo.outputs['Position'],.243,-1469,-349)
            faces=node(t,'ShaderNodeTexImage',-1213,-369,'山坡横向纹理')
            faces.image=image_data('rock');faces.projection='BOX';faces.projection_blend=.23
            connect(t,surface_at,faces.inputs['Vector'])
            cliff=mixer(t,1,faces.outputs['Color'],(1.294,1.294,1.294,1),-873,-327,'岩面','MULTIPLY')
            raw=mixer(t,factor.outputs[0],raw,cliff,-638,-267,'坡面三向投影')
        grey=node(t,'ShaderNodeRGBToBW',-725,-73)
        connect(t,raw,grey.inputs['Color'])
        normalized=math_node(t,'MULTIPLY',grey.outputs[0],1/textures[src],-513,-72)
        result=mixer(t,.55,base,normalized,-207,330,'表面纹理','MULTIPLY')
        connect(t,result,bs.inputs['Base Color'])
        bump=node(t,'ShaderNodeBump',-213,-153,'凹凸')
        bump.inputs['Strength'].default_value=.271
        bump.inputs['Distance'].default_value=.071 if kind!='bark' else .157
        connect(t,normalized,bump.inputs['Height']);connect(t,bump.outputs['Normal'],bs.inputs['Normal'])
    elif kind=='山谷低云':
        obj.visible_shadow=False
        xyz=node(t,'ShaderNodeNewGeometry',-1273,110).outputs['Position']
        depth=component(t,xyz,1,-1058,-101)
        noise=node(t,'ShaderNodeTexNoise',-1020,312,'雾层翻涌')
        noise.inputs['Scale'].default_value=.079;noise.inputs['Detail'].default_value=5
        connect(t,xyz,noise.inputs['Vector'])
        vapor=noise.outputs['Fac']
        phase=math_node(t,'MULTIPLY',vapor,41,-846,-127)
        edge=math_node(t,'ADD',depth,phase,-651,-131)
        alpha=node(t,'ShaderNodeMapRange',-392,-83,'近处云层渐隐')
        alpha.inputs['From Min'].default_value=112;alpha.inputs['From Max'].default_value=162
        alpha.interpolation_type='SMOOTHSTEP'
        connect(t,edge,alpha.inputs[0]);connect(t,alpha.outputs[0],bs.inputs['Alpha'])
        tint=mixer(t,vapor,(.156,.295,.432,1),(.98,.99,1,1),-617,336,'云隙天光')
        connect(t,tint,bs.inputs['Base Color']);emit_bsdf(t,bs,.523)
        bump_from(t,vapor,bs,.383,.334,-368,-378)
    elif kind=='远山':
        cam=node(t,'ShaderNodeCameraData',-887,-60)
        fog=node(t,'ShaderNodeMapRange',-601,0,'远山空气透视')
        fog.inputs['From Min'].default_value=109
        fog.inputs['From Max'].default_value=1374
        fog.inputs['To Min'].default_value=.12
        fog.inputs['To Max'].default_value=.781
        connect(t,cam.outputs['View Distance'],fog.inputs['Value'])
        base=input_of(bs,'Base Color')
        if not isinstance(base,tuple):base.node.location=(-732,412)
        tone=mixer(t,fog.outputs[0],base,(.091,.242,.396,1),-278,400,'湖上烟岚')
        connect(t,tone,bs.inputs['Base Color']);connect(t,tone,bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value=.318
    elif kind in {'水面','飞瀑','镜田','jets','spring-water','warm-spring','hillside-pool'}:
        c=node(t,'ShaderNodeTexCoord',-1260,241)
        noise=node(t,'ShaderNodeTexNoise',-990,247,'水波')
        noise.inputs['Scale'].default_value=2.13
        noise.inputs['Detail'].default_value=3.81
        connect(t,c.outputs['Object'],noise.inputs[0])
        bump=node(t,'ShaderNodeBump',-468,112)
        bump.inputs['Strength'].default_value=.246
        bump.inputs['Distance'].default_value=.163
        connect(t,noise.outputs[0],bump.inputs['Height']);connect(t,bump.outputs['Normal'],bs.inputs['Normal'])
        water=(.334,.169,.092,1) if key in {'yuanjiang','honghe'} else (.019,.325,.409,1)
        if key in {'mopan','longquan','caravan','shimen','manor','xiangbi','zhega','bamboo'}:water=(.048,.173,.129,1)
        if kind=='镜田':water=(.109,.227,.249,1)
        if kind=='jets':water=(.517,.689,.811,1)
        bs.inputs['Base Color'].default_value=water if kind!='飞瀑' else (.65,.831,.863,1)
        bs.inputs['Metallic'].default_value=.15
        bs.inputs['Roughness'].default_value=.138
        bs.inputs['Transmission Weight'].default_value=.296
        bs.inputs['IOR'].default_value=1.333
        if kind=='镜田':
            # The per-parcel vertex colours encode the submerged soil. Keep them,
            # add cool skylight at a shallow angle and let the surroundings reflect.
            bump.inputs['Strength'].default_value=.034;bump.inputs['Distance'].default_value=.009
            soil=input_of(bs,'Base Color')
            facing=node(t,'ShaderNodeLayerWeight',-1144,-307,'水面视角')
            grazing=math_node(t,'MULTIPLY',facing.outputs['Facing'],.51,-914,-291)
            intensity=math_node(t,'ADD',grazing,.128,-685,-252)
            sky=mixer(t,intensity,soil,(.156,.336,.523,1),-373,408,'泥底与天光')
            connect(t,sky,bs.inputs['Base Color']);emit_bsdf(t,bs,.253)
            bs.inputs['Metallic'].default_value=.29
            bs.inputs['Transmission Weight'].default_value=.084
        elif key in {'xiangbi','shimen'}:emit_bsdf(t,bs,.157)
        if kind=='飞瀑':
            mist=node(t,'ShaderNodeTexNoise',-712,-521,'水丝')
            connect(t,scaled(t,c.outputs['UV'],1.738,-954,-462),mist.inputs['Vector'])
            mist.inputs['Scale'].default_value=9.1
            mist.inputs['Detail'].default_value=4.751
            ramp=node(t,'ShaderNodeMapRange',-461,-568,'疏密')
            ramp.inputs['From Min'].default_value=.279;ramp.inputs['From Max'].default_value=.715
            ramp.inputs['To Min'].default_value=.114;ramp.inputs['To Max'].default_value=.761
            connect(t,mist.outputs['Fac'],ramp.inputs['Value']);connect(t,ramp.outputs[0],bs.inputs['Alpha'])
            emit_bsdf(t,bs,.379)
        if kind in {'jets','镜田'}:bs.inputs['Roughness'].default_value=.112
    elif kind=='斜岩水膜':
        scuff=node(t,'ShaderNodeTexNoise',-817,-364,'细波纹')
        coord=node(t,'ShaderNodeTexCoord',-1111,-255)
        connect(t,coord.outputs['Object'],scuff.inputs[0])
        scuff.inputs['Scale'].default_value=3.173;scuff.inputs['Detail'].default_value=6
        bump_from(t,scuff.outputs[0],bs,.348,.178)
        bs.inputs['Roughness'].default_value=.351
        emit_bsdf(t,bs,.411)
    elif kind=='facade':
        windows(t,bs)
    elif kind in {'glass','steel','archive-polish','engraved-gold'}:
        bs.inputs['Metallic'].default_value={'glass':.31,'steel':.39,'archive-polish':.064,'engraved-gold':.54}[kind]
        bs.inputs['Roughness'].default_value=.281 if kind!='steel' else .386
    elif kind in {'cabinet-glass','glazing'}:
        bs.inputs['Roughness'].default_value=.109
        bs.inputs['Transmission Weight'].default_value=.43
        bs.inputs['IOR'].default_value=1.47
    elif kind in lights or kind.startswith('印刷标识') or kind.startswith('sign ·'):
        emit_bsdf(t,bs,lights.get(kind,.437))
    elif kind in leaves:
        base=input_of(bs,'Base Color')
        connect(t,base,bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value=.233
        bs.inputs['Roughness'].default_value=.903
        mat.use_transparency_overlap=False
    elif kind in {'glaze','porcelain','verdigris','shell','huaningGlaze','lvCeramic'}:
        bs.inputs['Roughness'].default_value=.227
        bs.inputs['Metallic'].default_value=.72 if kind=='verdigris' else .11
    elif kind.startswith('lit'):
        bs.inputs['Emission Strength'].default_value=.536

for i,p in enumerate(info['cameras']):
    c=bpy.data.cameras.new(p['name'])
    c.clip_start=.073;c.clip_end=3500
    c.sensor_fit='VERTICAL'
    c.sensor_height=24
    c.lens=12/math.tan(math.radians(p['fov'])*.5)
    obj=bpy.data.objects.new('机位 · '+p['name'],c)
    obj.location=vec((p['x'],p['y'],p['z']))
    direction=Vector((sin(p['yaw'])*cos(p['pitch']),cos(p['yaw'])*cos(p['pitch']),sin(p['pitch'])))
    obj.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
    collection('日光与机位').objects.link(obj)
    marker=sc.timeline_markers.new(p['name'],frame=i*24+1)
    marker.camera=obj
    obj['视角类型']='鸟瞰' if p.get('air',False) else '步行'
    if i==0:sc.camera=obj
sc.frame_end=24*len(info['cameras'])
sc.frame_set(1)
sc['景区']=info['name']
sc['区县']=info['district']
sc['局部前向方位角']=info.get('bearing',0)
sc['步行观景位']=info.get('viewpointCount',len(info['cameras']))
sc['place']=info['area']
sc['landscape']=info['description']
bpy.ops.object.select_all(action='DESELECT')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.clip_end=3600
            view.overlay.show_overlays=False
            view.region_3d.view_perspective='CAMERA'
            view.region_3d.view_camera_zoom=11
            view.shading.type='MATERIAL'
            view.shading.use_scene_world=True
            view.shading.use_scene_lights=True
for image in bpy.data.images:
    if image.type=='IMAGE' and image.has_data and not image.packed_file:image.pack()
saved=dest/'Blender'/('漫游玉溪-'+info['name']+'.blend')
bpy.ops.wm.save_as_mainfile(filepath=str(saved),compress=True)
print('Workspace saved:',saved,len(sc.objects),'objects')
if '--verify' in args:
    missing=[i.name for i in bpy.data.images if i.type=='IMAGE' and i.source=='FILE' and not i.packed_file]
    assert not missing,(key,missing)
    assert len(sc.timeline_markers)==len(info['cameras'])
if '--render' in args:
    addon=prefs.addons.get('cycles')
    if addon:
        for backend in ['OPTIX','CUDA','METAL','HIP']:
            try:
                addon.preferences.compute_device_type=backend
                addon.preferences.refresh_devices()
                if any(d.type==backend for d in addon.preferences.devices):
                    for d in addon.preferences.devices:d.use=d.type==backend
                    sc.cycles.device='GPU'
                    break
            except Exception:pass
    if '--draft' in args:
        sc.render.resolution_percentage=55
        sc.cycles.samples=8
        sc.cycles.max_bounces=4
        sc.cycles.transparent_max_bounces=max(24,sc.cycles.transparent_max_bounces)
    sc.render.filepath=str(dest/('漫游玉溪-'+info['name']+'.png'))
    bpy.ops.render.render(write_still=True)
