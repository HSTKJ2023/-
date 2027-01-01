"""Validate an existing release and stage only its local playable resources for Simulator."""
from pathlib import Path
import zipfile, plistlib, wave, hashlib
from pack import GAMES, TMP, sha

expected={
    'Ember.ipa':'1cd73d75fa8eb1adfb1f21f5bf0487ab7a9c0fe13b30dce4fa2c88e9c0329875',
    'Skywake.ipa':'04aa4f03e14ee1840409e97bc7cb14579371e836ed6c052b80a4dca398c15f45',
    'Tides.ipa':'e70c10ce2a3adc7f4dee03651437f9ace61fae8f89f8bad8031358114e7a9d1c',
    'Rampart.ipa':'71a54be3d3d695eff8d97e546f46c44405cdaf90326a22e81d16a5b21bf7a9ba',
    'Lumen.ipa':'ecae4534dec8fde8824148d0d2281419d8344f257c9cfef95d92345c900db66b',
}
found=set()
for file in Path('originals').rglob('*'):
    if not file.is_file():continue
    h=sha(file)
    key=next((k for k,v in expected.items() if v==h),None)
    assert key is not None, 'Release digest mismatch'
    name=Path(key).stem
    assert name not in found
    found.add(name)
    path='Payload/'+name+'.app/'
    with zipfile.ZipFile(file,'r') as a:
        assert a.testzip() is None
        for leaf in ('Info.plist','Content/index.html','Content/engine.js','Content/game.js','Music/00.wav','Music/01.wav'):
            p=TMP/name/(path+leaf)
            p.parent.mkdir(parents=True,exist_ok=True)
            p.write_bytes(a.read(path+leaf))
        root=TMP/name/path
        assert (root/'Content/engine.js').read_bytes()==Path('app/engine.js').read_bytes()
        assert (root/'Content/game.js').read_bytes()==Path('games',name.lower()+'.js').read_bytes()
        assert plistlib.loads((root/'Info.plist').read_bytes())['CFBundleExecutable']==name
        seconds=0
        for i in range(12):
            with a.open(path+f'Music/{i:02}.wav') as f:
                with wave.open(f,'rb') as w:
                    seconds+=w.getnframes()/w.getframerate()
        print('INPUT OK',key,h,'music seconds',round(seconds,1),flush=True)
assert found=={n for n,_ in GAMES}
