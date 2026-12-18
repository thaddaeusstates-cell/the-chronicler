from PIL import Image,ImageDraw,ImageFilter
import math,io,base64,json,random
from pathlib import Path
classes={'Barbarian':'axe','Bard':'lyre','Cleric':'sun','Druid':'leaf','Fighter':'sword','Monk':'fist','Paladin':'shield','Ranger':'bow','Rogue':'dagger','Sorcerer':'flame','Warlock':'eye','Wizard':'book','Runeforger':'rune','Conduit':'bolt','Harbinger':'hourglass'}
species=['Human','Elf','Dwarf','Gnome','Halfling','Dragonborn','Orc','Goliath','Tiefling','Half-Elf','Half-Orc']
palette=['#b76a47','#c3a06b','#d5b56d','#78a888','#8faab4','#c49b7b','#c7b66b','#839a80','#ac929a','#ba725a','#9277ad','#7c9fbd','#be9e63','#65b7bf','#9a86af']
def art(name,kind,index):
 rng=random.Random(name); im=Image.new('RGB',(256,256));px=im.load()
 for y in range(256):
  for x in range(256):
   r=math.hypot(x-128,y-111)/181; noise=rng.randrange(-3,4);px[x,y]=(max(0,int(36-21*r)+noise),max(0,int(44-24*r)+noise),max(0,int(48-25*r)+noise))
 d=ImageDraw.Draw(im);c=palette[index%len(palette)]; gold='#cbb17b'; dark='#141c24'; light='#e9dec4'
 def line(pts,w=7,fill=c):d.line(pts,fill=fill,width=w,joint='curve')
 def poly(pts,fill=c):d.polygon(pts,fill=fill)
 def oval(b,fill=c,outline=None,width=1):d.ellipse(b,fill=fill,outline=outline,width=width)
 d.ellipse((12,12,244,244),outline='#4b5152',width=2);d.ellipse((19,19,237,237),outline=gold,width=3);d.ellipse((27,27,229,229),outline='#615748',width=1)
 for a in range(0,360,45):
  x=128+105*math.cos(math.radians(a));y=128+105*math.sin(math.radians(a));oval((x-2,y-2,x+2,y+2),gold)
 if kind=='species':
  # Stylized archetype silhouette, not canonical illustration.
  skin=c; ears=name in ['Elf','Half-Elf','Gnome','Orc','Half-Orc','Tiefling']; dwarf=name=='Dwarf'; heavy=name in ['Orc','Half-Orc','Goliath','Dwarf']
  poly([(52,210),(65,176),(99,160),(157,160),(192,176),(204,210)],'#4b5864')
  d.arc((77,148,179,212),0,180,fill=gold,width=4)
  if name=='Dragonborn':
   poly([(83,74),(115,50),(153,63),(179,93),(176,122),(197,130),(171,151),(144,159),(145,180),(111,180),(98,152),(78,116)],skin)
   poly([(86,86),(63,51),(105,65),(121,46),(137,72)],gold);line([(116,104),(140,96),(155,103)],4,dark);line([(151,142),(182,138)],3,dark)
  else:
   if name=='Tiefling':
    poly([(96,85),(62,56),(70,35),(94,55),(114,76)],gold);poly([(160,85),(194,56),(186,35),(162,55),(142,76)],gold)
   if ears:poly([(91,112),(58,85),(79,137),(99,143)],skin);poly([(165,112),(198,85),(177,137),(157,143)],skin)
   oval((80 if heavy else 91,66,176 if heavy else 165,168),skin)
   poly([(92,150),(102,178),(154,178),(164,150)],skin)
   if name not in ['Goliath','Orc','Half-Orc']:poly([(83,112),(80,82),(96,62),(128,53),(160,62),(176,82),(169,112),(155,82),(127,92),(101,80)],'#33323b')
   if dwarf:poly([(86,125),(99,142),(128,135),(157,142),(170,125),(156,174),(128,192),(100,174)],'#6c4d38');line([(113,158),(143,158)],4,gold)
   else:line([(115,146),(142,146)],3,dark)
   line([(101,114),(116,111)],4,dark);line([(140,111),(155,114)],4,dark);line([(129,115),(125,135),(133,135)],3,dark)
   if name in ['Orc','Half-Orc']:poly([(106,147),(109,128),(117,147)],light);poly([(139,147),(147,128),(150,147)],light)
   if name=='Goliath':line([(111,75),(121,99),(115,110)],5,dark);line([(150,76),(141,99)],4,dark)
 elif kind=='axe':
  line([(83,193),(168,71)],14);poly([(152,78),(122,54),(81,61),(57,103),(78,127),(110,113),(135,92),(155,104),(179,91),(189,71)],c)
 elif kind in ['sword','dagger']:
  poly([(128,43),(149,79),(142,156),(114,156),(107,79)],c);line([(128,55),(128,151)],3,light);line([(90,158),(166,158)],10,gold);line([(128,160),(128,197)],12);oval((116,190,140,213),gold)
  if kind=='dagger':poly([(128,43),(142,96),(128,135),(114,96)],light)
 elif kind=='lyre':
  d.arc((64,50,192,188),0,180,fill=c,width=12);line([(67,117),(89,65),(105,74),(101,98)],10);line([(189,117),(167,65),(151,74),(155,98)],10);line([(80,103),(176,103)],8,gold)
  for x in range(100,159,14):line([(x,105),(x,168)],3,light)
 elif kind=='sun':
  oval((91,91,165,165),c);oval((105,105,151,151),dark)
  for a in range(0,360,30):
   k=math.radians(a);line([(128+44*math.cos(k),128+44*math.sin(k)),(128+81*math.cos(k),128+81*math.sin(k))],7)
 elif kind=='leaf':
  poly([(72,177),(83,108),(127,59),(191,52),(177,116),(137,166)],c);line([(64,190),(178,65)],6,light)
  for a,b in [((100,150),(97,113)),((128,119),(127,83)),((128,119),(164,121)),((101,150),(135,154))]:line([a,b],4,dark)
 elif kind=='shield':
  poly([(128,53),(184,75),(176,146),(158,174),(128,198),(98,174),(80,146),(72,75)],c);poly([(128,66),(171,84),(163,145),(128,182),(93,145),(85,84)],dark);line([(128,88),(128,161)],8);line([(101,115),(155,115)],8)
 elif kind=='bow':
  d.arc((60,49,189,207),-100,100,fill=c,width=10);line([(111,53),(111,202)],3,light);line([(70,128),(191,128)],5,gold);poly([(192,128),(174,115),(174,141)],gold)
 elif kind=='fist':
  poly([(88,189),(82,144),(66,122),(74,102),(94,109),(96,65),(111,59),(124,71),(136,56),(151,66),(157,83),(171,73),(183,86),(181,136),(166,160),(158,189)],c)
  for x in [112,136,157]:line([(x,82),(x,125)],4,dark)
 elif kind=='flame':
  poly([(128,46),(145,81),(143,107),(166,88),(182,119),(182,151),(164,180),(128,199),(91,180),(75,148),(82,116),(108,82),(105,128)],c);poly([(128,114),(147,145),(146,169),(128,183),(109,169),(112,145)],light)
 elif kind=='eye':
  poly([(52,128),(82,99),(128,82),(174,99),(204,128),(174,157),(128,174),(82,157)],c);oval((97,97,159,159),dark);oval((113,113,143,143),light);line([(128,47),(128,69)],5,gold);line([(128,187),(128,209)],5,gold)
 elif kind=='book':
  poly([(53,78),(95,72),(128,86),(161,72),(203,78),(203,172),(160,165),(128,180),(96,165),(53,172)],c);line([(128,86),(128,179)],6,dark)
  for y in [100,118,136]:line([(70,y),(111,y+4)],4,dark);line([(145,y+4),(186,y)],4,dark)
 elif kind=='rune':
  poly([(128,52),(194,90),(194,166),(128,204),(62,166),(62,90)],c);poly([(128,66),(180,98),(180,156),(128,190),(76,156),(76,98)],dark);line([(108,163),(108,88),(147,111),(108,135),(149,163)],9)
 elif kind=='bolt':
  poly([(143,45),(78,139),(121,139),(109,211),(183,112),(138,112)],c);line([(144,55),(106,120)],3,light)
 elif kind=='hourglass':
  line([(76,67),(180,67)],12);line([(76,189),(180,189)],12);line([(90,74),(101,104),(128,128),(155,104),(166,74)],7);line([(90,182),(101,152),(128,128),(155,152),(166,182)],7);poly([(101,176),(128,146),(155,176)],gold);poly([(105,92),(128,113),(151,92)],gold)
 elif kind=='crystal':
  poly([(128,48),(170,104),(148,192),(104,192),(86,104)],c);poly([(128,48),(128,192),(86,104)],light);line([(128,48),(128,192)],4,dark)
 elif kind=='beast':
  poly([(77,103),(49,73),(65,128),(87,141),(92,174),(128,193),(164,174),(169,141),(191,128),(207,73),(179,103),(158,64),(128,53),(98,64)],c);poly([(87,112),(109,98),(128,112),(147,98),(169,112),(155,157),(128,171),(101,157)],dark);line([(105,120),(117,118)],4,light);line([(139,118),(151,120)],4,light)
 elif kind=='wave':
  for y in [91,128,165]:
   pts=[(x,y+int(14*math.sin((x-55)/22))) for x in range(55,202,3)];line(pts,8,c)
 elif kind=='mountain':
  poly([(49,179),(116,61),(148,123),(170,83),(207,179)],c);poly([(116,61),(95,99),(113,91),(132,107)],light);line([(55,180),(200,180)],5,gold)
 elif kind=='phase':
  for offset,shade in [(-16,'#596479'),(16,'#a1a9b5'),(0,c)]:d.ellipse((78+offset,65,178+offset,182),outline=shade,width=7)
 elif kind=='crescent':
  oval((63,55,193,195),c);oval((101,44,205,165),dark);oval((151,86,160,95),light)
 elif kind=='otter':
  oval((68,65,101,104),c);oval((155,65,188,104),c);oval((78,66,178,185),c);oval((92,126,164,172),light);oval((119,124,137,139),dark);oval((101,106,112,117),dark);oval((144,106,155,117),dark);line([(117,145),(92,139),(71,138)],3,dark);line([(139,145),(164,139),(185,138)],3,dark)
 elif kind=='gear':
  for a in range(0,360,45):
   k=math.radians(a);x=128+67*math.cos(k);y=128+67*math.sin(k);d.rectangle((x-12,y-12,x+12,y+12),fill=c)
  oval((67,67,189,189),c);oval((99,99,157,157),dark);oval((113,113,143,143),gold)
 elif kind=='mushroom':
  poly([(112,120),(144,120),(151,188),(105,188)],light);d.pieslice((51,51,205,173),180,360,fill=c);line([(51,112),(205,112)],5,gold)
  for x,y in [(97,86),(129,71),(156,93)]:oval((x-6,y-6,x+6,y+6),light)
 elif kind=='star':
  poly([(128,46),(143,106),(202,128),(143,146),(128,210),(113,146),(54,128),(113,106)],c);oval((118,118,138,138),light)
 elif kind=='shell':
  poly([(128,50),(178,78),(193,129),(172,177),(128,203),(84,177),(63,129),(78,78)],c);poly([(128,85),(165,107),(165,150),(128,171),(91,150),(91,107)],dark);line([(128,50),(128,85)],5,dark);line([(178,78),(165,107)],5,dark);line([(172,177),(165,150)],5,dark);line([(128,203),(128,171)],5,dark);line([(84,177),(91,150)],5,dark);line([(78,78),(91,107)],5,dark)
 buf=io.BytesIO();im.save(buf,'JPEG',quality=87,optimize=True);return 'data:image/jpeg;base64,'+base64.b64encode(buf.getvalue()).decode()
data=[{'name':n,'group':'Classes','src':art(n,k,i)} for i,(n,k) in enumerate(classes.items())]+[{'name':n,'group':'Species','src':art(n,'species',i)} for i,n in enumerate(species)]
original_species={'Chimera':'eye','Eylith':'crystal','Verdari':'beast','Thalren':'wave','Kharuun':'mountain','Vespari':'phase','Remnant':'crescent','Lutari':'otter','Artifex':'gear','Thallori':'mushroom','Aethari':'star','Tharun':'shell'}
data += [{'name':n,'group':'Original species','src':art(n,k,i)} for i,(n,k) in enumerate(original_species.items())]
Path(__file__).resolve().parents[1].joinpath('portrait-presets.js').write_text('/* Original illustrated emblem and archetype starter tokens. */\nwindow.ChroniclerPortraitPresets = '+json.dumps(data,separators=(',',':'))+';\n')
print('tokens',len(data))
