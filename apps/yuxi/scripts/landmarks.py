"""Editable, true-scale landmark library. Blender X east, Z up, scene units in metres.
Build: npm run models. The GLBs are separate so a traveller only downloads visible props.
"""
from pathlib import Path
from math import sin,cos,pi,sqrt,atan2,exp,tau
from random import Random
import bpy
from mathutils import Vector,Matrix

root=Path(__file__).resolve().parents[1]
target=root/'.local/models'
target.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
mat=bpy.data.materials.new('Mineral paint')
mat.use_nodes=True
node=mat.node_tree.nodes.new('ShaderNodeVertexColor')
node.layer_name='Color'
shader=mat.node_tree.nodes.get('Principled BSDF')
mat.node_tree.links.new(node.outputs[0],shader.inputs['Base Color'])
shader.inputs['Roughness'].default_value=.79
mat.use_backface_culling=False
rnd=Random(543)

def rgb(col,k=1):
    if isinstance(col,str): col=[int(col[i:i+2],16)/255 for i in (0,2,4)]
    return [min(1,c*k) for c in col[:3]]+[1.]

def polar(r,a,z=0): return Vector((r*cos(a),r*sin(a),z))
def v(x,y,z):return Vector((x,y,z))

class Craft:
    def __init__(self,name):
        self.name=name
        self.verts=[]
        self.faces=[]
        self.colors=[]
        self.smooth=[]
    def patch(self,verts,faces,color,smooth=False):
        n=len(self.verts)
        self.verts.extend([tuple(x) for x in verts])
        self.faces.extend([[i+n for i in f] for f in faces])
        self.colors.extend([rgb(color)]*len(verts))
        self.smooth.extend([smooth]*len(faces))
    def quad(self,a,b,c,d,col): self.patch([a,b,c,d],[(0,1,2,3)],col)
    def span(self,p,q,r,s,col,n=8,smooth=False,cap=True,angle=0):
        p,q=Vector(p),Vector(q)
        up=(q-p).normalized()
        u=up.cross(v(0,0,1) if abs(up.z)<.9 else v(0,1,0)).normalized()
        w=up.cross(u)
        ring=[u*cos(tau*i/n+angle)+w*sin(tau*i/n+angle) for i in range(n)]
        pts=[p+d*r for d in ring]+[q+d*s for d in ring]
        faces=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        if cap: faces.extend([list(reversed(range(n))),list(range(n,2*n))])
        self.patch(pts,faces,col,smooth)
    def beam(self,a,b,width,height,col):
        a=Vector(a);b=Vector(b)
        d=(b-a).normalized()
        u=d.cross(v(0,0,1) if abs(d.z)<.999 else v(0,1,0)).normalized()
        w=u.cross(d)
        u*=width/2; w*=height/2
        self.patch([p+u*x+w*z for p in [a,b] for x,z in [(-1,-1),(-1,1),(1,1),(1,-1)]],
            [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],col)
    def turn(self,x,y,profile,col,n=24,smooth=False,start=0):
        pts=[v(x,y,0)+polar(r,tau*i/n+start,h) for r,h in profile for i in range(n)]
        faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profile)-1) for i in range(n)]
        self.patch(pts,faces,col,smooth)
    def oval(self,p,scale,col,n=12,m=8,rot=None):
        points=[]
        for j in range(m+1):
            a=(j/m-.5)*pi
            for i in range(n):
                b=i/n*tau
                pt=v(scale[0]*cos(a)*cos(b),scale[1]*cos(a)*sin(b),scale[2]*sin(a))
                points.append(Vector(p)+(rot@pt if rot else pt))
        faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)]
        self.patch(points,faces,col,True)
    def cord(self,pts,r,c,n=6):
        for a,b in zip(pts,pts[1:]): self.span(a,b,r,r,c,n,False,False)
    def finish(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.verts,[],self.faces)
        mesh.materials.append(mat)
        mesh.polygons.foreach_set('use_smooth',self.smooth)
        attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
        attr.data.foreach_set('color_srgb',[item for col in self.colors for item in col])
        mesh.update()
        obj=bpy.data.objects.new(self.name,mesh)
        bpy.context.collection.objects.link(obj)
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active=obj
        bpy.ops.export_scene.gltf(filepath=str(target/(self.name+'.glb')),export_format='GLB',
            use_selection=True,export_apply=True,export_texcoords=False,export_normals=True,
            export_materials='EXPORT',export_vertex_color='ACTIVE',export_yup=True)
        print(self.name,len(self.verts),'vertices')
        return obj

def pavilion():
    g=Craft('waterside')
    red,deep,blue,brass,ink,light='a83925','592828','187371','eaba63','293e4b','85b9a3'
    n=6
    step=tau/n
    def p(i,r,y):return polar(r,i*step,y)
    for i in range(n):
        a=i*step
        e=polar(2.18,a)
        g.turn(e.x,e.y,[(.25,0),(.25,.11),(.21,.13),(.23,.19),(.19,.3),(.16,.32)],'837e74',12)
        g.span(p(i,2.18,.29),p(i,2.18,3.48),.157,.134,red,16)
        for z,r,h,c in [(.34,.17,.1,deep),(.44,.166,.033,brass),(2.76,.155,.075,blue),(2.84,.154,.05,brass),(3.08,.2,.12,deep)]:
            g.span(p(i,2.18,z),p(i,2.18,z+h),r,r,c,12)
        def band(y,r,w,h,c):
            g.beam(p(i,r,y),p(i+1,r,y),w,h,c)
        for y,c in [(2.93,deep),(3,red),(3.07,brass),(3.18,blue),(3.32,deep),(3.44,red),(3.56,brass)]:
            band(y,2.18,.21,.055 if c==brass else (.19 if c==blue else .12),c)
        A,B=p(i,2.18,3.18),p(i+1,2.18,3.18)
        out=polar(.112,a+.5*step)
        # Rhombus painted tie beams, gilt brackets and cantilever blocks.
        for j in range(10):
            base=A.lerp(B,.11+.78*j/9)+out
            d=(B-A).normalized()*.076
            h=v(0,0,.078)
            g.quad(base+d,base+h,base-d,base-h,brass if j%3==0 else light)
            base+=out*.04
            g.quad(base+d*.53,base+h*.53,base-d*.53,base-h*.53,blue)
        for end in [A,B]:
            other=B if end==A else A
            for k in range(4):
                z=2.5+k*.11
                start=v(end.x,end.y,z)
                g.beam(start,start.lerp(v(other.x,other.y,z),.11+k*.048),.115,.118,[blue,red,blue,brass][k])
            g.beam(end-v(0,0,.7),end.lerp(other,.24)-v(0,0,.22),.12,.14,deep)
        for j in range(4):
            dist=2.19+j*.155
            r=polar(dist,a,3.22+j*.132)
            tan=polar(.21+j*.046,a+pi/2)
            g.beam(r-tan,r+tan,.172,.12,[blue,brass,blue,deep][j])
            g.beam(r-polar(.29,a),r+polar(.29,a),.154,.14,red)
        g.beam(p(i,2.05,3.13),p(i,2.85,3.64),.2,.2,deep)
        g.beam(p(i,1.02,4.5),p(i,1.02,5.04),.16,.16,red)
        for z,c in [(4.6,blue),(4.78,deep),(4.92,brass)]:band(z,1.02,.18,.15,c)
        g.beam(p(i,.08,4.18),p(i,2.58,3.6),.15,.16,red)
    # Each roof is a curved surface. Tile rolls fan out and follow the raised hips.
    def roof(inner,outer,base,rise,lift,rows):
        def point(i,t,u,d=0):
            rad=inner+(outer-inner)*t
            z=base+rise*(1-t)**2+lift*t**2*abs(2*u-1)**3.4+d
            return p(i,rad,z).lerp(p(i+1,rad,z),u)
        for i in range(n):
            for j in range(rows):
                u=j/rows;u2=(j+1)/rows
                for k in range(7):
                    t=k/7; t2=(k+1)/7
                    aa,bb,cc,dd=point(i,t,u),point(i,t2,u),point(i,t2,u2),point(i,t,u2)
                    g.quad(aa,bb,cc,dd,rgb(ink,.88+.14*rnd.random()))
                    g.span(aa,bb,.036,.036,rgb('485961',.85+.18*rnd.random()),6,False,False)
                lo=point(i,1,u,-.12);hi=point(i,1,u2,-.12)
                g.quad(point(i,1,u),lo,hi,point(i,1,u2),deep)
                g.beam(lo,hi,.08,.059,blue)
                g.beam(lo-v(0,0,.047),hi-v(0,0,.047),.072,.036,brass)
                g.span(point(i,.981,u),point(i,1.013,u),.069,.069,'637278',10)
                g.span(point(i,1.0125,u),point(i,1.017,u),.038,.038,'293a40',8)
                if j%2==0:
                    g.beam(point(i,.36,u,-.105),point(i,.78,u,-.114),.083,.094,red)
                    g.beam(point(i,.78,u,-.114),point(i,.994,u,-.132),.083,.094,deep)
            hip=[point(i,j/12,0,.05) for j in range(13)]
            tip=hip[-1]
            for j in range(1,7):
                t=j/6
                hip.append(tip+polar(.37*t,i*step,.157*t+.29*t*t))
            for j,(aa,bb) in enumerate(zip(hip,hip[1:])):
                h=max(.024,.115-max(0,j-12)*.015)
                g.span(aa,bb,h,h*.95,'203344',8)
                g.span(aa+v(0,0,h),bb+v(0,0,h),.029,.029,'94a6a2',5)
            g.oval(hip[-1],(.052,.052,.09),brass,8,5)
            g.span(hip[-1],hip[-1]+polar(.075,i*step,.17),.043,.006,ink,8)
            for j in (9,10,11):
                pt=hip[j]+v(0,0,.129)
                g.oval(pt,(.065,.065,.113),ink,7,5)
                g.oval(pt+polar(.04,i*step,.11),(.047,.047,.047),light,6,4)
    roof(.91,3.33,3.65,.91,.55,23)
    roof(.055,1.94,5.01,1.5,.45,16)
    g.turn(0,0,[(.23,6.36),(.18,6.54),(.22,6.58),(.11,6.68),(.14,6.8),(.06,6.94),(.003,7.2)],brass,14)
    g.oval((0,0,6.71),(.164,.164,.15),'a87632')
    # Exposed ceiling under the smaller tier
    g.turn(0,0,[(.018,4.87),(.77,4.81),(1.1,4.75)],deep,6)
    for t in range(3):g.turn(0,0,[(.21+t*.22,4.77),(.24+t*.22,4.77)],brass,6)
    return g.finish()

def skiff():
    g=Craft('fishingBoat')
    light,dark,blue,trim='bf8850','603a26','286979','ebc078'
    def pos(side,t,y):
        width=(.73-.20*(1-y))*(1-.93*abs(t)**2.6)
        return v(width*side,t*(2.6+.25*y),-.29+.77*y+.32*t**4)
    for j in range(20):
        t,t2=j/10-1,(j+1)/10-1
        for sign in (1,-1):
            for k in range(5):
                y,y2=k*.2,(k+1)*.2
                g.quad(pos(sign,t,y),pos(sign,t2,y),pos(sign,t2,y2),pos(sign,t,y2),[dark,dark,'ac7247',blue,light][k])
                g.cord([pos(sign,t,y2),pos(sign,t2,y2)],.018 if k<4 else .039,dark if k not in (3,4) else trim)
            if j not in (0,19):
                g.beam(pos(sign*.93,t,.09),pos(sign*.944,t,.99),.042,.039,dark)
        g.quad(pos(1,t,0),pos(-1,t,0),pos(-1,t2,0),pos(1,t2,0),dark)
        g.beam(pos(-1,t,.25),pos(1,t,.25),.253,.042,rgb(light,.74+rnd.random()*.29))
        if j in (2,5,11,15,18):
            g.beam(pos(-1,t,.83),pos(1,t,.83),.23,.055,rgb(light,1.12))
    for sign in (-1,1):
        g.span(pos(0,sign,0),pos(0,sign,1.22),.067,.045,dark,8)
        g.quad(pos(1,sign,0),pos(-1,sign,0),pos(-1,sign,1),pos(1,sign,1),dark)
    def arch(t,y,r=1):
        return v(.71*r*cos(t),y,.45+1.12*r*sin(t))
    for j in range(38):
        a,b=pi*j/38,pi*(j+1)/38
        g.quad(arch(a,-1.61),arch(b,-1.61),arch(b,.28),arch(a,.28),rgb('c09254',.91+.13*rnd.random()))
        g.cord([arch(a,-1.61),arch(a,.28)],.009,'86643e',4)
    for y in [-1.61,-1.06,-.31,.28]:
        g.cord([arch(pi*i/20,y,1.013) for i in range(21)],.025,dark)
    for side in (1,-1):
        g.span((0,1.43,.46),(1.06*side,-1,.77),.026,.024,trim)
        g.beam((1.06*side,-1,.77),(1.32*side,-1.64,.87),.117,.033,light)
    return g.finish()

pavilion()
skiff()
for library in ['museum','people']:
    parts=root/f'scripts/{library}.py'
    exec(compile(parts.read_text(encoding='utf8'),str(parts),'exec'))
# Lay the source pieces out in a row for editing. Exported origins stay at the model pivots.
for index,obj in enumerate(bpy.context.scene.objects):
    obj.location.x=(index%4)*11
    obj.location.y=(index//4)*12
    obj.location.z=-min(corner[2] for corner in obj.bound_box)
    obj['library_key']=obj.name
bpy.ops.object.select_all(action='DESELECT')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.overlay.show_floor=True
            view.shading.color_type='VERTEX'
            view.region_3d.view_location=(15,1,2.35)
            view.region_3d.view_distance=35
bpy.ops.wm.save_as_mainfile(filepath=str(root/'.local/workshop.blend'),compress=True)
