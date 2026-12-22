// 战斗事件到视觉规格的映射。只描述表现，不参与伤害、资源或碰撞。
(function(root){
  const specs={hit:{effect:'hit-spark',layer:'front',palette:'impact',scale:.86,anchor:'contact'},heavy:{effect:'impact-heavy',layer:'front',palette:'impact',scale:1.12,anchor:'contact'},guard:{effect:'guard-ring',layer:'front',palette:'guard',scale:.9,anchor:'contact'},parry:{effect:'parry-flash',layer:'front',palette:'parry',scale:1,anchor:'contact'},break:{effect:'guard-break',layer:'front',palette:'break',scale:1.15,anchor:'contact'},landing:{effect:'ground-dust',layer:'back',palette:'dust',scale:1,anchor:'feet'},wallBurst:{effect:'wall-burst',layer:'back',palette:'impact',scale:1.1,anchor:'wall'}};
  function eventSpec(type,event={}){const base=specs[type]||specs.hit;return {...base,type,x:event.x||0,y:event.y||0,d:event.d||1,eventId:event.eventId||0,seed:event.seed==null?0:event.seed,rank:event.rank||0,element:event.element||''}}
  root.pixelFxEvents={specs,eventSpec};
})(typeof window!=='undefined'?window:globalThis);
