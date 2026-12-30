import { appPath } from './paths.js';

const paths = {
 home:'m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 book:'M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4z M20 4h-4a3 3 0 0 0-3 3v14a4 4 0 0 1 4-2h3z',
 file:'M14 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8z M14 2v6h6 M8 12h8 M8 16h8 M8 8h2',
 folder:'M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z',
 layers:'m12 3 10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5',
 users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
 user:'M20 21v-2a7 7 0 0 0-14 0v2 M13 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
 bank:'m3 9 9-6 9 6z M4 21h16 M6 10v8 M10 10v8 M14 10v8 M18 10v8',
 calendar:'M4 5h16v16H4z M16 3v4 M8 3v4 M4 11h16 M8 15h2 M14 15h2',
 clock:'M12 8v5l3 2 M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0',
 chevron:'m9 5 7 7-7 7', down:'m6 9 6 6 6-6', arrow:'M4 12h16 m-6-6 6 6-6 6', back:'M20 12H4 m6-6-6 6 6 6',
 plus:'M12 5v14 M5 12h14', minus:'M5 12h14', search:'M21 21l-5-5 M18 10a8 8 0 1 0-16 0 8 8 0 0 0 16 0',
 bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
 settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M9 3l-1 3-3 1-2 3 2 2-1 4 3 2 3-1 3 2 3-2 3-1-1-4 2-3-2-3-3-1-1-3Z',
 logout:'M9 4H4v16h5 M12 12h9 m-4-4 4 4-4 4', check:'m5 12 4 4L20 5', x:'M6 6l12 12 M6 18 18 6',
 trash:'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
 edit:'m16 3 5 5-13 13H3v-5z M14 5l5 5', download:'M12 3v12 m-5-5 5 5 5-5 M4 16v5h16v-5', upload:'M12 16V4 m-5 5 5-5 5 5 M4 16v5h16v-5',
 more:'M5 12h.01 M12 12h.01 M19 12h.01', filter:'M3 4h18l-7 8v7l-4 2v-9z',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', list:'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
 chart:'M3 3v18h18 M7 16v-5 M12 16V7 M17 16v-8', play:'m8 4 12 8-12 8z',
 link:'M10 13a5 5 0 0 0 7 .5l4-4a5 5 0 0 0-7-7l-3 3 M14 11a5 5 0 0 0-7-.5l-4 4a5 5 0 0 0 7 7l3-3',
 eye:'M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12 M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
 save:'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2 M7 3v6h10V3 M7 21v-8h10v8',
 map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
 timeline:'M3 12h18 M5 5v14 M12 5v14 M19 5v14 M3 9h4 M10 15h4 M17 9h4',
 network:'M9 3h6v6H9z M2 16h6v6H2z M16 16h6v6h-6z M12 9v4 M5 16v-3h14v3',
 quiz:'M9 3h6v3H9z M9 4H5v17h14V4h-4 M8 11h8 M8 15h5 M8 18h7',
 mail:'M3 5h18v14H3z m0 0 9 8 9-8', copy:'M8 8h13v13H8z M16 8V3H3v13h5',
 shield:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z m-4 9 3 3 5-6',
 flag:'M4 22V3 M4 3c5-4 10 4 15 0v10c-5 4-10-4-15 0',
 star:'m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 sparkles:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z M20 2v4 M18 4h4',
 award:'M8 14 6 22l6-3 6 3-2-8 M19 8a7 7 0 1 0-14 0 7 7 0 0 0 14 0',
 help:'M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5 M12 17h.01 M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0',
 menu:'M4 6h16 M4 12h16 M4 18h16', moon:'M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10', sun:'M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5 1.5 1.5 M5 19l1.5-1.5 M17.5 6.5 1.5-1.5 M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0',
 message:'M21 15a2 2 0 0 1-2 2H7l-5 4V5a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2z',
 external:'M15 3h6v6 M10 14 21 3 M21 14v7H3V3h7', refresh:'M21 3v6h-6 M3 21v-6h6 M4 9a8 8 0 0 1 13-5l4 5 M20 15a8 8 0 0 1-13 5l-4-5',
 heart:'M20 4a5 5 0 0 0-8 2 5 5 0 0 0-8-2C-1 9 5 15 12 21c7-6 13-12 8-17', lock:'M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4',
 graduation:'m2 8 10-5 10 5-10 5z M6 10v7c4 3 8 3 12 0v-7 M22 8v9', palette:'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 0-4c-1-1 0-2 1-2h3c6 0 5-12-5-12 M7 8h.01 M12 6h.01 M17 9h.01 M6 13h.01',
 image:'M3 3h18v18H3z m0 14 6-6 6 6 3-3 3 3 M16 7h.01', sort:'M8 3v18 m-4-4 4 4 4-4 M16 3v18 m-4-14 4-4 4 4', history:'M3 3v6h6 M3 9a9 9 0 1 1 0 6 M12 7v5l4 2', info:'M12 11v6 M12 7h.01 M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0'
};
const aliases={ dashboard:'home', clipboard:'quiz', globe:'map', arrowRight:'arrow', 'arrow-right':'arrow', 'chevron-right':'chevron', 'chevron-down':'down', 'arrow-left':'back', 'check-circle':'check', 'file-text':'file', 'book-open':'book', 'bar-chart':'chart', 'log-out':'logout', 'user-plus':'users', 'zoom-in':'plus', 'zoom-out':'minus', school:'graduation', question:'help', trophy:'award', send:'arrow', close:'x', alert:'info', 'alert-circle':'info', checkCircle:'check', pencil:'edit', branch:'network', megaphone:'message', target:'flag', building:'bank' };
export function icon(name,size=20){ return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[aliases[name]||name]||paths.book}"/></svg>`; }
export function esc(value=''){ return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
export function currentPage(){return document.body.dataset.page || location.pathname.split('/').pop().replace('.html','') || 'index';}
export function safeUrl(value,fallback='#'){try{const url=new URL(appPath(value||''),new URL('../',import.meta.url));return ['http:','https:'].includes(url.protocol)?url.href:fallback;}catch{return fallback;}}
export function toast(message,type='success'){
 const root=document.getElementById('toast-root'); if(!root)return; const item=document.createElement('div'); item.className=`toast toast-${type}`; item.innerHTML=`${icon(type==='error'?'info':'check')}<span>${esc(message)}</span><button aria-label="Đóng thông báo">${icon('x',16)}</button>`; root.append(item); item.querySelector('button').onclick=()=>item.remove(); setTimeout(()=>item.remove(),5000);
}
export function closeModal(){ document.querySelectorAll('dialog.tl-dialog').forEach(d=>{d.close();d.remove();}); document.body.classList.remove('modal-open'); }
export function openModal({title,body,footer='',wide=false,onMount}){
 closeModal(); const dialog=document.createElement('dialog'); dialog.className=`tl-dialog${wide?' modal-wide':''}`; dialog.setAttribute('aria-label',title);
 dialog.innerHTML=`<div class="modal-head"><h2>${esc(title)}</h2><button class="btn btn-icon" data-close-modal aria-label="Đóng">${icon('x')}</button></div><div class="modal-body">${body}</div>${footer?`<div class="modal-footer">${footer}</div>`:''}`;
 document.body.append(dialog); document.body.classList.add('modal-open'); dialog.showModal(); dialog.querySelector('[data-close-modal]').onclick=closeModal; dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();}}); dialog.addEventListener('cancel',()=>setTimeout(closeModal,0)); if(onMount)onMount(dialog); return dialog;
}
export function empty(title,description,actionHtml=''){return `<div class="empty-state"><div class="empty-icon">${icon('folder',30)}</div><h3>${esc(title)}</h3><p>${esc(description)}</p>${actionHtml}</div>`;}
export function badge(status){
 const map={ published:['Đã xuất bản','green'],draft:['Bản nháp','gray'],submitted:['Chờ chấm','amber'],graded:['Đã chấm','green'],returned:['Cần làm lại','rose'],active:['Hoạt động','green'],inactive:['Vô hiệu hóa','gray'],completed:['Hoàn thành','green'],pending:['Đang chờ','amber'],archived:['Lưu trữ','gray'],student:['Học sinh','blue'],teacher:['Giáo viên','purple'],admin:['Quản trị viên','amber'],easy:['Nhận biết','green'],medium:['Thông hiểu','amber'],hard:['Vận dụng','rose'],overdue:['Quá hạn','rose'],rejected:['Bị từ chối','rose'] };
 const item=map[status]||[status||'Đang cập nhật','gray'];return `<span class="badge badge-${item[1]}"><span class="badge-dot"></span>${esc(item[0])}</span>`;
}
export function formatDate(value){ if(!value)return 'Không giới hạn'; if (/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return value.split('-').reverse().join('/'); const d=new Date(value);if(!Number.isFinite(d.getTime()))return 'Chưa xác định';return d.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'}); }
export function download(name,text,type='text/plain'){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export function pageHeader(title,subtitle='',actions=''){ return `<div class="page-head"><div><h1 class="page-title">${esc(title)}</h1>${subtitle?`<p class="muted page-subtitle">${esc(subtitle)}</p>`:''}</div>${actions?`<div class="page-actions">${actions}</div>`:''}</div>`; }
