"""Assemble five independent device app bundles using the iPhoneOS SDK."""
import hashlib, json, plistlib, subprocess, struct, sys, wave, zipfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

ROOT = Path.cwd()
DIST = ROOT / 'dist'
TMP = ROOT / 'Build'
GAMES = [('Ember','烬刃行'),('Skywake','云海航线'),('Tides','潮汐旅团'),('Rampart','烽火列阵'),('Lumen','星灯档案')]
IOS = '15.0'
def run(*args):
    subprocess.run([str(a) for a in args], check=True)
def out(*args):
    return subprocess.check_output([str(a) for a in args],text=True).strip()
def plist(p,data):
    p.write_bytes(plistlib.dumps(data,fmt=plistlib.FMT_XML))
def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
    return h.hexdigest()
def page(title,name,idx):
    return """<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#0b1725">
<title>__TITLE__</title>
<style>
*{box-sizing:border-box;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;-webkit-tap-highlight-color:transparent}
body,html{margin:0;height:100%;overflow:hidden;overscroll-behavior:none;background:#0b1725}
body{display:grid;place-items:center;background:radial-gradient(ellipse at center,#203e49,#070d1b)}
canvas{display:block;width:min(100vw,200vh);height:min(50vw,100vh);outline:none}
</style></head><body><canvas id="art" aria-label="__TITLE__"></canvas>
<script src="engine.js"></script><script src="game.js"></script>
<script>playIsle(document.getElementById('art'),__NAME__,__IDX__)</script></body></html>""".replace('__TITLE__',title).replace('__NAME__',name.lower()).replace('__IDX__',str(idx))
def icons(base,app,name,info):
    asset=base/'Images.xcassets'
    ac=asset/'AppIcon.appiconset'
    ac.mkdir(parents=True)
    meta={'author':'xcode','version':1}
    (asset/'Contents.json').write_text(json.dumps({'info':meta}))
    source=ROOT/'Art'/(name+'.png')
    images=[]
    for pt in [20,29,40,60,1024]:
        for factor in ([1] if pt==1024 else [2,3]):
            side=pt*factor
            fn=f'Icon{pt}@{factor}x.png'
            if pt==1024:(ac/fn).write_bytes(source.read_bytes())
            else:
                subprocess.run(['sips','-z',str(side),str(side),str(source),'--out',str(ac/fn)],stdout=subprocess.DEVNULL,check=True)
            images.append(dict(size=f'{pt}x{pt}',idiom='ios-marketing' if pt==1024 else 'iphone',filename=fn,scale=f'{factor}x'))
    (ac/'Contents.json').write_text(json.dumps(dict(images=images,info=meta)))
    partial=base/'icons.plist'
    run('xcrun','actool',asset,'--compile',app,'--platform','iphoneos','--minimum-deployment-target',IOS,
        '--target-device','iphone','--output-partial-info-plist',partial,'--app-icon','AppIcon','--output-format','human-readable-text')
    info.update(plistlib.loads(partial.read_bytes()))
    assert (app/'Assets.car').is_file() and 'CFBundleIcons' in info
def make(idx,name,title,sdk,ver):
    base=TMP/name
    app=base/'Payload'/(name+'.app')
    content=app/'Content'
    music=app/'Music'
    content.mkdir(parents=True)
    music.mkdir()
    info=dict(CFBundleExecutable=name,CFBundleDisplayName=title,CFBundleName=name,
        CFBundleIdentifier='com.fiveisles.arcade.'+name.lower(),CFBundleDevelopmentRegion='zh-Hans',
        CFBundleInfoDictionaryVersion='6.0',CFBundleVersion='1',CFBundlePackageType='APPL',
        CFBundleShortVersionString='1.0',CFBundleSupportedPlatforms=['iPhoneOS'],LSRequiresIPhoneOS=True,
        UIDeviceFamily=[1],MinimumOSVersion=IOS,UIRequiredDeviceCapabilities=['arm64'],
        UIStatusBarHidden=True,UIViewControllerBasedStatusBarAppearance=True,
        UISupportedInterfaceOrientations=['UIInterfaceOrientationLandscapeLeft','UIInterfaceOrientationLandscapeRight'],
        UIUserInterfaceStyle='Dark',UILaunchScreen={},DTPlatformName='iphoneos',DTSDKName='iphoneos'+ver,
        UIApplicationSceneManifest=dict(UIApplicationSupportsMultipleScenes=False,UISceneConfigurations={
        'UIWindowSceneSessionRoleApplication':[dict(UISceneConfigurationName='Play',UISceneDelegateClassName='IslandScene')]}))
    icons(base,app,name,info)
    plist(app/'Info.plist',info)
    plist(app/'PrivacyInfo.xcprivacy',dict(NSPrivacyTracking=False,NSPrivacyTrackingDomains=[],
        NSPrivacyCollectedDataTypes=[],NSPrivacyAccessedAPITypes=[dict(NSPrivacyAccessedAPIType='NSPrivacyAccessedAPICategoryUserDefaults',NSPrivacyAccessedAPITypeReasons=['CA92.1'])]))
    for p in ['Info.plist','PrivacyInfo.xcprivacy']:run('plutil','-lint',app/p)
    (content/'index.html').write_text(page(title,name,idx),encoding='utf8')
    (content/'engine.js').write_bytes(Path('app/engine.js').read_bytes())
    (content/'game.js').write_bytes(Path('games',name.lower()+'.js').read_bytes())
    run('xcrun','--sdk','iphoneos','clang','-target','arm64-apple-ios'+IOS,'-isysroot',sdk,
        '-fobjc-arc','-fmodules','-Os','-framework','UIKit','-framework','Foundation','-framework','WebKit',
        '-framework','AVFoundation','-framework','AVFAudio','-Wl,-no_adhoc_codesign','app/main.m','-o',app/name)
    (app/name).chmod(0o755)
    assert out('xcrun','lipo','-archs',app/name)=='arm64'
    load=out('xcrun','otool','-l',app/name)
    assert 'LC_BUILD_VERSION' in load and 'LC_MAIN' in load
    assert 'LC_CODE_SIGNATURE' not in load,'unexpected signing'
    assert b'WebKit.framework' in (app/name).read_bytes()
    print('Native build OK',name,out('file',app/name),flush=True)
    return app
def soundtrack(args):
    i,app=args
    music=app/'Music'
    run(TMP/'score',i,music)
    hashes=set()
    for n in range(12):
        wav=music/f'{n:02}.wav'
        with wave.open(str(wav),'rb') as f:
            assert (f.getnchannels(),f.getframerate(),f.getsampwidth())==(2,44100,2)
            assert 200<f.getnframes()/44100<270
        hashes.add(sha(wav))
    assert len(hashes)==12
    return hashes
def package(app):
    n=app.stem
    output=DIST/(n+'.ipa')
    with zipfile.ZipFile(output,'x',compression=zipfile.ZIP_STORED) as z:
        for p in sorted(app.rglob('*')):
            if p.is_file():
                assert not p.is_symlink()
                z.write(p,p.relative_to(app.parent.parent).as_posix())
    with zipfile.ZipFile(output) as z:
        assert z.testzip() is None
        prefix='Payload/'+app.name+'/'
        assert all(k.startswith(prefix) for k in z.namelist())
        assert sum(k.endswith('.wav') for k in z.namelist())==12
        hdr=plistlib.loads(z.read(prefix+'Info.plist'))
        exe=prefix+hdr['CFBundleExecutable']
        assert z.getinfo(exe).external_attr>>16 & 0o111
        assert struct.unpack('<IIII',z.read(exe)[:16])[:2]==(0xfeedfacf,0x0100000c)
        assert hdr['UIDeviceFamily']==[1] and hdr['CFBundleSupportedPlatforms']==['iPhoneOS']
        assert hdr['CFBundleExecutable']==n
    size=output.stat().st_size
    assert 480000000 < size < 520000000
    print('VERIFIED',output,size,sha(output),flush=True)
if __name__=='__main__':
    TMP.mkdir(exist_ok=True)
    DIST.mkdir(exist_ok=True)
    sdk=out('xcrun','--sdk','iphoneos','--show-sdk-path')
    ver=out('xcrun','--sdk','iphoneos','--show-sdk-version')
    apps=[make(i,n,t,sdk,ver) for i,(n,t) in enumerate(GAMES)]
    with ThreadPoolExecutor(max_workers=2) as workers:
        all_audio=set().union(*workers.map(soundtrack,enumerate(apps)))
    assert len(all_audio)==60
    for app in apps:package(app)
