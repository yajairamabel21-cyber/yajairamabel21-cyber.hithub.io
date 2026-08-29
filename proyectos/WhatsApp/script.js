const chats = [
    { name:'Yajaira Mora 🤗 (Tú)', preview:'Banco Pichincha  Cuenta de ahorro...', time:'12:53 p. m.', avatar:'avatar-yajaira', initials:'YM', checks:'✓✓', favorite:true, unread:0 },
    { name:'Kevin Pomatoca U', preview:'No dirás q te vas a quedar ahí', time:'7:17 p. m.', avatar:'avatar-kevin', initials:'KP', checks:'✓', unread:2 },
    { name:'Edwin Silva', preview:'Sticker', time:'6:33 p. m.', avatar:'avatar-edwin', initials:'ES', checks:'✓✓', unread:1 },
    { name:'Curso IEEE Prototipos Web IA', preview:'Jhordy Camacho: https://meet.google...', time:'6:03 p. m.', avatar:'avatar-course', initials:'♟', group:true, unread:4 },
    { name:'Mami Loly', preview:'Por Donde esta negrita que no llega', time:'5:57 p. m.', avatar:'avatar-mami', initials:'ML', favorite:true, unread:0 },
    { name:'Melinton Chiluiza', preview:'Sticker', time:'5:22 p. m.', avatar:'avatar-melinton', initials:'MC', checks:'✓✓', unread:0 },
    { name:'Familia Mora', preview:'Yajaira: Nos vemos en la noche', time:'4:41 p. m.', avatar:'avatar-family', initials:'FM', group:true, unread:3 },
    { name:'Comentando películas', preview:'Tú: La segunda parte estuvo mejor', time:'3:18 p. m.', avatar:'avatar-movie', initials:'CP', group:true, unread:0 }
];
const chatList = document.getElementById('chatList');
const searchInput = document.getElementById('searchInput');
let activeFilter = 'all';
function visibleChats(){const query=searchInput.value.trim().toLowerCase();return chats.filter(chat=>{const matchesQuery=!query||`${chat.name} ${chat.preview}`.toLowerCase().includes(query);const matchesFilter=activeFilter==='all'||activeFilter==='unread'&&chat.unread>0||activeFilter==='favorite'&&chat.favorite||activeFilter==='groups'&&chat.group;return matchesQuery&&matchesFilter})}
function renderChats(){
    const previousPositions=new Map([...chatList.querySelectorAll('.chat-row')].map(row=>[row.dataset.name,row.getBoundingClientRect().top]));
    const visible=visibleChats();
    chatList.innerHTML=visible.length?visible.map((chat,index)=>`<article class="chat-row ${chat.unread?'unread':''}" data-name="${chat.name}" style="--row-index:${index}" tabindex="0" role="button" aria-label="Abrir chat con ${chat.name}"><div class="chat-avatar ${chat.avatar}">${chat.initials}</div><div class="chat-content"><div class="chat-head"><h2 class="chat-name">${chat.name}</h2><div class="chat-time">${chat.time}</div></div><div class="chat-status">${chat.unread?`<span class="unread-dot">${chat.unread}</span>`:''}</div><p class="chat-preview">${chat.checks?`<span class="checks">${chat.checks}</span>`:''}<span>${chat.preview}</span></p></div><span class="chat-mini-label">${chat.name.replace(' 🤗 (Tú)','')}</span></article>`).join(''):'<p class="empty-state">No encontramos chats con esa búsqueda.</p>';
    requestAnimationFrame(()=>chatList.querySelectorAll('.chat-row').forEach((row,index)=>{
        const previousTop=previousPositions.get(row.dataset.name);
        const offset=previousTop===undefined?22:previousTop-row.getBoundingClientRect().top;
        row.animate([
            { opacity: previousTop === undefined ? 0 : 1, transform: `translateY(${offset}px) scale(${previousTop === undefined ? .98 : 1})` },
            { opacity: 1, transform: 'translateY(0) scale(1)' }
        ], { duration: previousTop === undefined ? 430 : 760, delay: index * 55, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
    }));
    document.getElementById('unreadCount').textContent=chats.filter(chat=>chat.unread>0).length;
}
function showToast(message){const toast=document.getElementById('toast');toast.textContent=message;toast.classList.add('visible');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('visible'),2200)}
document.getElementById('filterRow').addEventListener('click',event=>{const chip=event.target.closest('[data-filter]');if(!chip)return;activeFilter=chip.dataset.filter;document.querySelectorAll('.filter-chip').forEach(item=>{const selected=item===chip;item.classList.toggle('active',selected);item.setAttribute('aria-selected',selected)});renderChats()});
searchInput.addEventListener('input',renderChats);
chatList.addEventListener('click',event=>{const row=event.target.closest('.chat-row');if(!row)return;const chat=chats.find(item=>item.name===row.dataset.name);chat.unread=0;renderChats();const selected=chatList.querySelector(`[data-name="${CSS.escape(chat.name)}"]`);selected?.classList.add('selected');showToast(`Chat con ${chat.name} abierto`)});
document.getElementById('newChatButton').addEventListener('click',()=>showToast('Nuevo chat listo para comenzar'));document.getElementById('aiButton').addEventListener('click',()=>showToast('Meta AI está disponible'));document.getElementById('moreButton').addEventListener('click',()=>showToast('Más opciones'));
document.getElementById('moduleToggle').addEventListener('click',()=>{const app=document.querySelector('.phone-shell');const modular=app.classList.toggle('modular-view');const toggle=document.getElementById('moduleToggle');toggle.setAttribute('aria-pressed',modular);toggle.setAttribute('aria-label',modular?'Volver a vista de lista':'Activar vista modular');renderChats();showToast(modular?'Vista modular activada':'Vista de lista activada')});
document.querySelectorAll('.bottom-item').forEach(item=>item.addEventListener('click',()=>{document.querySelectorAll('.bottom-item').forEach(navItem=>navItem.classList.remove('active'));item.classList.add('active');showToast(item.querySelector('strong').textContent)}));
renderChats();
