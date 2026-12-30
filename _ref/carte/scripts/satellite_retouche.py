import numpy as np,cv2
from PIL import Image
out=np.zeros((4,4096,4096),np.uint8)
for t in ('PPC','QPD','PQC','QQD'):
  a=np.load(f'v3_{t}.npy');m=(out[:3].max(0)==0)&(a[:3].max(0)>0);out[:,m]=a[:,m]
alt=cv2.resize(np.asarray(Image.open('/home/user/pde/_ref/carte/relief.png')).astype(np.float32)-32768,(4096,4096),interpolation=cv2.INTER_LINEAR)
rgb=out[:3].transpose(1,2,0).astype(np.float32);water=cv2.GaussianBlur(((out[3]>127)&(alt<30)).astype(np.float32),(0,0),1.5)
# nuages restants sur les terres : très clairs et sans couleur
mx,mn=rgb.max(2),rgb.min(2);cloud=((alt>500)&(((mn>120)&(mx-mn<50))|(out[3]>127))).astype(np.uint8)
cloud=cv2.dilate(cloud,np.ones((9,9),np.uint8));print('nuages restants sur terre: %.3f%% de l image'%(cloud.mean()*100))
ys,xs=np.nonzero(cloud);print('zone', ys.min() if len(ys) else None, ys.max() if len(ys) else None, xs.min() if len(xs) else None, xs.max() if len(xs) else None)
Image.fromarray(cloud*255).resize((700,700)).save('nuages.png')
fixed=cv2.inpaint(rgb.astype(np.uint8),cloud,7,cv2.INPAINT_TELEA).astype(np.float32)
# mer : le large devient une couleur unie, le lagon garde sa vraie couleur
bl=cv2.GaussianBlur(fixed,(0,0),2.5);b2=cv2.GaussianBlur(fixed,(0,0),10);lag=np.clip((b2[...,1]-b2[...,0]-6)/18,0,1)
deep=np.array([14,52,74],np.float32);sea=bl*lag[...,None]+deep*(1-lag[...,None])
res=fixed*(1-water[...,None])+sea*water[...,None]
res=np.clip(res,0,255).astype(np.uint8);np.save('final.npy',res)
im=Image.fromarray(res);im.save('satellite.png');im.resize((1400,1400),Image.LANCZOS).save('apercu3.jpg',quality=88);im.crop((2000,1500,3000,2200)).save('zoom3.jpg',quality=90)
