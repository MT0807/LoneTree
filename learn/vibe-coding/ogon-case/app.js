const films=[
 {file:'4U7A3167',title:'山脊初见',en:'FIRST LIGHT',desc:'晴朗天空下，雪峰在远处缓缓展开。'},
 {file:'4U7A3762',title:'云从山谷来',en:'CLOUDLINE',desc:'低云越过山脊，光落在开阔的雪地上。'},
 {file:'4U7A4128',title:'入夜之前',en:'BLUE HOUR',desc:'蓝色暮色里，山村的灯光逐渐亮起。'},
 {file:'4U7A4745',title:'湖上的雾',en:'MIST ON WATER',desc:'湖面与远山之间，雾让距离变得柔软。'},
 {file:'4U7A5213',title:'经过',en:'PASSAGE',desc:'桥、车辆与山，一切在同一画面里经过。'},
 {file:'4U7A5392',title:'远处的山',en:'DISTANT RIDGE',desc:'水面反光之上，层层山峦渐渐隐入天空。'},
 {file:'4U7A5773',title:'沿轨而上',en:'ASCENT',desc:'从车窗望向冬天的坡道与树林。'},
 {file:'4U7A5956',title:'雪中的设备',en:'SNOW MACHINE',desc:'风雪包围着高山设施，留下近乎抽象的形状。'},
 {file:'4U7A6023',title:'窗内窗外',en:'WINDOW',desc:'从温暖室内，望向另一种安静的雪景。'}
];
const grid=document.getElementById('works-grid');
const dialog=document.getElementById('film-dialog');
const player=document.getElementById('dialog-video');
let current=0;
grid.innerHTML=films.map((f,i)=>`<button class="film-card" type="button" data-index="${i}" aria-label="播放 ${f.title}"><span class="film-media"><img src="media/${f.file}.jpg" alt="${f.title}的画面缩略图" loading="lazy"><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="media/${f.file}.mp4"></video><span class="play-badge" aria-hidden="true">↗</span></span><span class="film-details"><span class="film-number">${String(i+1).padStart(2,'0')} / 09</span><span class="film-name">${f.title}<small>${f.en}</small></span><span class="film-arrow" aria-hidden="true">↗</span></span></button>`).join('');
function openFilm(index){current=(index+films.length)%films.length;const f=films[current];document.getElementById('dialog-index').textContent=`${String(current+1).padStart(2,'0')} / 09`;document.getElementById('dialog-title').textContent=f.title;document.getElementById('dialog-description').textContent=f.desc;player.src=`media/${f.file}.mp4`;player.poster=`media/${f.file}.jpg`;if(!dialog.open)dialog.showModal();player.play().catch(()=>{});}
function closeFilm(){player.pause();player.removeAttribute('src');player.load();dialog.close();}
grid.addEventListener('click',e=>{const card=e.target.closest('.film-card');if(card)openFilm(Number(card.dataset.index))});
if(matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){grid.addEventListener('pointerover',e=>{const card=e.target.closest('.film-card');if(!card||card.contains(e.relatedTarget))return;const v=card.querySelector('video');if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})});grid.addEventListener('pointerout',e=>{const card=e.target.closest('.film-card');if(!card||card.contains(e.relatedTarget))return;const v=card.querySelector('video');v.pause();v.currentTime=0;});}
document.getElementById('close-dialog').addEventListener('click',closeFilm);dialog.addEventListener('click',e=>{if(e.target===dialog)closeFilm()});dialog.addEventListener('cancel',e=>{e.preventDefault();closeFilm()});document.getElementById('previous-film').addEventListener('click',()=>openFilm(current-1));document.getElementById('next-film').addEventListener('click',()=>openFilm(current+1));
const buttons=[document.getElementById('grid-view'),document.getElementById('list-view')];buttons.forEach((b,i)=>b.addEventListener('click',()=>{grid.classList.toggle('list',i===1);buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))}));
const intro=document.getElementById('intro');function finishIntro(){intro.classList.add('done');setTimeout(()=>intro.remove(),900)}document.getElementById('skip-intro').addEventListener('click',finishIntro);if(matchMedia('(prefers-reduced-motion: reduce)').matches)finishIntro();else setTimeout(finishIntro,2250);
