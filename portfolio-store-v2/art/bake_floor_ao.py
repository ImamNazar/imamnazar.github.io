"""Bake static floor ambient occlusion using deterministic hemisphere ray tests.
Uses simplified architectural occluders in the same coordinate system as world.ts.
Produces a portable grayscale PNG, not a full global-illumination lightmap.
"""
import numpy as np
import math, os, sys, struct, zlib

W,H=192,144
# x,z floor bounds: align with the Three.js plane's UVs
xs=np.linspace(-4.18,4.18,W); zs=np.linspace(-3.54,2.24,H)
X,Z=np.meshgrid(xs,zs)
origin=np.stack((X.ravel(),np.full(W*H,.258),Z.ravel()),axis=1)
# Static furniture/walls only. Dynamic objects excluded.
boxes=[
 (0,2.05,-3.53,8.5,3.68,.25),(-4.2,2.05,-.65,.25,3.68,5.75),
 (-2.05,1.64,-2.80,3.15,2.7,.64),(2,1.64,-2.8,3.05,2.7,.64),
 (-2.2,.76,.44,2.15,1.03,.78),(.04,.65,-1.95,1.42,.85,.8),
 (2.56,.78,.73,2.3,1.09,.9),
 (-4.08,1.99,2.19,.24,3.65,.24),(4.08,1.99,2.19,.24,3.65,.24)
]
bounds=[(np.array([x-w/2,y-h/2,z-d/2]),np.array([x+w/2,y+h/2,z+d/2])) for x,y,z,w,h,d in boxes]
N=48
occlusion=np.zeros(W*H)
for i in range(N):
    # Cosine-weighted hemisphere with golden-angle azimuth.
    u=(i+.5)/N
    phi=i*math.pi*(3-math.sqrt(5))
    direction=np.array([math.sqrt(u)*math.cos(phi),math.sqrt(1-u),math.sqrt(u)*math.sin(phi)])
    direction=np.where(np.abs(direction)<1e-8,1e-8,direction)
    nearest=np.full(W*H,2.4)
    for lo,hi in bounds:
        a=(lo-origin)/direction;b=(hi-origin)/direction
        near=np.minimum(a,b).max(axis=1);far=np.maximum(a,b).min(axis=1)
        hit=(far>=np.maximum(near,0))&(far>0)
        nearest=np.minimum(nearest,np.where(hit,np.maximum(near,0),2.4))
    occlusion+=np.maximum(0,1-nearest/2.4)**1.5
# White leaves the base material unchanged; gray softens the contact zones.
pixels=np.round(255*(1-.48*occlusion/N)).astype(np.uint8).reshape(H,W)
def chunk(name,data):
    return struct.pack('>I',len(data))+name+data+struct.pack('>I',zlib.crc32(name+data)&0xffffffff)
out=sys.argv[1] if len(sys.argv)>1 else 'public/models/floor-ao.png'
os.makedirs(os.path.dirname(out),exist_ok=True)
raw=b''.join(b'\x00'+row.tobytes() for row in pixels)
with open(out,'wb') as f:
    f.write(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W,H,8,0,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b''))
print('FLOOR AO BAKED:',out,'range',int(pixels.min()),int(pixels.max()))
