'use strict';
function backdrop(g){
 scrollPaper??=ricePaper();c.drawImage(scrollPaper,-45-(g.cam.x-g.width/2)*.09,0,730,360)
}
function platforms(g){
 const {hue,sun}=g.stage,t=g.clock;
 rect(-650,310,g.width+1300,500,hue);rect(0,310,g.width,2,'#ffedbe');
 for(let x=0;x<g.width;x+=30)stroke60('#fff5ca44',1,x,312,x-9,317,x+18,320);
 for(let [l,r,h,type,on,ttl] of g.tiles){
  if(!on){stroke60('#fff8d96b',1,l,h,r,h);continue}
  const ice=type==='ice',color=ice?'#a8efef':hue;
  if(type==='swing')for(let x of [l+8,r-8])stroke60(hue,1.3,x,h,x-Math.sin(t/58)*40,0);
  if(type==='rock')poly(hue,l,h,r,h,r,310,l,310);
  poly(color,l-3,h+1,r+4,h,r-8,h+7,l+15,h+9,l-3,h+4);
  if(type==='raft')for(let x=l+8;x<r;x+=14)stroke60('#c49c5f',2,x,h,x-2,h+6);
  if(type==='fragile')for(let x=l+15;x<r;x+=34)stroke60('#fff2da',1,x,h,x+4,h+3,x-1,h+8);
  if(type==='lift')for(let x of [l+7,r-7])stroke60('#ffc581',1,x-3,h+5,x,h+2,x+3,h+5);
  stroke60('#152021',3,l,h,r,h);stroke60(g.chaos&&ttl<40&&t%10<5?'#ff5343':'#fff5c4',1.45,l,h-1,r,h-1);
  for(let x of [l,r])rect(x-2,h-2,4,4,sun)
 }
}
function foreground(g){
 for(let x of [5,g.width-5]){rect(x-4,280,8,34,'#212725');rect(x-5,280,10,4,g.stage.sun)}
}
function thumb(id){
 const st=realms[id];return st.thumb??=layer(320,180,()=>{
  const g={p:[{y:310},{y:310}],effects:[],t:0};useStage(g,id,false);g.cam.x=g.width/2;c.scale(.5,.5);backdrop(g);
  c.translate(320,310);c.scale(625/g.width,1);c.translate(-g.width/2,-310);platforms(g);foreground(g)
 }).toDataURL('image/jpeg',.87)
}
