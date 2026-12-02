import sys,json,numpy as np
from PIL import Image
n=sys.argv[1];m=json.load(open(f'assets/{n}.json'));im=np.array(Image.open(f'assets/{n}.webp').convert('RGBA'))
h=m['h'];rows=im.shape[0]//h
for r in range(rows):
  y0=r*h+int(h*0.85);blk=im[y0:(r+1)*h].astype(int)
  mx=blk[...,:3].max(-1);mn=blk[...,:3].min(-1);bad=(mx>170)&(mx-mn<40)
  im[y0:(r+1)*h][bad,3]=0
Image.fromarray(im).save(f'assets/{n}.webp',quality=86);print('ok',n)
