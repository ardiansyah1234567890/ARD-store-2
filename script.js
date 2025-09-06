/* script.js - pelanggan */
// nomor admin WA (sesuai ralat)
const ADMIN_PHONE = "081578960657"; // gunakan 08... form
// util: nomor untuk wa.me harus tanpa angka 0 - gunakan kode negara 62
function waLink(text){ return `https://wa.me/62${ADMIN_PHONE.slice(1)}?text=${encodeURIComponent(text)}`; }

// Load accounts: from localStorage 'ard_accounts' or sample-data.json fallback
async function loadAccounts(){
  let accounts = JSON.parse(localStorage.getItem("ard_accounts") || "null");
  if(!accounts){
    // attempt fetch sample-data.json (if hosted) - otherwise fallback to empty
    try{
      const res = await fetch('sample-data.json');
      if(res.ok) accounts = await res.json();
    }catch(e){}
  }
  if(!accounts) accounts = []; // empty
  return accounts;
}

function saveAccountsToLS(arr){
  localStorage.setItem("ard_accounts", JSON.stringify(arr));
}

let ACCOUNTS = [];
let CART = JSON.parse(localStorage.getItem("ard_cart")||"[]");

function updateCartCount(){
  document.getElementById('cartCount').innerText = CART.length;
}
updateCartCount();

function renderList(list){
  const container = document.getElementById('list');
  container.innerHTML = '';
  if(list.length===0){
    container.innerHTML = '<div class="card">Belum ada akun. Admin dapat menambah lewat panel admin.</div>';
    return;
  }
  list.forEach((a, idx) => {
    const card = document.createElement('div');
    card.className = 'card';
    // view: small card with image preview (first image), title, tags, price + button lihat detail
    const firstImg = (a.images && a.images.length)? a.images[0] : 'https://via.placeholder.com/600x400?text=No+Image';
    card.innerHTML = `
      <img src="${firstImg}" alt="${a.title}">
      <h3>${a.title}</h3>
      <p class="muted">${a.rank} • Lv ${a.level} • Vault ${a.vault || 0} • Dia ${a.diamond || 0}</p>
      <p class="price" style="color:#c82333;font-weight:700">Rp ${Number(a.price).toLocaleString()}</p>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
        <button class="btn" onclick="openDetail(${idx})">Lihat detail</button>
        <button class="btn wa" onclick="chatAdmin(${idx})">Tanya</button>
        <button class="btn green" onclick="buyNow(${idx})">Beli sekarang</button>
      </div>
    `;
    container.appendChild(card);
  });
}

async function init(){
  ACCOUNTS = await loadAccounts();
  renderList(ACCOUNTS);
  updateCartCount();
}
init();

/* FILTERS */
document.getElementById('q').addEventListener('input', applyFilters);
document.getElementById('rankFilter').addEventListener('change', applyFilters);
document.getElementById('minLv').addEventListener('input', applyFilters);
document.getElementById('maxLv').addEventListener('input', applyFilters);
document.getElementById('minPrice').addEventListener('input', applyFilters);
document.getElementById('maxPrice').addEventListener('input', applyFilters);
document.getElementById('sort').addEventListener('change', applyFilters);
document.getElementById('resetBtn').addEventListener('click', ()=>{
  document.getElementById('q').value='';
  document.getElementById('rankFilter').value='';
  document.getElementById('minLv').value='';
  document.getElementById('maxLv').value='';
  document.getElementById('minPrice').value='';
  document.getElementById('maxPrice').value='';
  document.getElementById('sort').value='new';
  renderList(ACCOUNTS);
});

function applyFilters(){
  let q = (document.getElementById('q').value||'').toLowerCase();
  let rank = document.getElementById('rankFilter').value;
  let minLv = Number(document.getElementById('minLv').value||0);
  let maxLv = Number(document.getElementById('maxLv').value||9999);
  let minP = Number(document.getElementById('minPrice').value||0);
  let maxP = Number(document.getElementById('maxPrice').value||999999999);
  let sort = document.getElementById('sort').value;

  let filtered = ACCOUNTS.filter(a=>{
    if(rank && a.rank !== rank) return false;
    if(a.level < minLv || a.level > maxLv) return false;
    if(a.price < minP || a.price > maxP) return false;
    if(q){
      const s = (a.title+' '+(a.desc||'')+' '+(a.tags||'')).toLowerCase();
      if(!s.includes(q)) return false;
    }
    return true;
  });

  if(sort === 'price_asc') filtered.sort((x,y)=>x.price - y.price);
  if(sort === 'price_desc') filtered.sort((x,y)=>y.price - x.price);
  if(sort === 'new') filtered.sort((x,y)=> (y.id||0) - (x.id||0));
  renderList(filtered);
}

/* DETAIL modal + slideshow */
let currentDetailIndex = 0;
let currentImgIndex = 0;

function openDetail(index){
  currentDetailIndex = index;
  const acc = ACCOUNTS[index];
  // set content
  document.getElementById('detailTitle').innerText = acc.title;
  document.getElementById('detailMeta').innerText = `${acc.rank} • Lv ${acc.level} • Vault ${acc.vault || 0} • Dia ${acc.diamond || 0}`;
  document.getElementById('detailDesc').innerText = acc.desc || '';
  document.getElementById('detailPrice').innerText = 'Rp ' + Number(acc.price).toLocaleString();
  // images
  const thumbs = document.getElementById('thumbs'); thumbs.innerHTML = '';
  const imgs = (acc.images && acc.images.length) ? acc.images : ['https://via.placeholder.com/800x500?text=No+Image'];
  currentImgIndex = 0;
  document.getElementById('slideImg').src = imgs[currentImgIndex];
  imgs.forEach((u,i)=>{
    const im = document.createElement('img');
    im.src = u; im.className = i===0?'active':'';
    im.onclick = ()=>{ currentImgIndex = i; document.getElementById('slideImg').src = imgs[i]; document.querySelectorAll('#thumbs img').forEach(x=>x.classList.remove('active')); im.classList.add('active');}
    thumbs.appendChild(im);
  });
  // buttons
  document.getElementById('addToCartBtn').onclick = ()=>{ addToCart(index); };
  document.getElementById('buyNowBtn').onclick = ()=>{ buyNow(index); };
  document.getElementById('chatBtn').onclick = ()=>{ chatAdmin(index); };
  document.getElementById('closeBtn').onclick = closeDetail;
  document.getElementById('detailModal').style.display = 'flex';
}
document.getElementById('closeDetail').addEventListener('click', closeDetail);
document.getElementById('prevImg').addEventListener('click', ()=>{
  const acc = ACCOUNTS[currentDetailIndex];
  const imgs = (acc.images && acc.images.length) ? acc.images : [];
  if(!imgs.length) return;
  currentImgIndex = (currentImgIndex-1+imgs.length)%imgs.length;
  document.getElementById('slideImg').src = imgs[currentImgIndex];
  document.querySelectorAll('#thumbs img').forEach((x,i)=> x.classList.toggle('active', i===currentImgIndex));
});
document.getElementById('nextImg').addEventListener('click', ()=>{
  const acc = ACCOUNTS[currentDetailIndex];
  const imgs = (acc.images && acc.images.length) ? acc.images : [];
  if(!imgs.length) return;
  currentImgIndex = (currentImgIndex+1)%imgs.length;
  document.getElementById('slideImg').src = imgs[currentImgIndex];
  document.querySelectorAll('#thumbs img').forEach((x,i)=> x.classList.toggle('active', i===currentImgIndex));
});

function closeDetail(){ document.getElementById('detailModal').style.display='none'; }

/* CART */
function addToCart(i){
  const acc = ACCOUNTS[i];
  CART.push(acc);
  localStorage.setItem('ard_cart', JSON.stringify(CART));
  updateCartCount();
  renderCart();
  alert('Akun dimasukkan ke keranjang');
}

function renderCart(){
  const ul = document.getElementById('cartList');
  ul.innerHTML = '';
  CART.forEach((c, i)=>{
    const li = document.createElement('li');
    li.innerHTML = `<div>${c.title} - Rp ${Number(c.price).toLocaleString()}</div>
      <div><button onclick="removeFromCart(${i})">Hapus</button></div>`;
    ul.appendChild(li);
  });
}
function removeFromCart(i){
  CART.splice(i,1); localStorage.setItem('ard_cart', JSON.stringify(CART)); updateCartCount(); renderCart();
}
document.getElementById('cartBtn').addEventListener('click', ()=>{ const p = document.getElementById('cartPanel'); p.style.display = p.style.display==='block'?'none':'block';});
document.getElementById('emptyCartBtn').addEventListener('click', ()=>{ CART=[]; localStorage.setItem('ard_cart','[]'); renderCart(); updateCartCount();});
document.getElementById('checkoutBtn').addEventListener('click', ()=> {
  if(!CART.length){ alert('Keranjang kosong'); return; }
  let pesan = CART.map(x=>`${x.title} - Rp ${Number(x.price).toLocaleString()}`).join('\n');
  // include current page + anchor to each? include origin + #id placeholder (we create link using index)
  let links = CART.map((x,idx)=> `${location.origin}${location.pathname}#acc${ACCOUNTS.indexOf(x)}`).join('\n');
  const text = `Halo Admin, saya ingin checkout:%0A${encodeURIComponent(pesan)}%0ALink akun:%0A${encodeURIComponent(links)}`;
  window.open(waLink(text));
});

/* BUY & CHAT */
function buyNow(i){
  const a = ACCOUNTS[i];
  const link = `${location.origin}${location.pathname}#acc${i}`;
  const text = `Halo Admin, saya ingin beli akun: ${a.title} (Rp ${Number(a.price).toLocaleString()}). Link akun: ${link}`;
  window.open(waLink(text));
}
function chatAdmin(i){
  const a = ACCOUNTS[i];
  const link = `${location.origin}${location.pathname}#acc${i}`;
  const text = `Halo Admin, saya mau tanya tentang akun: ${a.title}. Link akun: ${link}`;
  window.open(waLink(text));
}

/* render cart on load */
renderCart();
updateCartCount();
