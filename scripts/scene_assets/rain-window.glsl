out vec4 o;
float boxMask(vec2 p,vec2 c,vec2 b,float blur){return 1.-smoothstep(-blur,blur,sdBox(p-c,b));}
void main(){
  float phase=uTime*TAU/12.;
  vec2 p=P(); p.x+=sin(phase)*.008; p.y+=cos(phase)*.003;
  vec3 sky=mix(hex(0x142D39),hex(0x34535B),sat(p.y+.5));
  vec3 col=sky;
  for(int i=0;i<15;i++){
    float h=hash11(float(i)+12.);
    float x=-.84+float(i)*.125;
    float top=-.1+h*.39;
    float b=boxMask(p,vec2(x,(top-.4)*.5),vec2(.058,(top+.4)*.5),.005);
    col=mix(col,hex(0x152B32)*(0.75+h*.6),b*.9);
    for(int j=0;j<6;j++){
      float y=top-.035-float(j)*.055;
      for(int k=0;k<2;k++){
        float light=step(.42,hash11(float(i*23+j*5+k)));
        float window=boxMask(p,vec2(x-.027+float(k)*.05,y),vec2(.009,.014),.004);
        col+=hex(0xE4B67C)*window*light*.55;
      }
    }
  }
  float road=1.-smoothstep(-.30,-.23,p.y);
  col=mix(col,hex(0x203B42),road*.7);
  for(int i=0;i<14;i++){
    float id=float(i); float x=-.82+hash11(id+43.)*1.64;
    float y=-.19+hash11(id+6.)*.13;
    vec2 q=p-vec2(x,y);
    vec3 light=mix(hex(0x9ECCD2),hex(0xF8BD73),step(.35,hash11(id)));
    col+=light*exp(-length(q)*54.)*.6;
    col+=light*exp(-abs(q.x)*110.-abs(p.y+.29)*22.)*.08*road;
  }
  for(int i=0;i<56;i++){
    float id=float(i); float rate=1.+floor(hash11(id+55.)*3.);
    float y=.5-fract(hash11(id+33.)+uTime/12.*rate);
    float x=-.80+hash11(id+77.)*1.6;
    float d=sdSeg(p,vec2(x,y),vec2(x+.007,y+.038));
    float streak=exp(-d*850.)*.14;
    col+=hex(0xB5D6D6)*streak;
  }
  float glass=boxMask(p,vec2(0.,.07),vec2(.74,.39),.002);
  vec3 wall=hex(0x594738)*(.8+exp(-length(p-vec2(.6,.3))*2.)*.5);
  col=mix(wall,col,glass);
  float frame=max(boxMask(p,vec2(0.,.07),vec2(.012,.4),.002),boxMask(p,vec2(0.,.09),vec2(.75,.009),.002));
  frame=max(frame,boxMask(p,vec2(0.,-.315),vec2(.77,.018),.003));
  col=mix(col,hex(0x654B35),frame);
  for(int i=0;i<2;i++){
    float x=i==0?-.59:.59;
    col+=hex(0xF7B364)*exp(-length((p-vec2(x,.32))*vec2(1.,.6))*13.)*.55;
    col=mix(col,hex(0x3E322D),boxMask(p,vec2(x,.46),vec2(.002,.15),.001));
    float shade=boxMask(p,vec2(x,.33),vec2(.062,.018),.006);
    col=mix(col,hex(0x302E2A),shade);
    col+=hex(0xFFE0A1)*exp(-length((p-vec2(x,.31))*vec2(1.,3.))*100.)*2.;
  }
  float table=1.-smoothstep(-.365,-.35,p.y);
  vec3 wood=hex(0x7B573A)*(.85+.06*sin(p.y*700.+sin(p.x*8.)));
  col=mix(col,wood,table);
  float saucer=1.-smoothstep(.98,1.04,length((p-vec2(.46,-.435))/vec2(.12,.019)));
  col=mix(col,hex(0xB6A28B),saucer);
  float handle=stroke(sdCircle(p-vec2(.535,-.385),.032),.007);
  col=mix(col,hex(0xE7D6B8),handle);
  float cup=boxMask(p,vec2(.46,-.388),vec2(.061,.042),.008);
  col=mix(col,hex(0xE7D6B8),cup);
  float coffee=1.-smoothstep(.96,1.04,length((p-vec2(.46,-.348))/vec2(.057,.011)));
  col=mix(col,hex(0x4B3026),coffee);
  for(int i=0;i<3;i++){
    float id=float(i); float y=fract(uTime/12.+id/3.)*.17-.33;
    float x=.46+sin(phase+id*2.+(p.y+.3)*18.)*.012;
    float steam=exp(-pow((p.x-x)*180.,2.))*exp(-pow((p.y-y)*44.,2.));
    col+=hex(0xEFE5CC)*steam*.12;
  }
  for(int i=0;i<10;i++){
    float id=float(i); vec2 center=vec2(-.67+sin(id*2.)*.035,-.31+id*.011);
    float leaf=1.-smoothstep(.95,1.05,length((p-center)*rot(id*2.)/vec2(.047,.012)));
    col=mix(col,hex(0x263C32),leaf);
  }
  o=vec4(col,1.);
}
