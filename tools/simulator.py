"""Exercise the same app shell and packaged game scenes on a disposable CI simulator."""
from pathlib import Path
import json, plistlib, shutil, time, platform, subprocess
from pack import GAMES, TMP, ROOT, IOS, run, out

hook = r'''
    if([payload[@"report"] isKindOfClass:NSString.class]){
        NSString *dest=[NSTemporaryDirectory() stringByAppendingPathComponent:@"isles-smoke.txt"];
        NSString *msg=[NSString stringWithFormat:@"%@ audio=%.1f landscape=%d",
                       payload[@"report"], self.player.duration,
                       (int)(self.game.bounds.size.width>self.game.bounds.size.height)];
        [msg writeToFile:dest atomically:YES encoding:NSUTF8StringEncoding error:NULL];
        return;
    }
'''
probe = r"""
<script>
(()=>{
 const report=report=>window.webkit.messageHandlers.stage.postMessage({report});
 let ready=false;
 window.addEventListener('error',e=>report('ERROR '+e.message+' at '+e.lineno));
 let words=new Set(),proto=CanvasRenderingContext2D.prototype,real=proto.fillText;
 proto.fillText=function(str,...args){words.add(String(str).replace(/\s/g,''));return real.apply(this,[str,...args])};
 window.addEventListener('load',()=>{
   let elapsed=0,transition=false;
   const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
   function frame(){
    elapsed++;
    if(elapsed>200){report('TIMEOUT '+[...words].slice(0,4).join(' '));return}
    if(!transition&&elapsed>=12&&words.has('__TITLE__')){
      const area=canvas.getBoundingClientRect();
      if(area.width>area.height&&area.height>100){
       const [x,y]=__POINT__;
       const attrs={pointerId:13,pointerType:'touch',clientX:area.left+area.width*x/960,clientY:area.top+area.height*y/480,bubbles:true};
       for(let name of ['pointerdown','pointerup'])canvas.dispatchEvent(new PointerEvent(name,attrs));
       transition=true;elapsed=0;words.clear();
      }
    }
    if(transition&&elapsed===5)words.clear();
    if(transition&&elapsed>=24&&words.size>1&&!words.has('__TITLE__')){
      let colors=new Set();
      for(let i=1;i<=16;i++)for(let j=1;j<=9;j++)colors.add(ctx.getImageData(i*canvas.width/17,j*canvas.height/10,1,1).data.join(','));
      if(colors.size>3){report('PASS colors='+colors.size+' labels='+words.size);return}
    }
    requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
 });
})();
</script>
"""
def sim(*args):
    return subprocess.check_output(['xcrun','simctl',*map(str,args)],text=True,timeout=180).strip()
def choose():
    devices=json.loads(sim('list','devices','available','--json'))['devices']
    choices=[d for k,ds in devices.items() if 'iOS-' in k for d in ds if d['name'].startswith('iPhone ') and d.get('isAvailable')]
    assert choices,'No iPhone simulator runtime found'
    return next((d for d in choices if d['name']=='iPhone 16'),choices[-1])
def warm_up():
    device=choose()
    print('Preparing',device['name'],flush=True)
    if device['state']=='Shutdown': sim('boot',device['udid'])
def run_test():
    device=choose()
    uid=device['udid']
    print('Testing on',device['name'])
    if device['state']=='Shutdown': sim('boot',uid)
    path=TMP/'Sim'
    path.mkdir()
    source=(ROOT/'app/main.m').read_text()
    marker='NSDictionary *payload=message.body;'
    assert marker in source
    (path/'test.m').write_text(source.replace(marker,marker+hook))
    sdk=out('xcrun','--sdk','iphonesimulator','--show-sdk-path')
    target=platform.machine()+'-apple-ios'+IOS+'-simulator'
    run('xcrun','--sdk','iphonesimulator','clang','-target',target,'-isysroot',sdk,
        '-fobjc-arc','-fmodules','-framework','UIKit','-framework','Foundation','-framework','WebKit',
        '-framework','AVFoundation','-framework','AVFAudio',path/'test.m','-o',path/'shell')
    print('Simulator host compiled, waiting for boot',flush=True)
    ready=subprocess.run(['xcrun','simctl','bootstatus',uid,'-b'],timeout=960,stdout=subprocess.PIPE,text=True)
    print('Boot status',ready.returncode,ready.stdout[-350:],flush=True)
    passed=0
    for (name,title),pt in zip(GAMES,[[661,319],[657,306],[256,300],[662,317],[225,315]]):
        try:
            src=TMP/name/'Payload'/(name+'.app')
            dst=path/src.name
            dst.mkdir()
            with (src/'Info.plist').open('rb') as f: h=plistlib.load(f)
            h.update(CFBundleSupportedPlatforms=['iPhoneSimulator'],DTPlatformName='iphonesimulator')
            for k in ['CFBundleIcons','DTSDKName','UIRequiredDeviceCapabilities']:h.pop(k,None)
            (dst/'Info.plist').write_bytes(plistlib.dumps(h))
            bundle=h['CFBundleIdentifier']
            shutil.copy2(path/'shell',dst/name)
            shutil.copytree(src/'Content',dst/'Content')
            (dst/'Music').mkdir()
            for n in ['00','01']:shutil.copy2(src/'Music'/(n+'.wav'),dst/'Music')
            page=dst/'Content'/'index.html'
            instrument=probe.replace('__TITLE__',title).replace('__POINT__',json.dumps(pt))
            page.write_text(page.read_text().replace('</head>',instrument+'</head>'))
            run('codesign','--force','--sign','-',dst)
            print('Launching',name,flush=True)
            sim('install',uid,dst)
            sim('launch',uid,bundle)
            record=Path(sim('get_app_container',uid,bundle,'data'))/'tmp'/'isles-smoke.txt'
            for i in range(400):
                if record.is_file():break
                time.sleep(.18)
            res=record.read_text() if record.is_file() else 'NO RESULT'
            print('SIMULATOR',name,res,flush=True)
            if res.startswith('PASS ') and 'audio=0.0' not in res and 'landscape=1' in res:
                passed+=1
            sim('terminate',uid,bundle)
        except Exception as error:print('SIMULATOR',name,error)
    sim('shutdown',uid)
    assert passed==len(GAMES),str(passed)+' of '+str(len(GAMES))+' simulator checks passed'

if __name__=='__main__':
    import sys
    if '--preboot' in sys.argv:warm_up()
    else:run_test()
