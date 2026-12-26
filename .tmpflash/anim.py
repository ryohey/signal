import subprocess,time,os,json,sys,ctypes,glob,shutil,urllib.request,zipfile,platform
from ctypes import wintypes
u=ctypes.windll.user32
class AI(ctypes.Structure): _fields_=[('cb',wintypes.UINT),('i',ctypes.c_int)]
a=AI(8,1); print('SETANIM',u.SystemParametersInfoW(0x49,8,ctypes.byref(a),3)); print('CLIENTANIM',u.SystemParametersInfoW(0x1043,0,ctypes.c_void_p(1),3))
v=ctypes.c_int(); u.SystemParametersInfoW(0x1042,0,ctypes.byref(v),0); print('client animation is',v.value,platform.platform(),platform.machine())
subprocess.run(['powershell','-c','(New-Object -ComObject Shell.Application).MinimizeAll()']); time.sleep(1)
W=u.GetSystemMetrics(0);H=u.GetSystemMetrics(1);print('screen',W,H)
src=glob.glob(r'electron\out\signal-win32-*')[0]; arch=src.rsplit('-',1)[1]
z=os.path.join(os.environ['RUNNER_TEMP'],'e45.zip'); urllib.request.urlretrieve(f'https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-win32-{arch}.zip',z)
new=os.path.join(os.environ['RUNNER_TEMP'],'e45'); zipfile.ZipFile(z).extractall(new); os.rename(new+r'\electron.exe',new+r'\signal.exe')
shutil.copytree(src+r'\resources\app',new+r'\resources\app')
D=open(src+r'\resources\app\dist\index.js',encoding='utf8').read()
k='mainWindowState.manage(window);\n        window.show();'
assert D.count(k)==1
def F(ms): return D.replace(k,'window.setOpacity(0); mainWindowState.manage(window);\n        window.show(); setTimeout(()=>window.setOpacity(1),%d);'%ms)
X,Y,w,h=W//2-100,H//2-60,200,120
def rec(name,dir,code):
    open(dir+r'\resources\app\dist\index.js','w',encoding='utf8').write(code)
    ud=os.path.join(os.environ['RUNNER_TEMP'],'ud-'+os.path.basename(dir)); os.makedirs(ud,exist_ok=True)
    f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','gdigrab','-framerate','60','-offset_x',str(X),'-offset_y',str(Y),'-video_size',f'{w}x{h}','-i','desktop','-t','6','-vf','scale=20:12:flags=area','-pix_fmt','gray','-f','rawvideo','o.raw'],creationflags=subprocess.HIGH_PRIORITY_CLASS)
    time.sleep(1)
    p=subprocess.Popen([dir+r'\signal.exe','--user-data-dir='+ud],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    f.wait(); subprocess.run(['taskkill','/PID',str(p.pid),'/T','/F'],stdout=subprocess.DEVNULL); time.sleep(1)
    d=open('o.raw','rb').read(); s=240; seq=[]; last=-99
    for i in range(len(d)//s):
        m=sum(d[i*s:i*s+s])//s
        if abs(m-last)>=4: seq.append(f'{i*1000//60}:{m}'); last=m
    print('==',name,len(d)//s,'frames',' '.join(seq[:30]),flush=True)
rec('warm31',src,D); rec('warm45',new,D)
for r in range(1,5):
    rec(f'E31-now-{r}',src,D); rec(f'E45-now-{r}',new,D); rec(f'E31-opacity100-{r}',src,F(100)); rec(f'E31-opacity0-{r}',src,F(0)); rec(f'E45-opacity100-{r}',new,F(100))
