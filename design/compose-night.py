from PIL import Image,ImageOps,ImageDraw,ImageFont
from pathlib import Path
art=Image.open('app/public/assets/night-valais-keyart.webp').convert('RGB')
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for name,size in [('night-valais-cover.png',(1024,683)),('night-valais-og.png',(1200,630))]:
 w,h=size
 bg=Image.new('RGB',size,'#122036')
 crop=ImageOps.fit(art,(int(w*.72),h),centering=(.5,.66))
 bg.paste(crop,(int(w*.28),0))
 shade=Image.new('RGBA',size)
 sd=ImageDraw.Draw(shade)
 for x in range(w):
  alpha=int(255*max(0,min(1,(w*.72-x)/(w*.5))))
  sd.line((x,0,x,h),fill=(14,25,44,alpha))
 bg=Image.alpha_composite(bg.convert('RGBA'),shade)
 d=ImageDraw.Draw(bg)
 small=ImageFont.truetype(font,int(h*.024));big=ImageFont.truetype(font,int(h*.21));title=ImageFont.truetype(font,int(h*.12))
 d.text((w*.065,h*.13),'VALAIS / WALLIS',font=small,fill='#edc18a')
 d.text((w*.055,h*.21),'117',font=big,fill='#fff5e7',stroke_width=1)
 d.text((w*.06,h*.44),'NIGHT',font=title,fill='#fff5e7')
 d.text((w*.06,h*.565),'SHIFT',font=title,fill='#fff5e7')
 d.rectangle((w*.065,h*.79,w*.065+50,h*.795),fill='#edbc7c')
 d.text((w*.065,h*.84),'DEIN REVIER. DEINE ENTSCHEIDUNGEN.',font=ImageFont.truetype(font,int(h*.022)),fill='#ddd9d3')
 bg.convert('RGB').save('app/public/assets/'+name,optimize=True)

