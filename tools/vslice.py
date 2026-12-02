# usage: vslice.py video outname mode(N frames) [cycle|range] TH cols
import sys,os,glob,subprocess,json
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
from chroma import key
vid,name,N,mode,TH,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],int(sys.argv[5]),int(sys.argv[6])
d=f'/home/claude/game2/raw/fr_{name}';os.makedirs(d,exist_ok=True)
for f in glob.glob(d+'/*.png'):os.remove(f)
subprocess.run(['ffmpeg','-loglevel','error','-i',vid,d+'/%04d.png'],check=True)
files=sorted(glob.glob(d+'/*.png'));n=len(files)
if mode=='cycle':
    small=[np.asarray(Image.open(f).convert('L').resize((96,96))).astype(float) for f in files]
    best=sorted((np.mean([np.abs(small[i]-small[i+l]).mean() for i in range(n//6,n-l-n//10)]),l) for l in range(10,min(70,n//2)))
    P=best[0][1];s=n//3;idx=[0]+[s+round(i*P/N) for i in range(N)];print('period',P)
elif mode=='loop':
    idx=[round(i*(n-1)/N) for i in range(N)]
else:
    idx=[round(i*(n-1)/(N-1)) for i in range(N)]
keyed=[key(Image.open(files[i])) for i in idx];al=[np.asarray(k)[...,3]>128 for k in keyed]
u=np.zeros_like(al[0])
for a in al:u|=a
yy,xx=np.where(u);y0,y1,x0,x1=max(0,yy.min()-3),yy.max()+4,max(0,xx.min()-3),xx.max()+4
r0=np.where(al[0][y0:y1,x0:x1].any(axis=1))[0];h0=(r0.max()-r0.min())/(y1-y0)
xs=[np.where(a[y0:y1,x0:x1])[1].mean() for a in al];ax=float(np.mean(xs))/(x1-x0)
tw=round((x1-x0)*TH/(y1-y0));rows=(len(idx)+cols-1)//cols;sheet=Image.new('RGBA',(tw*cols,TH*rows))
for i,k in enumerate(keyed):sheet.paste(k.crop((x0,y0,x1,y1)).resize((tw,TH),Image.LANCZOS),((i%cols)*tw,(i//cols)*TH))
sheet.save(f'/home/claude/game2/assets/{name}.webp','WEBP',quality=84)
meta={'w':tw,'h':TH,'n':len(idx),'cols':cols,'ax':round(ax,3),'h0':round(float(h0),3)}
json.dump(meta,open(f'/home/claude/game2/assets/{name}.json','w'));print(meta,os.path.getsize(f'/home/claude/game2/assets/{name}.webp')//1024,'KB')
bg=Image.new('RGBA',sheet.size,(30,40,45,255));bg.alpha_composite(sheet);bg.thumbnail((1400,1400));bg.save(f'/home/claude/game2/raw/sheet_{name}.png')
