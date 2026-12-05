"""Render the original icon with Python's standard library (no external dependencies)."""
import math
import struct
import sys
import zlib

size = int(sys.argv[1])
out = sys.argv[2]
assert size in (16, 32, 48, 128)

def rounded(x, y, left, top, right, bottom, r):
    cx = max(left+r, min(x, right-r))
    cy = max(top+r, min(y, bottom-r))
    return left <= x <= right and top <= y <= bottom and (x-cx)**2+(y-cy)**2 <= r*r

def segment(x, y, ax, ay, bx, by):
    t=max(0,min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)))
    return math.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay))

def sample(x,y):
    green=(40,84,62,255)
    white=(255,255,255,255)
    if not rounded(x,y,0,0,128,128,28):
        return (0,0,0,0)
    c=green
    if rounded(x,y,25.5,19.5,88.5,99.5,13.5) and not rounded(x,y,32.5,26.5,81.5,92.5,6.5):
        c=white
    if segment(x,y,43,45,71,45)<=3.5 or segment(x,y,43,59,61,59)<=3.5:
        c=white
    d=math.hypot(x-84,y-84)
    if d<=24.5:
        c=white if d>=17.5 else green
    if segment(x,y,99,99,112,112)<=3.5:
        c=white
    return c

raw=bytearray()
for y in range(size):
    raw.append(0)
    for x in range(size):
        samples=[sample((x+(i+.5)/4)*128/size,(y+(j+.5)/4)*128/size) for i in range(4) for j in range(4)]
        alpha=sum(s[3] for s in samples)
        raw.extend([round(sum(s[k]*s[3] for s in samples)/alpha) if alpha else 0 for k in range(3)]+[round(alpha/16)])
def chunk(tag,data):
    return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data)&0xffffffff)
with open(out,'wb') as f:
    f.write(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
