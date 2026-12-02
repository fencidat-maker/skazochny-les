# usage: eyetrack.py sheetname x1 y1 x2 y2   (eye px in frame 0) -> writes 'eyes' into assets/<name>.json
import sys,json,numpy as np
from PIL import Image
n=sys.argv[1];e=[(float(sys.argv[2]),float(sys.argv[3])),(float(sys.argv[4]),float(sys.argv[5]))]
m=json.load(open(f'assets/{n}.json'));im=np.asarray(Image.open(f'assets/{n}.webp').convert('RGBA')).astype(float)
cols=m.get('cols',m['n']);W,H=m['w'],m['h']
def fr(i):c,r=i%cols,i//cols;return im[r*H:(r+1)*H,c*W:(c+1)*W]
cx,cy=(e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2;R=int(max(18,abs(e[1][0]-e[0][0])*1.8))
f0=fr(0);x0,y0=int(cx),int(cy);T=f0[y0-R:y0+R,x0-R:x0+R]
out=[];prev=(0,0)
for i in range(m['n']):
  F=fr(i);best=None
  for dy in range(-45,46):
    for dx in range(-45,46):
      ys,xs=y0+dy-R,x0+dx-R
      if ys<0 or xs<0 or ys+2*R>H or xs+2*R>W:continue
      P=F[ys:ys+2*R,xs:xs+2*R];s=((P-T)**2).mean()+0.5*((dx-prev[0])**2+(dy-prev[1])**2)
      if best is None or s<best[0]:best=(s,dx,dy)
  _,dx,dy=best;prev=(dx,dy);T=0.5*T+0.5*F[y0+dy-R:y0+dy+R,x0+dx-R:x0+dx+R]
  out.append([[round((p[0]+dx)/W,4),round((p[1]+dy)/H,4)] for p in e])
m['eyes']=out;json.dump(m,open(f'assets/{n}.json','w'));print(n,[(round(o[0][0]*W),round(o[0][1]*H)) for o in out])
