// 招式表现元数据：只描述输入关系、战斗用途和演出规格，不参与伤害或判定。
(function(root){
  const common={
    normal:{role:'起手/连段',tier:1,flow:'startup-hit-recovery'},
    commandNormal:{role:'改变连段方向',tier:2,flow:'startup-launch-recovery'},
    airFollow:{role:'空中追击',tier:2,flow:'chase-hit-recovery'},
    projectile:{role:'远程牵制/标记',tier:2,flow:'charge-launch-travel-impact'},
    special:{role:'门派核心用途',tier:3,flow:'startup-impact-recovery'},
    awakened:{role:'觉醒形态专属爆发',tier:4,flow:'transform-burst-recovery'}
  };
  const table={
    3:{
      j1:{...common.normal,input:'J',link:'j2',motion:'短促前压，收势可接下一段'},
      j2:{...common.normal,input:'J×2',link:'j3',motion:'第二段加大肩胯转动'},
      j3:{...common.normal,input:'J×3',link:'j4',motion:'斜向追身，命中后保持近身'},
      j4:{...common.normal,input:'J×4',link:'j5',motion:'雷痕加速，突出前冲剪影'},
      j5:{...common.normal,input:'J×5',link:'',motion:'终段横扫，明确收势'},
      lift:{...common.commandNormal,input:'↑＋J',link:'air',motion:'低重心蓄力后向上挑空'},
      air:{...common.airFollow,input:'空中 J',link:'air2',motion:'追标前的第一击，保持敌人在身前'},
      air2:{...common.airFollow,input:'空中 J×2',link:'air3',motion:'空中改向，保留雷千绝的机动性'},
      air3:{...common.airFollow,input:'空中 J×3',link:'dive',motion:'压低身位，为下落收尾创造高度差'},
      dive:{...common.airFollow,input:'空中 J×4',link:'',motion:'垂直下落，落地反馈优先'},
      zip:{...common.projectile,input:'U',link:'lift',motion:'电梭直线飞行，命中挂雷标'},
      storm:{...common.special,input:'I',link:'',motion:'逐电追标，镜头与拖尾沿追击方向展开'},
      awakened:{...common.awakened,input:'H后同招式组',link:'',motion:'独立觉醒节奏与专属雷光'}
    }
  };
  function registerHero(kind,hero={}){
    const row=table[kind]||(table[kind]={});
    row.identity={name:hero.name||('hero-'+kind),title:hero.title||'',role:hero.tip||'角色专属战斗身份',tier:1,flow:'startup-hit-recovery'};
    row.j1=row.j1||{...common.normal,input:'J',link:'j2',motion:'角色专属普攻起手'};
    row.shot=row.shot||{...common.projectile,input:'U',link:'',motion:'角色专属远招表现入口'};
    row.up=row.up||{...common.commandNormal,input:'↑＋J',link:'air',motion:'角色专属方向派生入口'};
    return row;
  }
  for(let kind=0;kind<10;kind++)registerHero(kind);
  function presentationOf(kind,move,awake){
    const row=table[kind]||{};
    const item=row[move]||common.normal;
    return {...item,kind,move,awake:!!awake};
  }
  root.movePresentation={table,presentationOf,registerHero};
})(typeof window!=='undefined'?window:globalThis);
