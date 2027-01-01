# Draws the outline of components/MapLoader.tsx from the coast of the map. Needs opencv-python-headless.
# Run from the root of the project: python _ref/carte/scripts/silhouette.py
import cv2,numpy as np
im=cv2.imread('public/map/coast.png');m=(im[:,:,2]>128).astype('uint8')*255
m=cv2.GaussianBlur(m,(0,0),5);m=(m>127).astype('uint8')*255
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
cs=[c for c in sorted(cs,key=cv2.contourArea,reverse=True) if cv2.contourArea(c)>900]
p=np.vstack(cs);x,y,w,h=cv2.boundingRect(p);k=100/max(w,h);out=''
for c in cs:
    a=cv2.approxPolyDP(c,3.2,True)[:,0,:]
    pts=[((px-x)*k+(100-w*k)/2,(py-y)*k+(100-h*k)/2) for px,py in a]
    f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
    out+='M'+'L'.join(f(a)+' '+f(b) for a,b in pts)+'Z'
print(out)
