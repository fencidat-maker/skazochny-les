import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage
def key(im):
    a=np.asarray(im.convert('RGB')).astype(float);r,g,b=a[...,0],a[...,1],a[...,2]
    gd=g-np.maximum(r,b)  # greenness
    alpha=np.clip(1-(gd-30)/70,0,1)   # gd>100 -> 0, gd<30 -> 1
    # keep only largest blobs
    m=alpha>0.5;lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=4));
    if n:
        sz=ndimage.sum(m,lab,range(1,n+1));keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>sz.max()*0.03]);alpha*=keep
    # despill
    lim=np.maximum(r,b);g2=np.where(g>lim,lim+(g-lim)*0.15,g);a[...,1]=g2
    out=np.dstack([a,alpha*255]).astype('uint8');return Image.fromarray(out,'RGBA')
if __name__=='__main__':
    im=key(Image.open(sys.argv[1]));im=im.crop(im.getbbox());h=int(sys.argv[3]);im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS);im.save(sys.argv[2],'WEBP',quality=88);print(im.size)
