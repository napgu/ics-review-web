const paths={
map:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
book:'M4 5a3 3 0 0 1 3-3h13v20H7a3 3 0 0 1-3-3ZM4 19a3 3 0 0 1 3-3h13M9 6h6',
pen:'m14 5 5 5M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM13 20h8',
edit:'M11 4H5Q3 4 3 6v13q0 2 2 2h13q2 0 2-2v-6M10 14l1-4 8-8 3 3-8 8z',
error:'M5 4h13a2 2 0 0 1 2 2v14a1 1 0 0 1-1 1H5zM3 8h4M3 13h4M3 18h4M13 8v5M13 16h.01',
folder:'M2 7V5a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20',
bookmark:'M6 3h12q1 0 1 1v17l-7-4.5L5 21V4q0-1 1-1Z',
moon:'M21 14A9 9 0 1 1 10 3a7.5 7.5 0 0 0 11 11Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
route:'M5 8v5q0 2 2 2h5q2 0 2 2v1M8 5h8M2 2h6v6H2zM16 2h6v6h-6zM11 17h6v5h-6zM19 8v5q0 2-2 2h-3',
timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 0v4m6 2 2-2m-8 8 3-4',
cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
nodes:'M11 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M10.5 5.5l6 3M7.5 7l-1 9M8.5 17.5l8-5.5',
binary:'M3 4h6v6H3zM15 4h2v6m-2 0h4M5 14h2v6m-2 0h4M15 14h6v6h-6z',
target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v3m10 7h-3m-7 10v-3M2 12h3',
branch:'M6 3v13m3 3a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 8q0 6-6 6t-6 3',
logic:'M3 5h9a7 7 0 0 1 0 14H3zM0 9h3m-3 6h3m16-3h4M8 9v6m-3-3h6',
code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16',
repeat:'M3 10V8q0-3 3-3h14l-3-3M20 5l-3 3M21 14v2q0 3-3 3H4l3 3m-3-3 3-3',
links:'M8 13a5 5 0 0 0 7.5.5l4-4a5 5 0 0 0-7-7L10 5m6 6a5 5 0 0 0-7.5-.5l-4 4a5 5 0 0 0 7 7L14 19',
text:'M3 7V4h18v3M12 4v16M8 20h8',
keyboard:'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M9 15h6',
bolt:'M14 2 3 14h8l-1 8 11-13h-8z',
layers:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
shield:'M12 2 3 5v5q0 8 9 12 9-4 9-12V5zM8 12l3 3 5-6',
chart:'M3 3v18h18M8 16v-3m5 3V6m5 10V9',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
shuffle:'M3 6h2c7 0 7 12 14 12h2m-4-4 4 4-4 4M3 18h2q3 0 5-4M14 9q2-3 5-3h2m-4-4 4 4-4 4',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
down:'m6 9 6 6 6-6',check:'m4 12 5 5L20 6',x:'M6 6l12 12M18 6 6 18',
right:'m9 6 6 6-6 6',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 16v-5m0-4h.01',
doc:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5',
play:'M6 4v16l14-8z',reset:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
pencil:'m15 5 4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',
list:'M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01',
box:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10M7 5l9 5'
};
const ico=(name,n=20,full=false)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" fill="'+(full?'currentColor':'none')+'" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
const logo='<svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#00877e"/><path d="M7 10l12 4v17L7 27zM33 10l-12 4v17l12-4z" fill="white"/><path d="M10 15l5 2m-5 2 5 2m10-3v5l4-2v-5z" stroke="#00877e" fill="none" stroke-linejoin="round" stroke-width="1.55"/><path d="M11 7l9 3 9-3" fill="none" stroke="#61ede1" stroke-width="2.2" stroke-linecap="round"/></svg>';
function chipArt(){
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const circuit=seq(4,q=>'<g transform="rotate('+q*90+')">'+seq(15,i=>{
 let v=(i-7)*11.4, off=(i*13+q*6)%8, s=118+off*6, s2=s+13+(i%4)*6, y2=v+Math.sign(v)*(s2-s), x2=s2+Math.abs(Math.sin(i*8+q*29))*149;
 if(i===7)x2=267;
 return '<path d="M66 '+v+'H'+s+'L'+s2+' '+y2+'H'+x2+'" fill="none" stroke="'+(i%4===2?'#26baae':'#4cc5bb')+'" stroke-width="'+(i%3===0?1.6:1)+'" opacity="'+(i%3===0?.82:.46)+'"/><circle cx="'+x2+'" cy="'+y2+'" r="'+(i%3===0?4:2.4)+'" fill="'+(i%3===0?'#28aca4':'#64ccc2')+'"/>'+(i%4?'':'<circle cx="'+s+'" cy="'+v+'" r="3.1" fill="#b3eee5" stroke="#26afa7" stroke-width="1.8"/>')
 })+'</g>');
 const pins=seq(4,q=>'<g transform="rotate('+q*90+')">'+seq(17,j=>{
 let y=(j-8)*9.4;return '<rect x="80" y="'+y+'" width="29" height="5.2" rx="1.5" fill="url(#pin)" stroke="#218f8c" stroke-width=".7"/><path d="M91 '+(y+.8)+'h16" stroke="white" stroke-width="1.1"/>'
 })+'</g>');
 const mat=y=>'matrix(.93 -.468 .93 .468 351 '+y+')';
 const plane=(y,content)=>'<g transform="'+mat(y)+'">'+content+'</g>';
 const slab=(size,fill,stroke,rx=10,w=1)=>'<rect x="-'+size+'" y="-'+size+'" width="'+size*2+'" height="'+size*2+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" rx="'+rx+'"/>';
 const side=(y,depth,size,fill,rx)=>seq(depth,i=>plane(y+depth-i,slab(size,fill,'none',rx)));
 return `<svg class="heroart" aria-hidden="true" viewBox="0 0 680 252" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="pin"><stop stop-color="#095963"/><stop offset=".43" stop-color="#13988e"/><stop offset=".61" stop-color="#bdfff6"/><stop offset=".74" stop-color="#51c4b9"/><stop offset="1" stop-color="#12998e"/></linearGradient>
 <linearGradient id="wall"><stop stop-color="#024955"/><stop offset=".45" stop-color="#067779"/><stop offset=".505" stop-color="#19a5a0"/><stop offset=".53" stop-color="#035159"/><stop offset="1" stop-color="#063c48"/></linearGradient>
 <linearGradient id="face" x1="0" y1="1" x2=".9" y2="0"><stop stop-color="#197d7d"/><stop offset=".55" stop-color="#075b61"/><stop offset="1" stop-color="#063941"/></linearGradient>
 <linearGradient id="core" x1=".12" y1=".93" x2=".89" y2=".05"><stop stop-color="#0d676d"/><stop offset=".6" stop-color="#073e4b"/><stop offset="1" stop-color="#092f3a"/></linearGradient>
 <linearGradient id="edge"><stop stop-color="#e1fff9"/><stop offset=".4" stop-color="#72ecda"/><stop offset="1" stop-color="#0eaca2"/></linearGradient>
 <radialGradient id="shade"><stop stop-color="#00655e" stop-opacity=".48"/><stop offset="1" stop-color="#009d8a" stop-opacity="0"/></radialGradient>
 <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".7" fill="#8ee8d9" opacity=".35"/></pattern>
 </defs>`+plane(145,circuit)+'<ellipse cx="354" cy="164" rx="232" ry="90" fill="url(#shade)"/>'+
 plane(157,slab(105,'#2dbcae33','#30afa3',13)+slab(114,'none','#5ac6b7',13))+
 side(137,12,94,'url(#wall)',10)+plane(137,slab(94,'#0c817c','#6dffee',10,2)+pins)+
 side(113,17,92,'url(#wall)',10)+plane(113,slab(92,'url(#face)','url(#edge)',10,2.5)+slab(87,'url(#dots)','#119f97',8)+slab(72,'none','#3bd5bf',6,1.2)+
 seq(4,q=>'<g transform="rotate('+q*90+')">'+seq(13,i=>'<rect x="78" y="'+(-72+i*12)+'" width="4" height="4" rx="1" fill="#81f9df" opacity=".65"/>')+'</g>'))+
 side(103,8,66,'url(#wall)',6)+plane(103,slab(66,'url(#core)','url(#edge)',6,2)+slab(62,'none','#157679',5)+
 '<path d="M-50-46v-5h5m91 0h5v5m0 92v5h-5m-92 0h-5v-5" stroke="#4fdacc" stroke-width="2"/><text x="0" y="10" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="37" letter-spacing="1.4" fill="#edfffe">LC-3</text><path d="M-19 24H19" stroke="#36dac5" stroke-width="2"/><circle cx="-50" cy="-31" r="2.2" fill="#7cfff0"/>')+
 '<g stroke="#38b3ac" stroke-width="1.4" opacity=".75"><path d="M148 74h10m-5-5v10M539 175h10m-5-5v10M614 63h10m-5-5v10M178 200h10m-5-5v10"/></g></svg>'
}
