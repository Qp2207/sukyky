import { store } from './store.js';
import { initializeAppearance } from './appearance.js';
import { bindAppearancePanel } from './appearance-panel.js';
import { tetDecorations,tetControl,bindTetEffects } from './festival.js';
import { icon,esc,toast,openModal,closeModal,currentPage,empty } from './core.js';
import { scopeOf,gradesOf,eventDate,fold } from './history.js';
const app=document.getElementById('app');
const page=currentPage();
const roleText={student:'Học sinh',teacher:'Giáo viên',admin:'Quản trị viên'};
const dashboards={student:'student-dashboard',teacher:'teacher-dashboard',admin:'admin-dashboard'};
const studentNav=[['student-dashboard','home','Trang chủ'],['student-submission','quiz','Được giao'],['student-courses','book','Khóa học'],['student-timeline','timeline','Trục thời gian'],['student-causality','network','Nhân quả'],['student-quiz','award','Ôn tập'],['student-feed','message','Bảng tin']];
const teacherNav=[['teacher-dashboard','home','Màn hình chính'],['teacher-assignment','file','Bài tập'],['teacher-exams','folder','Đề thi'],['teacher-classes','layers','Quản lý lớp'],['teacher-event-manage','flag','Sự kiện'],['teacher-timeline-build','timeline','Trục thời gian'],['teacher-causality-build','network','Sơ đồ nhân quả'],['teacher-questions','bank','Ngân hàng câu hỏi'],['teacher-courses','book','Khóa học'],['teacher-library','image','Kho nội dung'],['teacher-feed','message','Bảng tin lớp']];
const adminNav=[['admin-dashboard','home','Tổng quan'],['admin-user-management','users','Tài khoản'],['admin-config','settings','Cấu hình']];
const guestNav=[['index','home','Trang chủ'],['visitor-preview','timeline','Khám phá'],['login','user','Đăng nhập']];
function avatar(name){return String(name||'SK').trim().split(' ').filter(Boolean).slice(-2).map(s=>s[0]).join('').toUpperCase();}
function shell(){
 const user=store.user();const nav=user?(user.role==='teacher'?teacherNav:user.role==='admin'?adminNav:studentNav):guestNav;
 const unread=user?store.list('notifications').filter(n=>String(n.userId)===String(user.id)&&!n.read).length:0;
 app.innerHTML=`<div class="app-shell"><aside class="sidebar" aria-label="Điều hướng chính">${tetDecorations()}<a href="${user?dashboards[user.role]:'index'}.html" class="brand-mark" title="Sử Ký Ngày Nay — Lịch sử" aria-label="Sử Ký Ngày Nay"><span class="brand-monogram" aria-hidden="true">SK<small>Ngày Nay</small></span></a><nav class="sidebar-nav">${nav.map(([url,ico,title])=>`<a href="${url}.html" class="nav-item ${page===url?'active':''}" title="${esc(title)}" aria-label="${esc(title)}" ${page===url?'aria-current="page"':''}>${icon(ico,23)}<span class="nav-label">${esc(title)}</span></a>`).join('')}</nav><div class="sidebar-bottom"><button type="button" class="nav-item btn appearance-trigger" id="appearance-trigger" data-appearance-trigger aria-haspopup="dialog" aria-expanded="false" title="Cài đặt giao diện" aria-label="Cài đặt giao diện">${icon('palette',23)}</button><button class="nav-item btn" id="help-btn" title="Hướng dẫn sử dụng" aria-label="Hướng dẫn sử dụng">${icon('help',23)}</button></div></aside><section class="app-panel"><header class="topbar"><div class="topbar-context"><a class="site-identity" href="${user?dashboards[user.role]:'index'}.html"><strong class="site-name">Sử Ký Ngày Nay</strong><span class="breadcrumb-label muted small">${user?'Không gian '+roleText[user.role].toLowerCase():'Hiểu quá khứ · Mở tương lai'}</span></a><span class="subject-tag"><span class="subject-dot"></span>Lịch sử THPT</span></div><div class="topbar-right"><button type="button" class="appearance-mobile-trigger" data-appearance-trigger aria-haspopup="dialog" aria-expanded="false" title="Cài đặt giao diện" aria-label="Cài đặt giao diện">${icon('palette',19)}</button>${tetControl()}<button class="topbar-search" id="global-search" aria-label="Tìm kiếm học liệu">${icon('search',17)}<span>Tìm bài học, sự kiện, khóa học…</span><kbd>Ctrl K</kbd></button>${user?`<span class="topbar-separator"></span><a class="topbar-icon" href="notifications.html" title="Thông báo" aria-label="Thông báo${unread?', '+unread+' chưa đọc':''}">${icon('bell',21)}${unread?'<span class="notification-dot"></span>':''}</a><button class="account-trigger" id="account-trigger" aria-expanded="false" aria-label="Tài khoản ${esc(user.name)}"><span class="avatar">${esc(avatar(user.name))}</span><span class="account-copy"><strong>${esc(user.name)}</strong><span class="account-role">${roleText[user.role]}</span></span>${icon('down',14)}</button>`:`<a href="login.html" class="btn btn-primary btn-sm">Đăng nhập ${icon('arrow',15)}</a>`}</div></header><main class="workspace" id="main-content" tabindex="-1"><div class="loading-placeholder"><span class="loader"></span>Đang tải nội dung…</div></main><footer class="workspace-footer"><span>Sử Ký Ngày Nay <span class="footer-dot">·</span> Hành trình hiểu Lịch sử <span class="footer-dot">·</span><button type="button" class="photo-credits-button" id="photo-credits">Nguồn ảnh</button></span><span>THPT <span class="footer-dot">·</span> Năm học 2026 — 2027</span></footer></section></div>`;
 const activeNav=app.querySelector('.sidebar-nav .active');
 if(activeNav) activeNav.scrollIntoView({block:'nearest', inline:'center'});
 bindAppearancePanel();
 bindTetEffects();
 document.querySelector('#global-search').onclick=searchModal;
 document.querySelector('#help-btn').onclick=()=>openModal({title:'Học Lịch sử cùng Sử Ký Ngày Nay',body:`<div class="info-box">${icon('book')}<span>Một không gian để khám phá sự kiện, hiểu mối liên hệ và tự tin ôn tập.</span></div><div class="stack" style="margin-top:20px"><p><strong>Học sinh</strong><br><span class="muted">Mở Được giao để nộp bài. Khám phá trục thời gian, nối mạch nhân quả và làm quiz có giải thích.</span></p><p><strong>Giáo viên</strong><br><span class="muted">Tạo sự kiện, dựng học liệu, giao bài cho lớp và chấm bài ngay trong không gian của bạn.</span></p><p><strong>Trải nghiệm các vai trò</strong><br><span class="muted">Mở menu tài khoản → Chuyển không gian để xem luồng liên kết giữa giáo viên và học sinh.</span></p></div>`});
 document.querySelector('#account-trigger')?.addEventListener('click',toggleAccount);
 return document.getElementById('main-content');
}
function toggleAccount(){
 const existing=document.querySelector('.account-menu');const trigger=document.getElementById('account-trigger');if(existing){existing.remove();trigger?.setAttribute('aria-expanded','false');return;}
 const menu=document.createElement('div');menu.className='account-menu';menu.innerHTML=`<a href="profile.html">${icon('user',17)}Hồ sơ cá nhân</a><a href="settings.html">${icon('settings',17)}Cài đặt</a>${store.user()?.role!=='student'?`<a href="trash.html">${icon('trash',17)}Thùng rác</a>`:''}<button id="switch-space">${icon('layers',17)}Chuyển không gian</button><hr><button id="logout">${icon('logout',17)}Đăng xuất</button>`;document.querySelector('.app-panel').append(menu);trigger.setAttribute('aria-expanded','true');
 menu.querySelector('#logout').onclick=()=>{store.logout();location.href='login.html';};menu.querySelector('#switch-space').onclick=()=>{menu.remove();roleModal();};
 const outside=e=>{if(!menu.contains(e.target)&&!trigger.contains(e.target)){menu.remove();trigger.setAttribute('aria-expanded','false');document.removeEventListener('click',outside);}};setTimeout(()=>document.addEventListener('click',outside),0);
}
function roleModal(){
 const demo=store.list('users').filter(u=>[1,2,3].includes(Number(u.id))&&u.active!==false);
 openModal({title:'Chọn không gian trải nghiệm',body:`<p class="muted" style="margin-bottom:18px">Khám phá từng vai trò trên cùng bộ dữ liệu của Sử Ký Ngày Nay.</p>${demo.map(u=>`<button class="role-card" data-demo-id="${u.id}"><span class="stat-icon">${icon(u.role==='teacher'?'graduation':u.role==='admin'?'shield':'book',23)}</span><span><strong>${roleText[u.role]}</strong><br><span class="muted">${esc(u.name)}</span></span>${icon('arrow',17)}</button>`).join('')}`,onMount:d=>d.querySelectorAll('[data-demo-id]').forEach(b=>b.onclick=()=>{try{store.setUser(b.dataset.demoId);location.href=dashboards[store.user().role]+'.html';}catch(e){toast(e.message,'error');}})});
}
function searchModal(){
 const user=store.user();
 const render=(d,q)=>{
  const term=fold(q.trim());let items=[];
  const eventUrl=user?.role==='teacher'?'teacher-event-manage':user?.role==='student'?'student-timeline':'visitor-preview';
  if(term){for(const e of store.list('events').filter(e=>(!user||user.role==='student'?e.status==='published':true)&&fold(e.name+' '+e.year+' '+(e.location||'')).includes(term)).slice(0,6))items.push({title:e.name,meta:`${scopeOf(e)==='world'?'Thế giới':'Việt Nam'} · ${eventDate(e)}`,ico:'flag',url:`${eventUrl}.html?event=${encodeURIComponent(e.id)}&scope=${scopeOf(e)}`});
  if(user&&user.role!=='admin')for(const c of store.list('courses').filter(c=>fold(c.title).includes(term)&&(user.role!=='student'||(c.status==='published'&&(!c.classIds?.length||c.classIds.map(String).includes(String(user.classId)))))).slice(0,4))items.push({title:c.title,meta:`Khóa học · ${scopeOf(c)==='world'?'Thế giới':'Việt Nam'}${gradesOf(c).length?' · Lớp '+gradesOf(c).join(', '):''}`,ico:'book',url:`${user.role==='teacher'?'teacher':'student'}-courses.html?id=${encodeURIComponent(c.id)}&scope=${scopeOf(c)}`});}
  d.querySelector('#search-results').innerHTML=items.length?items.map(i=>`<a class="search-result" href="${i.url}"><span class="row-icon">${icon(i.ico)}</span><span><strong>${esc(i.title)}</strong><br><span class="small muted">${esc(i.meta)}</span></span>${icon('chevron',16)}</a>`).join(''):empty(term?'Chưa tìm thấy kết quả':'Bạn muốn tìm hiểu điều gì?',term?'Thử tên sự kiện hoặc một mốc thời gian khác.':'Nhập tên sự kiện, năm hoặc tên khóa học.');
 };
 openModal({title:'Tìm kiếm trong Sử Ký Ngày Nay',body:`<div class="search-field" style="max-width:none">${icon('search')}<input id="search-everything" placeholder="Ví dụ: 1945, Điện Biên Phủ…" aria-label="Nhập từ khóa tìm kiếm" autofocus></div><div class="search-results" id="search-results"></div>`,onMount:d=>{render(d,'');d.querySelector('input').oninput=e=>render(d,e.target.value);}});
}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchModal();}});
try{
 await store.init();
 initializeAppearance(store.settings?.()||{});
 const publicPages=['index','visitor-preview','login','register','forgot-password','403','404'];
 const user=store.user();
 if(!publicPages.includes(page)&&!user){location.replace('login.html?next='+encodeURIComponent(page+'.html'));}
 else if((page.startsWith('teacher-')&&user?.role!=='teacher')||(page.startsWith('student-')&&user?.role!=='student')||(page.startsWith('admin-')&&user?.role!=='admin')||(page==='trash'&&user?.role==='student')){location.replace('403.html');}
 else{
  const isAuth=['login','register','forgot-password'].includes(page);
  const root=isAuth?app:shell();
  if(page.startsWith('student-')||page==='visitor-preview'){const {renderStudent}=await import('./student.js');await renderStudent(page,root);}
  else if(page.startsWith('teacher-')){const {renderTeacher}=await import('./teacher.js');await renderTeacher(page,root);}
  else if(page.startsWith('admin-')){const {renderAdmin}=await import('./admin.js');await renderAdmin(page,root);}
  else{const {renderCommon}=await import('./common.js');await renderCommon(page,root);}
 }
}catch(e){console.error(e);app.innerHTML=`<main class="fatal-error"><div class="card card-body"><h1>Chưa thể mở không gian học tập</h1><p class="muted">${esc(e.message||'Không thể tải dữ liệu. Hãy kiểm tra kết nối và thử lại.')}</p><button class="btn btn-primary" id="retry-init">Thử lại</button></div></main>`;document.getElementById('retry-init').onclick=()=>location.reload();}
