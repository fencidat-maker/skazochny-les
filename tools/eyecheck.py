import sys,json
from PIL import Image,ImageDraw
n=sys.argv[1];m=json.load(open(f'assets/{n}.json'));s=Image.open(f'assets/{n}.webp').convert('RGBA');cols=m.get('cols',m['n'])
W,H=m['w'],m['h'];k=min(m['n'],16);out=Image.new('RGB',(W*k,int(H*0.45)),(40,50,60))
for i in range(k):
  c,r=i%cols,i//cols;f=s.crop((c*W,r*H,(c+1)*W,r*H+int(H*0.45)));out.paste(f,(i*W,0),f);d=ImageDraw.Draw(out)
  for ex,ey in m['eyes'][i]:d.ellipse([i*W+ex*W-3,ey*H-3,i*W+ex*W+3,ey*H+3],outline=(0,255,0),width=2)
out.save('/tmp/eyes_'+n+'.png')
