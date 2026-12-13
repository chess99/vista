"""Build the regional height field from the public Mapzen Terrain Tiles on AWS.
Input (Terrarium): RGB encodes signed metres; output: delta-encoded elevation tiles, 1 m steps.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import gzip, math, requests, time, json
import numpy as np
from scipy.ndimage import median_filter, map_coordinates
from PIL import Image

root = Path(__file__).resolve().parents[1]
cache = root/'.local/raw/dem'
cache.mkdir(exist_ok=True,parents=True)
target = root/'public/geo'
target.mkdir(exist_ok=True,parents=True)
zoom=10
def xy(lon, lat):
    n=2**zoom
    return math.floor((lon+180)/360*n), math.floor((1-math.asinh(math.tan(math.radians(lat)))/math.pi)*n/2)
x0,y0=xy(101.02,25.05)
x1,y1=xy(103.45,23.06)
def tile(idx):
    x,y=idx
    p=cache/f'{zoom}_{x}_{y}.png'
    if not p.exists():
        for t in range(4):
            try:
                r=requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{x}/{y}.png',timeout=20)
                r.raise_for_status()
                if not r.content.startswith(b'\x89PNG'): raise ValueError('Missing data')
                p.write_bytes(r.content)
                break
            except Exception as e:
                if t==3: raise
                time.sleep(t+1)
    d=np.asarray(Image.open(p)).astype(np.float32)
    return d[:,:,0]*256+d[:,:,1]+d[:,:,2]/256-32768
def relief(data):
    # Fixed north-up regional shaded relief, generated once for every scale of the atlas.
    side=1280
    lon=np.linspace(101.298,103.193,side)
    lat=np.linspace(24.938,23.209,side)
    x=((lon+180.)/360*2**zoom-x0)*256-.5
    y=((1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*2**(zoom-1)-y0)*256-.5
    cols,rows=np.meshgrid(x,y)
    field=map_coordinates(data.astype('float32'),[rows,cols],order=1,mode='nearest')
    dy,dx=np.gradient(field)
    glow=np.clip((dx+dy)*.425,-53,41)
    t=np.clip((field-930)/2050,0,1)
    lake=(np.abs(field-1720.62)<1.47)|(np.abs(field-1794.5)<2.19)
    lake&=(np.abs(dx)+np.abs(dy)<1.82)&(cols>1190)&(rows<926)
    rgb=np.array([220.,228.,201.])-t[...,None]*np.array([124,70,56])
    rgb+=(glow-(field%150<7)*8)[...,None]
    rgb[lake]=[77,155,171]
    Image.fromarray(rgb.clip(0,255).astype('uint8')).save(target/'relief.webp',quality=90)

def encode_tiles(data):
    nx,ny=data.shape[1]//256,data.shape[0]//256
    total=0
    for j in range(ny):
        for i in range(nx):
            values=data[j*256:(j+1)*256,i*256:(i+1)*256].astype(np.int16)
            delta=np.diff(values,axis=1,prepend=values[:,:1]*0)
            payload=(delta&255).astype('uint8').tobytes()+(delta>>8).astype('int8').tobytes()
            out=gzip.compress(payload,compresslevel=7,mtime=0)
            (target/f'h{i}-{j}.bin').write_bytes(out)
            total+=len(out)
    print('Height tiles:',nx*ny,'bytes:',total)

if __name__=='__main__':
    nx=x1-x0+1
    ny=y1-y0+1
    print('Source:',nx,ny,flush=True)
    with ThreadPoolExecutor(6) as pool:
        tiles=list(pool.map(tile,[(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]))
    heights=np.array(tiles).reshape(ny,nx,256,256).transpose(0,2,1,3).reshape(ny*256,nx*256)
    # SRTM has several unfilled radar anomalies over Xingyun and Qilu lakes.
    # Reject isolated changes larger than local relief before polar resampling.
    clean=heights.copy()
    for size,threshold in [(3,112),(5,163)]:
        median=median_filter(clean,size=size)
        bad=np.abs(clean-median)>threshold
        clean[bad]=median[bad]
    for x,y,w,h,level in [(1357,665,9,7,1720)]:
        yy,xx=np.mgrid[y-h:y+h,x-w:x+w]
        lake=((xx-x)/w)**2+((yy-y)/h)**2<1
        clean[yy[lake],xx[lake]]=level
    heights=clean
    h=np.round(heights).clip(0,65535).astype(np.uint16)
    print('Elevation range:',h.min(),h.max())
    relief(h)
    encode_tiles(h)
    record=dict(x=x0,y=y0,zoom=zoom,width=nx*256,height=ny*256)
    print(record)
    (root/'src/world/geo.json').write_text(json.dumps(record,indent=2)+'\n')
