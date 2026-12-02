import sys,json
import numpy as np
from PIL import Image,ImageFilter
from collections import deque
from scipy import ndimage
def fgmask(im,item=False):
    a=np.asarray(im).astype(int);H,W,_=a.shape
    corner=np.median(np.concatenate([a[:8,:8].reshape(-1,3),a[:8,-8:].reshape(-1,3),a[-8:,:8].reshape(-1,3),a[-8:,-8:].reshape(-1,3)]),axis=0)
    mx=a.max(axis=2);mn=a.min(axis=2)
    near=np.abs(a-corner).max(axis=2)<26
    white=near|((mn>200)&(mx-mn<14))
    if item: white=((mx-mn<22)&(mn>120))|near
    lab,n=ndimage.label(white)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    # enclosed pockets of background color
    for i in range(1,n+1):
        if i in border:continue
        m=lab==i
        if m.sum()>400 and near[m].mean()>0.8:bg|=m
    return ~bg
def save(im,m,box,dst,h):
    al=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    rgba=im.convert('RGBA');rgba.putalpha(al);out=rgba.crop(box)
    if h:out=out.resize((max(1,round(out.width*h/out.height)),h),Image.LANCZOS)
    out.save(dst,'WEBP',quality=86);return out.size
src,mode=sys.argv[1],sys.argv[2];im=Image.open(src).convert('RGB');m=fgmask(im,item=mode=='items')
if mode=='items':mode='multi'
if mode=='one':
    dst,h=sys.argv[3],int(sys.argv[4]);lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=6))
    sizes=ndimage.sum(m,lab,range(1,n+1));keep=np.zeros_like(m)
    for i,s in enumerate(sizes):
        if s>sizes.max()*0.03:keep|=(lab==i+1)
    m=m&keep;ys,xs=np.where(m);box=(xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3);print(dst,save(im,m,box,dst,h))
else:
    outs=sys.argv[3].split(',');h=[int(x) for x in sys.argv[4].split(',')]
    lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=10));sizes=ndimage.sum(m,lab,range(1,n+1))
    idx=[i+1 for i in np.argsort(-sizes)[:len(outs)]]
    objs=sorted(idx,key=lambda i:np.where(lab==i)[1].mean())
    for i,dst,hh in zip(objs,outs,h):
        mm=m&(lab==i);ys,xs=np.where(mm);box=(xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3);print(dst,save(im,mm,box,dst,hh))
