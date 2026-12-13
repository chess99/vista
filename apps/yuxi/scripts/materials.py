"""Fetch CC0 material maps / environmental lighting and encode GPU source files.
Optional for local development. Run with ffmpeg on PATH.
"""
import subprocess, requests, hashlib
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from time import sleep

root=Path(__file__).resolve().parents[1]
raw=root/'.local/raw'
raw.mkdir(parents=True,exist_ok=True)
materials={
 'sand':'coast_sand_01','meadow':'leafy_grass','rock':'rock_face_04',
 'cedar':'japanese_cedar_planks','bark':'bark_willow','earth':'brown_mud_leaves_01',
 'plaster':'white_plaster_02','slate':'slate_floor_02','tiles':'grey_roof_tiles',
 'straw':'roof_planks','walls':'plastered_stone_wall','pavers':'grassy_cobblestone',
 'brick':'castle_wall_slates','wood':'weathered_brown_planks','gravel':'sandy_gravel',
}
skies={'blue':'kloofendal_48d_partly_cloudy_puresky','gold':'kloppenheim_06_puresky','stars':'qwantani_night_puresky'}

def acquire(name):
    sky=name in skies
    slug=(skies if sky else materials)[name]
    source=raw/(slug+'.jpg')
    dest=root/'public/materials'/(name+'.webp')
    dest.parent.mkdir(parents=True,exist_ok=True)
    if not source.is_file():
        for trial in range(4):
            try:
                meta=requests.get('https://api.polyhaven.com/files/'+slug,timeout=15).json()
                data=meta['tonemapped'] if sky else meta['Diffuse']['1k']['jpg']
                response=requests.get(data['url'],timeout=55)
                response.raise_for_status()
                assert data['md5']==hashlib.md5(response.content).hexdigest()
                source.write_bytes(response.content)
                break
            except Exception as e:
                if trial==3: raise
                sleep(1+trial)
    size=('6144:-1' if name=='blue' else '4096:-1') if sky else '768:768'
    filters='scale='+size+':flags=lanczos'
    if sky: filters+=',crop=iw:ih/2:0:0'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(source),'-vf',filters,'-c:v','libwebp','-quality','89' if sky else '77','-compression_level','6',str(dest)],check=True)
    print(name, dest.stat().st_size, flush=True)
if __name__=='__main__':
    with ThreadPoolExecutor(4) as pool: list(pool.map(acquire,[*materials,*skies]))
