import sys,os,glob,subprocess,json
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
from chroma import key
vid,N=sys.argv[1],int(sys.argv[2])
d='/home/claude/game2/raw/fr_ghoul';os.makedirs(d,exist_ok=True)
for f in glob.glob(d+'/*.png'):os.remove(f)
subprocess.run(['ffmpeg','-loglevel','error','-i',vid,d+'/%04d.png'],check=True)
files=sorted(glob.glob(d+'/*.png'));ims=[Image.open(f).convert('RGB') for f in files];n=len(ims)
small=[np.asarray(im.convert('L').resize((96,96))).astype(float) for im in ims]
best=sorted((np.mean([np.abs(small[i]-small[i+l]).mean() for i in range(n//6,n-l-n//10)]),l) for l in range(12,min(70,n//2)))
P=int(sys.argv[3]) if len(sys.argv)>3 else best[0][1];print('lags',[(round(a,2),l) for a,l in best[:5]],'P',P)
s=n//3;idx=[s+round(i*P/N) for i in range(N)];sel=[ims[0]]+[ims[i] for i in idx]
keyed=[key(im) for im in sel];al=[np.asarray(k)[...,3]>128 for k in keyed]
u=np.zeros_like(al[0])
for a in al:u|=a
yy,xx=np.where(u);y0,y1,x0,x1=yy.min()-3,yy.max()+4,xx.min()-3,xx.max()+4
xs=[np.where(a[y0:y1,x0:x1][int((y1-y0)*0.45):int((y1-y0)*0.7)])[1].mean() for a in al];ax=float(np.mean(xs))/(x1-x0)
TH=300;tw=round((x1-x0)*TH/(y1-y0));sheet=Image.new('RGBA',(tw*len(sel),TH))
for i,k in enumerate(keyed):sheet.paste(k.crop((x0,y0,x1,y1)).resize((tw,TH),Image.LANCZOS),(i*tw,0))
sheet.save('/home/claude/game2/assets/ghoul_walk.webp','WEBP',quality=84)
json.dump({'w':tw,'h':TH,'n':len(sel),'ax':round(ax,3)},open('/home/claude/game2/assets/ghoul_walk.json','w'))
bg=Image.new('RGBA',(sheet.width,TH),(30,40,45,255));bg.alpha_composite(sheet);bg.resize((sheet.width//2,TH//2)).save('/home/claude/game2/raw/ghoul_sheet.png')
print(tw,TH,len(sel),round(ax,3),os.path.getsize('/home/claude/game2/assets/ghoul_walk.webp')//1024,'KB')
