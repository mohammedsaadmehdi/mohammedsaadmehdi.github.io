const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const hero = document.querySelector('.hero');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let yaw = -.38, pitch = .43, targetYaw = yaw, targetPitch = pitch, frame = 0;
function height(x, z) {
  const mound = (cx, cz, wx, wz, h) => h * Math.exp(-((x-cx)**2/wx + (z-cz)**2/wz));
  const base = mound(-.23,-.16,.18,.28,.99) + mound(.37,-.3,.12,.16,.64) + mound(.2,.4,.19,.11,.48);
  return base * (1 + .13*Math.sin(x*10+z*5) + .08*Math.cos(z*16-x*3) + .045*Math.sin(x*26+z*12));
}
const rows = Array.from({length:96}, (_,i) => Array.from({length:137}, (_,j) => {
  const x = j/68-1, z = i/47.5-1;
  return [x,z,height(x,z)];
}));
function draw() {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio,2);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  ctx.setTransform(d,0,0,d,0,0);
  ctx.clearRect(0,0,w,h);
  const scale = Math.min(w*.355,h*.455), c = Math.cos(yaw), s = Math.sin(yaw);
  function project(x,z,y) {
    return [w*.5+(x*c-z*s)*scale,h*.62+((x*s+z*c)*pitch-y*.99)*scale];
  }
  ctx.fillStyle='#655044';
  for(let x=14;x<w;x+=23)for(let y=15;y<h;y+=23)ctx.fillRect(x,y,1,1);
  rows.forEach((row,i)=>{
    ctx.beginPath();
    row.forEach(([x,z,y],j)=>{const [u,v]=project(x,z,y);if(j===0)ctx.moveTo(u,v);else ctx.lineTo(u,v)});
    ctx.strokeStyle='rgba('+[217+i*.35,134+i*.77,102+i*.84].map(Math.round).join(',')+',.88)';
    ctx.lineWidth=.85;ctx.stroke();
    const z=row[0][1];
    ctx.lineTo(...project(1,z,-.015));ctx.lineTo(...project(-1,z,-.015));ctx.closePath();ctx.fillStyle='#2a211d';ctx.fill();
  });
  const [px,py]=project(-.23,-.16,height(-.23,-.16));
  ctx.strokeStyle='#ddaa8a';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+17,py-35);ctx.lineTo(px+39,py-35);ctx.stroke();
  ctx.fillStyle='#f1c6a8';ctx.beginPath();ctx.arc(px,py,2.8,0,2*Math.PI);ctx.fill();ctx.font='11px monospace';ctx.fillText('CREST',px+44,py-32);
}
function animate(){
  yaw+=(targetYaw-yaw)*.13;pitch+=(targetPitch-pitch)*.13;draw();
  frame=Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch)>.0005 ? requestAnimationFrame(animate):0;
}
function aim(x,y){if(reduced.matches)return;targetYaw=-.38+x*.32;targetPitch=.43+y*.15;if(!frame)frame=requestAnimationFrame(animate)}
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();aim((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)});
hero.addEventListener('pointerleave',()=>aim(0,0));
new ResizeObserver(draw).observe(canvas);
draw();

const cover = document.querySelector('.cover');
let pointerFrame = 0, xTarget = .66, yTarget = .5, xNow = .66, yNow = .5;
function lightCover() {
  xNow += (xTarget - xNow) * .14;
  yNow += (yTarget - yNow) * .14;
  cover.style.setProperty('--mx', (xNow * 100) + '%');
  cover.style.setProperty('--my', (yNow * 100) + '%');
  cover.style.setProperty('--dx', ((.5 - xNow) * 24) + 'px');
  cover.style.setProperty('--dy', ((.5 - yNow) * 13) + 'px');
  pointerFrame = Math.abs(xTarget-xNow)+Math.abs(yTarget-yNow) > .001 ? requestAnimationFrame(lightCover) : 0;
}
cover.addEventListener('pointermove', event => {
  if(reduced.matches) return;
  const rect = cover.getBoundingClientRect();
  xTarget = (event.clientX-rect.left)/rect.width;
  yTarget = (event.clientY-rect.top)/rect.height;
  if(!pointerFrame) pointerFrame = requestAnimationFrame(lightCover);
});
const reveal = new IntersectionObserver(entries => {
  for(const entry of entries) if(entry.isIntersecting) {
    entry.target.classList.add('seen');
    reveal.unobserve(entry.target);
  }
}, {threshold:.12});
document.querySelectorAll('.story,.interlude,article').forEach(section=>reveal.observe(section));
