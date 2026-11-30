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
const menuButton=document.querySelector('.menu-button'),mobileMenu=document.getElementById('mobile-menu');
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(open));mobileMenu.hidden=!open});
mobileMenu.addEventListener('click',e=>{if(e.target.closest('a')){mobileMenu.hidden=true;menuButton.setAttribute('aria-expanded','false')}});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(document.body.dataset.page==='main'){
 const intro=document.getElementById('intro');let removed=false;const finish=()=>{if(removed)return;removed=true;document.body.classList.add('intro-exiting');intro.classList.add('done');setTimeout(()=>intro.remove(),1350)};document.getElementById('skip-intro').addEventListener('click',finish);if(reduced.matches)finish();else setTimeout(finish,2300);
 const mainLink=document.querySelector('.primary-nav a[href="./"]'),contactLink=document.querySelector('.primary-nav a[href="#contact"]');const contactSection=document.getElementById('contact');const contactObserver=new IntersectionObserver(entries=>{const inContact=entries[0].isIntersecting;mainLink.classList.toggle('active',!inContact);contactLink.classList.toggle('active',inContact)},{threshold:.5});contactObserver.observe(contactSection);
 const panels=[...document.querySelectorAll('.film-panel, .contact-panel')];if(!reduced.matches){const io=new IntersectionObserver(entries=>{for(const entry of entries){const video=entry.target.querySelector('video');if(entry.isIntersecting){if(!video.src)video.src=video.dataset.src;video.play().then(()=>entry.target.classList.add('playing')).catch(()=>{});}else{video.pause();entry.target.classList.remove('playing')}}},{threshold:.55});panels.forEach(panel=>io.observe(panel))}
}
if(document.body.dataset.page==='works'){
 const grid=document.getElementById('works-grid'),dialog=document.getElementById('film-dialog'),player=document.getElementById('dialog-video');let current=0;
 grid.innerHTML=films.map((f,i)=>`<button class="film-card" type="button" data-index="${i}" aria-label="播放 ${f.title}"><span class="film-media"><img src="media/${f.file}.jpg" alt="" loading="lazy"><video muted loop playsinline preload="none" data-src="media/${f.file}.mp4" aria-hidden="true" tabindex="-1"></video></span><span class="list-index">${String(i+1).padStart(2,'0')}</span><span class="film-caption"><b>${f.title}</b><small>${f.en}</small></span><span class="list-arrow" aria-hidden="true">↗</span></button>`).join('');
 function openFilm(index,updateUrl=true){current=(index+films.length)%films.length;const f=films[current];document.getElementById('dialog-index').textContent=`${String(current+1).padStart(2,'0')} / 09`;document.getElementById('dialog-title').textContent=f.title;document.getElementById('dialog-description').textContent=f.desc;player.src=`media/${f.file}.mp4`;player.poster=`media/${f.file}.jpg`;if(!dialog.open)dialog.showModal();player.play().catch(()=>{});if(updateUrl)history.replaceState(null,'',`works.html?watch=${current}`)}
 function closeFilm(){player.pause();player.removeAttribute('src');player.load();dialog.close();history.replaceState(null,'','works.html')}
 grid.addEventListener('click',e=>{const card=e.target.closest('.film-card');if(card)openFilm(Number(card.dataset.index))});
 if(matchMedia('(hover:hover)').matches&&!reduced.matches){grid.addEventListener('pointerover',e=>{const card=e.target.closest('.film-card');if(!card||card.contains(e.relatedTarget))return;const video=card.querySelector('video');if(!video.src)video.src=video.dataset.src;video.play().catch(()=>{})});grid.addEventListener('pointerout',e=>{const card=e.target.closest('.film-card');if(!card||card.contains(e.relatedTarget))return;const video=card.querySelector('video');video.pause();video.currentTime=0})}
 document.getElementById('close-dialog').addEventListener('click',closeFilm);dialog.addEventListener('click',e=>{if(e.target===dialog)closeFilm()});dialog.addEventListener('cancel',e=>{e.preventDefault();closeFilm()});document.getElementById('previous-film').addEventListener('click',()=>openFilm(current-1));document.getElementById('next-film').addEventListener('click',()=>openFilm(current+1));
 const buttons=[document.getElementById('grid-view'),document.getElementById('list-view')];buttons.forEach((button,i)=>button.addEventListener('click',()=>{grid.classList.toggle('list',i===1);buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}));
 const requested=Number(new URLSearchParams(location.search).get('watch'));if(new URLSearchParams(location.search).has('watch')&&Number.isInteger(requested)&&requested>=0&&requested<films.length)openFilm(requested,false);
}
