"""Run with Blender --background --factory-startup --python-exit-code 1 --python tests/blender.py"""
from pathlib import Path
import bpy, json, sys, math

root=Path(__file__).resolve().parents[1]
art=root/'.local'/'assembled'/'Blender' if '--stage' in sys.argv else root/'outputs'/'Blender'
cache=root/'.local'/'scenes'
qa=root/'.local'/'qa'/'blender'
qa.mkdir(exist_ok=True,parents=True)
files=sorted(art.glob('漫游玉溪-*.blend'))
expected={json.loads(p.read_text('utf8'))['name']:json.loads(p.read_text('utf8')) for p in cache.glob('*.json')}
only={arg[7:] for arg in sys.argv if arg.startswith('--only=')}
assert only<={s['id'] for s in expected.values()}, only
report=[]
assert len(files)==len(expected)>0, (len(files),len(expected))
bpy.ops.wm.open_mainfile(filepath=str(root/'outputs'/'Blender'/'模型库.blend'),load_ui=False)
names={o.name for o in bpy.context.scene.objects}
assert {'waterside','fishingBoat','anomalocaris','oxTable','vendor','artisan','traveler'}<=names
for i,f in enumerate(files):
    bpy.ops.wm.open_mainfile(filepath=str(f),load_ui=False)
    s=bpy.context.scene
    name=f.stem.split('-',1)[1]
    item=expected[name]
    cameras={m.name for m in s.timeline_markers if m.camera and m.camera.type=='CAMERA'}
    assert cameras=={p['name'] for p in item['cameras']},name
    assert '鸟瞰' in cameras and len(cameras)==item['viewpointCount']+1,name
    assert all(math.isfinite(x) for o in s.objects for x in o.rotation_euler),name
    assert not [p for p in s.timeline_markers if p.frame!=1 and (p.frame-1)%24],name
    assert s.camera and s.world and len(bpy.data.meshes)>5
    assert all(math.isfinite(x) for o in s.objects for x in o.location),name
    missing=[i.name for i in bpy.data.images if i.type=='IMAGE' and i.source=='FILE' and not i.packed_file]
    assert not missing, (name,missing)
    info=dict(name=name,mesh_count=len(bpy.data.meshes),images=len([i for i in bpy.data.images if i.packed_file]),cameras=len(cameras),size=f.stat().st_size)
    print('VERIFIED',info,flush=True)
    report.append(info)
    if ('--preview' in sys.argv or '--every' in sys.argv) and (not only or item['id'] in only):
        s.render.resolution_percentage=32
        s.cycles.samples=4
        s.cycles.max_bounces=3
        # Occluded leaf cards still use a bounce. Keep the source budget in tall grass.
        s.cycles.transparent_max_bounces=max(24,s.cycles.transparent_max_bounces)
        s.render.threads_mode='FIXED'
        s.render.threads=7
        addon=bpy.context.preferences.addons.get('cycles')
        if addon:
            for backend in ['OPTIX','CUDA','METAL','HIP']:
                try:
                    addon.preferences.compute_device_type=backend
                    addon.preferences.refresh_devices()
                    if any(d.type==backend for d in addon.preferences.devices):
                        for d in addon.preferences.devices:d.use=d.type==backend
                        s.cycles.device='GPU'
                        break
                except Exception:pass
        s.render.image_settings.file_format='JPEG'
        s.render.image_settings.quality=89
        targets=range(len(cameras)) if '--every' in sys.argv else [0,len(cameras)-1] if '--above' in sys.argv else [0]
        for index in targets:
            s.frame_set(1+index*24)
            title=item['cameras'][index]['name']
            assert s.camera.data.name==title,(name,title,s.camera.data.name)
            filename='frame'+str(i) if index==0 else 'air'+str(i) if index==len(cameras)-1 else f'{item["id"]}-{index}'
            s.render.filepath=str(qa/(filename+'.jpg'))
            bpy.ops.render.render(write_still=True)
(qa/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('COMPLETE',len(report),'scenes,',sum(v['cameras'] for v in report),'cameras,',sum(v['size'] for v in report),'bytes')
