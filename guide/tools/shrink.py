# Makes the guide's screen pictures smaller: a 192-colour palette (the screens use few colours). Run by capture.js.
import sys,os,glob
from PIL import Image
d=sys.argv[1];n=0;before=after=0
for f in glob.glob(os.path.join(d,'*.png')):
    im=Image.open(f)
    if im.mode=='P':continue  # already done
    before+=os.path.getsize(f)
    im.convert('RGB').quantize(colors=192,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(f,optimize=True)
    after+=os.path.getsize(f);n+=1
print('shrank',n,'pictures',before//1024,'KB ->',after//1024,'KB')
