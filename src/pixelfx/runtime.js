// PixelFX 运行适配层。效果模块通过 registry 注入，运行层不依赖战斗数值。
(function(root){
  function seedOf(matchSeed,eventId){let n=(Number(matchSeed)||0)^((Number(eventId)||0)*0x9e3779b9);n|=0;n^=n>>>16;n=Math.imul(n,0x45d9f3b);n^=n>>>16;return n>>>0}
  class FxHost{
    constructor({registry={},matchSeed=0,frame=0}={}){this.registry=registry;this.matchSeed=matchSeed>>>0;this.frame=frame;this.items=[];this.paused=false}
    spawn(spec,options={}){const mod=this.registry[spec.effect||spec.id];if(!mod)return null;const seed=options.seed==null?seedOf(this.matchSeed,spec.eventId):options.seed>>>0;const instance=typeof mod==='function'?mod({...spec,...options,seed}):mod;const item={spec,instance,layer:spec.layer||'front',age:0,seed};this.items.push(item);return item}
    emit(type,event={}){const spec=root.pixelFxEvents?.eventSpec(type,event)||{...event,type};return this.spawn(spec,event)}
    update(dt=1/60){if(this.paused)return;this.frame++;for(const item of this.items){item.age+=dt;item.instance?.update?.(dt,item.seed)}this.items=this.items.filter(item=>!item.instance?.done?.()&&!item.done)}
    draw(layer,ctx){for(const item of this.items)if(item.layer===layer)item.instance?.draw?.(ctx,item.spec,item.age)}
    clear(){this.items.length=0} pause(value=true){this.paused=!!value} size(){return this.items.length}
  }
  root.FxHost=FxHost;root.pixelFxSeedOf=seedOf;
})(typeof window!=='undefined'?window:globalThis);
