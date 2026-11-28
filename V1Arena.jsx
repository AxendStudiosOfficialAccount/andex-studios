import { useEffect, useRef, useState } from 'react';
import './V1Arena.css';

const weapons = [
  { name: 'Piercer', family: 'REVOLVER', special: 'Charged precision shot' },
  { name: 'Marksman', family: 'REVOLVER', special: 'Ricochet burst' },
  { name: 'Sharpshooter', family: 'REVOLVER', special: 'Trick shot' },
  { name: 'Core Eject', family: 'SHOTGUN', special: 'Core blast' },
  { name: 'Pump Charge', family: 'SHOTGUN', special: 'Charged burst' },
  { name: 'Sawed-On', family: 'SHOTGUN', special: 'Close-range spread' },
  { name: 'Attractor', family: 'NAILGUN', special: 'Magnet pulse' },
  { name: 'Overheat', family: 'NAILGUN', special: 'Heat burst' },
  { name: 'JumpStart', family: 'NAILGUN', special: 'Energy tether' },
  { name: 'Electric', family: 'RAILCANNON', special: 'Energy beam' },
  { name: 'Screwdriver', family: 'RAILCANNON', special: 'Drill pulse' },
  { name: 'Freezeframe', family: 'ROCKET', special: 'Freeze pulse' },
  { name: 'S.R.S. Cannon', family: 'ROCKET', special: 'Heavy launch' },
  { name: 'Feedbacker', family: 'ARM', special: 'Parry pulse' },
  { name: 'Knuckleblaster', family: 'ARM', special: 'Shockwave' },
];
const enemyTypes = ['Filth', 'Stray', 'Schism', 'Soldier', 'Drone', 'Streetcleaner', 'Swordsmachine', 'Mindflayer', 'Cerberus', 'Sentry', 'Hideous Mass', 'Insurrectionist'];
const enemyColors = ['#b6d1d5', '#9ba7b8', '#d3b1a0', '#e6c56a', '#77d8f5', '#ed8a48', '#d8e0e7', '#c77bdf', '#b9a08a', '#8fd6d1', '#c58b9a', '#e4a45e'];

export default function V1Arena({ onBack }) {
  const canvasRef = useRef(null);
  const gameRef = useRef({ player:{x:0,z:0,yaw:0}, enemies:[], keys:{}, shots:[], flash:0, special:0, jumping:0, sliding:0, last:0, running:false });
  const [weapon, setWeapon] = useState(0);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [enemyCount, setEnemyCount] = useState(0);
  const [message, setMessage] = useState('SYSTEM ONLINE · V1 READY');
  const [locked, setLocked] = useState(false);

  const spawnEnemy = (type) => {
    const g=gameRef.current; const idx=enemyTypes.indexOf(type);
    const angle=g.player.yaw+(Math.random()-.5)*1.7;
    const distance=9+Math.random()*8;
    g.enemies.push({type, x:g.player.x+Math.sin(angle)*distance, z:g.player.z+Math.cos(angle)*distance, hp:3, phase:Math.random()*6, color:enemyColors[Math.max(0,idx)]});
    setEnemyCount(g.enemies.length); setMessage(`${type.toUpperCase()} DEPLOYED`);
  };

  useEffect(() => {
    const canvas=canvasRef.current; const ctx=canvas.getContext('2d'); const g=gameRef.current;
    let raf=0; let width=0; let height=0;
    const resize=()=>{const rect=canvas.getBoundingClientRect(); width=canvas.width=Math.max(1,rect.width*devicePixelRatio); height=canvas.height=Math.max(1,rect.height*devicePixelRatio); ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);};
    resize(); window.addEventListener('resize',resize);
    const onKeyDown=(e)=>{g.keys[e.code]=true; if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault(); if(e.code==='KeyQ') setWheelOpen(v=>!v); if(e.code==='Digit1') setWeapon(0); if(e.code==='Digit2') setWeapon(3); if(e.code==='Digit3') setWeapon(6); if(e.code==='Digit4') setWeapon(9); if(e.code==='Digit5') setWeapon(11); if(e.code==='Digit6') setWeapon(13);};
    const onKeyUp=(e)=>{g.keys[e.code]=false;};
    const onMouseMove=(e)=>{if(document.pointerLockElement===canvas) g.player.yaw+=e.movementX*.0025;};
    const onPointer=(e)=>{if(e.button===0){g.flash=.12; g.shots.push({life:.16}); const target=g.enemies.find(en=>{const dx=en.x-g.player.x,dz=en.z-g.player.z; let a=Math.atan2(dx,dz)-g.player.yaw; a=Math.atan2(Math.sin(a),Math.cos(a)); return Math.abs(a)<.16 && Math.hypot(dx,dz)<20;}); if(target){target.hp-=weapons[weapon].family==='RAILCANNON'?3:1;if(target.hp<=0){g.enemies=g.enemies.filter(x=>x!==target);setEnemyCount(g.enemies.length);}}} if(e.button===2){g.special=.28;g.enemies.forEach(en=>{const d=Math.hypot(en.x-g.player.x,en.z-g.player.z);if(d<5)en.hp-=1;});g.enemies=g.enemies.filter(en=>en.hp>0);setEnemyCount(g.enemies.length);setMessage(weapons[weapon].special.toUpperCase());}};
    const onContext=(e)=>e.preventDefault();
    canvas.addEventListener('mousemove',onMouseMove); canvas.addEventListener('mousedown',onPointer); canvas.addEventListener('contextmenu',onContext);
    window.addEventListener('keydown',onKeyDown); window.addEventListener('keyup',onKeyUp);
    const draw= (time)=>{
      const w=width/devicePixelRatio,h=height/devicePixelRatio, horizon=h*.43;
      const dt=Math.min(.04,(time-g.last)/1000||.016);g.last=time;
      const p=g.player; const forward=(g.keys.KeyD?1:0)-(g.keys.KeyA?1:0); const side=(g.keys.ArrowRight?1:0)-(g.keys.ArrowLeft?1:0);
      const speed=g.keys.KeyS?5.5: g.keys.ShiftLeft?3.5:2.8;
      p.x+=(Math.sin(p.yaw)*forward+Math.cos(p.yaw)*side)*speed*dt; p.z+=(Math.cos(p.yaw)*forward-Math.sin(p.yaw)*side)*speed*dt;
      if(g.keys.KeyW && g.jumping<=0)g.jumping=.55; if(g.jumping>0)g.jumping-=dt; if(g.keys.KeyS)g.sliding=.2; else g.sliding=Math.max(0,g.sliding-dt);
      g.flash=Math.max(0,g.flash-dt);g.special=Math.max(0,g.special-dt);
      // Arena atmosphere
      const sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#090d17');sky.addColorStop(1,'#341b25');ctx.fillStyle=sky;ctx.fillRect(0,0,w,horizon);
      const floor=ctx.createLinearGradient(0,horizon,0,h);floor.addColorStop(0,'#33252a');floor.addColorStop(1,'#080b12');ctx.fillStyle=floor;ctx.fillRect(0,horizon,w,h-horizon);
      // distant industrial skyline
      for(let i=0;i<18;i++){const x=((i*137-p.yaw*170)% (w+160)+w+160)%(w+160)-80;const bh=35+(i*31)%105;ctx.fillStyle=i%2?'#151a25':'#1e202b';ctx.fillRect(x,horizon-bh,48,bh);ctx.fillStyle='#7b2b37';ctx.fillRect(x+8,horizon-bh+12,3,12);}
      // floor grid in perspective
      ctx.strokeStyle='rgba(255,105,119,.22)';ctx.lineWidth=1;
      for(let i=1;i<18;i++){let y=horizon+(h-horizon)*Math.pow(i/18,1.8);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
      for(let i=-12;i<=12;i++){ctx.beginPath();ctx.moveTo(w/2+i*4,horizon);ctx.lineTo(w/2+i*55,h);ctx.stroke();}
      // enemies projected into the first-person view
      const sorted=[...g.enemies].sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z));
      for(const en of sorted){const dx=en.x-p.x,dz=en.z-p.z;const dist=Math.hypot(dx,dz);let angle=Math.atan2(dx,dz)-p.yaw;angle=Math.atan2(Math.sin(angle),Math.cos(angle));if(Math.abs(angle)>1.2||dist<.5)continue;const sx=w/2+Math.tan(angle)*(w*.48);const size=Math.min(h*.72, h*1.6/dist);const sy=horizon+size*.48;const bob=Math.sin(time*.003+en.phase)*size*.025;const ew=size*.38,eh=size*.68;
        ctx.save();ctx.translate(sx,sy+bob);ctx.shadowColor=en.color;ctx.shadowBlur=18;ctx.fillStyle='#151a22';ctx.strokeStyle=en.color;ctx.lineWidth=Math.max(1,size*.018);
        ctx.beginPath();ctx.moveTo(-ew*.42,-eh*.35);ctx.lineTo(-ew*.3,-eh*.58);ctx.lineTo(ew*.3,-eh*.58);ctx.lineTo(ew*.44,-eh*.28);ctx.lineTo(ew*.34,eh*.42);ctx.lineTo(-ew*.34,eh*.42);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle=en.color;ctx.fillRect(-ew*.25,-eh*.68,ew*.5,eh*.22);ctx.fillStyle='#ff3b53';ctx.fillRect(-ew*.16,-eh*.59,ew*.09,eh*.035);ctx.fillRect(ew*.07,-eh*.59,ew*.09,eh*.035);
        ctx.strokeStyle=en.color;ctx.lineWidth=Math.max(2,size*.04);ctx.beginPath();ctx.moveTo(-ew*.3,-eh*.18);ctx.lineTo(-ew*.58,eh*.25);ctx.moveTo(ew*.3,-eh*.18);ctx.lineTo(ew*.58,eh*.25);ctx.stroke();ctx.restore();
        if(dist<2.4){en.x-=dx/dist*dt*1.5;en.z-=dz/dist*dt*1.5;}
      }
      // V1's mechanical weapon/arm silhouette at the bottom of the POV
      const bob=(g.jumping>0?Math.sin((.55-g.jumping)*Math.PI/.55)*26:0)+(g.sliding>0?24:0);
      ctx.save();ctx.translate(w*.76,h*.86+bob);ctx.rotate(-.12);ctx.fillStyle='#26394a';ctx.strokeStyle='#8bb5c8';ctx.lineWidth=3;ctx.shadowColor='#ff4056';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(-35,18);ctx.lineTo(-18,-65);ctx.lineTo(35,-72);ctx.lineTo(62,-22);ctx.lineTo(38,36);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#d7e4e8';ctx.fillRect(-5,-58,44,15);ctx.fillStyle='#ff344d';ctx.fillRect(5,-54,26,5);ctx.fillStyle='#131b27';ctx.fillRect(20,-95,17,60);ctx.restore();
      // crosshair
      ctx.strokeStyle=g.flash>0?'#fff':'#f4e9e9';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w/2-12,h/2);ctx.lineTo(w/2-4,h/2);ctx.moveTo(w/2+4,h/2);ctx.lineTo(w/2+12,h/2);ctx.moveTo(w/2,h/2-12);ctx.lineTo(w/2,h/2-4);ctx.moveTo(w/2,h/2+4);ctx.lineTo(w/2,h/2+12);ctx.stroke();
      if(g.flash>0){ctx.fillStyle=`rgba(255,55,75,${g.flash*1.6})`;ctx.fillRect(0,0,w,h);}
      if(g.special>0){ctx.strokeStyle='rgba(255,70,90,.8)';ctx.lineWidth=6;ctx.beginPath();ctx.arc(w/2,h/2,80+(0.28-g.special)*380,0,Math.PI*2);ctx.stroke();}
      raf=requestAnimationFrame(draw);
    };
    raf=requestAnimationFrame(draw);
    const lock=()=>{canvas.requestPointerLock?.();};canvas.addEventListener('click',lock);
    const lockChange=()=>setLocked(document.pointerLockElement===canvas);document.addEventListener('pointerlockchange',lockChange);
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('keydown',onKeyDown);window.removeEventListener('keyup',onKeyUp);canvas.removeEventListener('mousemove',onMouseMove);canvas.removeEventListener('mousedown',onPointer);canvas.removeEventListener('contextmenu',onContext);canvas.removeEventListener('click',lock);document.removeEventListener('pointerlockchange',lockChange);if(document.pointerLockElement===canvas)document.exitPointerLock();};
  },[weapon]);

  return <div className="v1-game-shell">
    <header className="v1-topbar"><div className="v1-brand"><span className="v1-mark">V1</span><span>ANDEX // COMBAT SIM</span></div><div className="v1-status"><i/> SYSTEM ACTIVE <span>·</span> ENEMIES {enemyCount}</div><button className="v1-back" onClick={onBack}>← BACK TO SHOP</button></header>
    <div className="v1-game-layout">
      <section className="v1-screen-wrap"><canvas ref={canvasRef} className="v1-canvas" aria-label="First-person V1 arena game"/><div className="v1-screen-top"><span>LOCATION: TEST CHAMBER 01</span><span>UNIT: V1 // ONLINE</span></div><div className="v1-screen-bottom"><span>{message}</span><span>{weapons[weapon].family} / {weapons[weapon].name}</span></div>{!locked&&<button className="v1-start-overlay" onClick={()=>canvasRef.current?.requestPointerLock?.()}>CLICK TO CAPTURE MOUSE<br/><small>Move mouse to look around · Click to fire</small></button>}</section>
      <aside className="v1-side-panel"><div className="v1-panel-title">ARSENAL <span>15 LOADOUTS</span></div><div className="v1-weapon-list">{weapons.map((item,i)=><button key={item.name} className={weapon===i?'selected':''} onClick={()=>setWeapon(i)}><span className="v1-weapon-number">{String(i+1).padStart(2,'0')}</span><span><b>{item.name}</b><small>{item.family}</small></span><span className="v1-weapon-dot"/></button>)}</div><div className="v1-panel-title enemy-heading">SPAWN ENEMIES <span>{enemyCount} ACTIVE</span></div><div className="v1-enemy-grid">{enemyTypes.map(type=><button key={type} onClick={()=>spawnEnemy(type)}>＋ {type}</button>)}</div><button className="v1-clear-button" onClick={()=>{gameRef.current.enemies=[];setEnemyCount(0);setMessage('CHAMBER CLEARED');}}>CLEAR CHAMBER</button></aside>
    </div>
    <footer className="v1-controls"><span><b>W</b> JUMP</span><span><b>A</b> BACK</span><span><b>S</b> SLIDE</span><span><b>D</b> MOVE</span><span><b>← →</b> STRAFE</span><span><b>LMB</b> FIRE</span><span><b>RMB</b> SPECIAL</span><span><b>Q</b> WEAPON WHEEL</span></footer>
    {wheelOpen&&<div className="v1-wheel-backdrop" onClick={()=>setWheelOpen(false)}><div className="v1-wheel" onClick={e=>e.stopPropagation()}><div className="v1-wheel-title">SELECT LOADOUT</div>{weapons.map((item,i)=><button key={item.name} className={weapon===i?'selected':''} onClick={()=>{setWeapon(i);setWheelOpen(false);}}>{i+1}. {item.name}</button>)}</div></div>}
  </div>;
}
