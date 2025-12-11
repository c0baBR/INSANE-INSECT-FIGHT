const canvas=document.getElementById('world');
const ctx=canvas.getContext('2d');
const logEl=document.getElementById('log');
const tile=32,cols=15,rows=15;

let lastLog='',potionUsed=false;
function log(t){
 if(t===lastLog)return;
 lastLog=t;
 const d=document.createElement('div');
 d.textContent=t;logEl.appendChild(d);
 logEl.scrollTop=logEl.scrollHeight;
}

let player={x:7,y:7,party:[],alive:true};
player.party.push({name:'Joaninha Fedorenta',level:1,maxHp:300,hp:300,atk:80,def:50,exp:0,next:100});

const creatures=[
{id:'louva Deus',hp:300,maxHp:300,atk:70,def:50,exp:25},
{id:'besouro rola bosta',hp:200,maxHp:200,atk:50,def:30,exp:15},
{id:'marimbondo caçador',hp:500,maxHp:500,atk:70,def:50,exp:45},
{id:'tocandira',hp:400,maxHp:400,atk:60,def:60,exp:30},
{id:'Vespa Mandarina',hp:1000,maxHp:1000,atk:80,def:0,exp:100},
{id:'maruín',hp:10,maxHp:10,atk:10,def:0,exp:10}
];

let map=[];
for(let y=0;y<rows;y++){
 map[y]=[];
 for(let x=0;x<cols;x++){
  map[y][x]=(Math.random()<0.15?1:0);
  if(x<2||y<2||x>12||y>12)map[y][x]=2;
 }
}

function draw(){
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  ctx.fillStyle=map[y][x]==2?'#6cc0ff':map[y][x]==1?'#6bb34a':'#95d37d';
  ctx.fillRect(x*tile,y*tile,tile,tile);
 }
 ctx.fillStyle='#222';
 ctx.fillRect(player.x*tile+8,player.y*tile+8,16,16);
}

let ui=document.getElementById('ui');
let battleText=document.getElementById('battleText');
let battleState=document.getElementById('battleState');
let battleOptions=document.getElementById('battleOptions');
let enemy=null,inBattle=false;

function startBattle(){
 potionUsed=false;inBattle=true;
 enemy=JSON.parse(JSON.stringify(creatures[Math.floor(Math.random()*creatures.length)]));
 battleText.textContent=enemy.id+' selvagem apareceu!';
 ui.style.display='block';
 renderBattle();
}

function renderBattle(){
 let p=player.party[0];
 battleState.innerHTML=
  `${p.name} LV ${p.level}<br>HP ${p.hp}/${p.maxHp}<br><br>${enemy.id}<br>HP ${enemy.hp}/${enemy.maxHp}`;
 battleOptions.innerHTML='';
 let fight=b();fight.textContent='Lutar';fight.onclick=attack;
 let bag=b();bag.textContent='Bolsa';bag.onclick=bagMenu;
 let run=b();run.textContent='Fugir';run.onclick=runAway;
 battleOptions.append(fight,bag,run);
}

function attack(){
 let p=player.party[0];
 let dmg=Math.max(1,p.atk-enemy.def+(Math.random()*3|0));
 enemy.hp-=dmg;log('Você causou '+dmg+' de dano');
 if(enemy.hp<=0)return win();
 setTimeout(enemyAttack,400);
 renderBattle();
}

function enemyAttack(){
 let p=player.party[0];
 let dmg=Math.max(1,enemy.atk-p.def+(Math.random()*2|0));
 p.hp-=dmg;
 log(enemy.id+' lhe causou '+dmg+' de dano');
 if(p.hp<=0)gameOver();
}

function gameOver(){
 player.alive=false;
 ui.style.display='none';
 log('Joaninha foi esmagada!');
 ctx.fillStyle='rgba(0,0,0,.7)';
 ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle='#fff';
 ctx.font='bold 32px Arial';
 ctx.textAlign='center';
 ctx.fillText('GAME OVER',canvas.width/2,canvas.height/2-20);
}

function win(){
 log('Você venceu '+enemy.id);
 gainXP(player.party[0],enemy.exp);
 end();
}

function gainXP(p,x){
 p.exp+=x;
 if(p.exp>=p.next){
  p.exp=0;
  p.level++;
  p.atk++;p.def++;p.maxHp+=0;p.hp=p.maxHp;
  log(p.name+' subiu para o nível '+p.level);
 }
 updateHUD();
}

function end(){ui.style.display='none';inBattle=false;draw();updateHUD();}
function bagMenu(){ battleOptions.innerHTML=''; let potion=b();potion.textContent='Poção'; potion.onclick=()=>{ if(potionUsed){log('Poção já usada!');return;} let p=player.party[0]; p.hp=Math.min(p.maxHp,p.hp+150); potionUsed=true; log('HP recuperado'); renderBattle();updateHUD(); }; let ball=b();ball.textContent='<=>'; let back=b();back.textContent='Voltar';back.onclick=renderBattle; battleOptions.append(potion,ball,back); }

function runAway(){ if(Math.random()<0.5){log('Você fugiu');end();} else enemyAttack(); }

function b(){return document.createElement('button');}

window.onkeydown=e=>{
 if(inBattle)return;
 let nx=player.x,ny=player.y;
 if(e.key=='ArrowUp')ny--;
 if(e.key=='ArrowDown')ny++;
 if(e.key=='ArrowLeft')nx--;
 if(e.key=='ArrowRight')nx++;
 if(map[ny]?.[nx]==2)return;
 player.x=nx;player.y=ny;
 if(map[ny]?.[nx]==1&&Math.random()<0.35)startBattle();
 draw();updateHUD();
};

function updateHUD(){
 let p=player.party[0];
 document.getElementById('pos').textContent=player.x+','+player.y;
 document.getElementById('hp').textContent=p.hp+'/'+p.maxHp;
 document.getElementById('lvl').textContent=p.level;
 document.getElementById('exp').textContent=p.exp+'/'+p.next;
}

document.getElementById('save').onclick=()=>{
 localStorage.setItem('coba',JSON.stringify({player,map}));
 log('Jogo salvo');
};

document.getElementById('load').onclick=()=>{
 let s=localStorage.getItem('coba');
 if(!s)return;
 let d=JSON.parse(s);
 player=d.player;map=d.map;
 log('Jogo carregado');
 draw();updateHUD();
};

draw();updateHUD();
log('Created by c0ba | December/2025');
