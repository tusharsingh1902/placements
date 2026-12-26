'use strict';

// Google Analytics 4 — shared across blog pages.
(() => {
  const id = 'G-ETHNFHEN0T';
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, {allow_google_signals: false, allow_ad_personalization_signals: false});
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(script);
})();

(() => {
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
let delay;
function note(message) {
  const toast = $('#toast');
  clearTimeout(delay);
  toast.textContent = message;
  toast.classList.add('show');
  delay = setTimeout(() => toast.classList.remove('show'), 2300);
}
const prefix = 'placement-notes:';
function read(key) {
  try {
    const a = JSON.parse(localStorage.getItem(prefix + key));
    if (Array.isArray(a)) return new Set(a);
  } catch {}
  return new Set();
}
function store(key,values) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify([...values]));
    return true;
  } catch {
    note('Storage is unavailable. Changes will only last on this page.');
    return false;
  }
}
const nav = $('#navigation'), menu = $('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
if($('#interviews')){
  function currentSection(){
    const key=location.hash==='#interviews' ? '/placements/#interviews' : '/placements/';
    for(const a of nav.querySelectorAll('a')){
      if(a.getAttribute('href')===key)a.setAttribute('aria-current',key==='/placements/'?'page':'location');
      else a.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange',currentSection);
  currentSection();
}
const cards=all('[data-article]'), saves=all('[data-save]'), checks=all('.checks input');
const available = new Set(document.body.dataset.available.split(' '));
const readBookmarks = () => new Set([...read('saved')].filter(key=>available.has(key)));
let saved=readBookmarks();
function bookmarks() {
  $('#count').hidden=!saved.size;
  $('#count').textContent=String(saved.size);
  saves.forEach(b=>{
    const on=saved.has(b.dataset.save);
    const title=b.dataset.title||(b.dataset.title=b.getAttribute('aria-label').slice(5));
    b.setAttribute('aria-pressed',String(on));
    b.setAttribute('aria-label',(on?'Remove bookmark for ':'Save ')+title);
    if(b.querySelector('span')) b.querySelector('span').textContent=on?'Saved':'Save';
  });
  if($('#saved')){
    cards.forEach(c=>c.hidden=!saved.has(c.dataset.article));
    $('#empty').hidden=cards.some(c=>!c.hidden);
  }
}
saves.forEach(b=>b.onclick=()=>{
  const key=b.dataset.save;
  if(!saved.delete(key)) saved.add(key);
  bookmarks();
  if(store('saved',saved)) note(saved.has(key)?'Post saved':'Removed from saved posts');
});
function countChecks(){
  const total=checks.filter(c=>c.checked).length;
  $('#done').textContent=total+' of '+checks.length+' complete';
  $('#reset').disabled=total===0;
  $('progress').value=total;
}
function sync() {
  saved=readBookmarks();
  bookmarks();
  if(checks.length){
    const done=read('checklist');
    checks.forEach(c=>c.checked=done.has(c.value));
    countChecks();
  }
}
sync();
window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
window.addEventListener('storage',sync);
if(checks.length){
  function update(){
    countChecks();
    store('checklist',checks.filter(c=>c.checked).map(c=>c.value));
  }
  checks.forEach(c=>c.onchange=update);
  $('#reset').onclick=()=>{
    if(window.confirm('Reset your progress on the prep checklist?')){
      checks.forEach(c=>c.checked=false);
      update();
    }
  };
}
const search=$('#searchbox'), q=$('#q'), results=$('#results');
let posts;
const clean=s=>s.toLowerCase().replace(/c\+\+/g,'cpp').normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function message(s){
  const p=document.createElement('p');
  p.textContent=s; results.replaceChildren(p);
}
function draw(){
  if(!posts) return;
  results.replaceChildren();
  const words=clean(q.value).split(' ');
  for(const post of posts){
    const full=clean(post.cat+' '+post.title+' '+post.text);
    if (!words.every(w=>full.includes(w))) continue;
    const a=document.createElement('a'), meta=document.createElement('span');
    a.href=post.url;
    meta.textContent=post.cat;
    a.append(meta,post.title);
    results.append(a);
  }
  if(!results.children.length)message('No matches. Try another topic.');
}
async function openSearch(){
  toggleMenu(false);
  if(!search.open)search.showModal();
  q.focus(); q.select();
  if(!posts){
    message('Loading posts…');
    try{
      const response=await fetch('/placements/search.json');
      if(!response.ok) throw new Error();
      posts=await response.json();
    } catch {
      message('Couldn’t load the articles. Close search and try again.');
      return;
    }
  }
  draw();
}
$('[data-search]').onclick=openSearch;
q.oninput=draw;
q.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();results.querySelector('a')?.click()}
};
search.onclick=e=>{
  if(e.target===search){
    const box=search.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) search.close();
  }
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){
    toggleMenu(false);menu.focus();
  }
  if((e.key==='/placements/' && !search.open && !e.ctrlKey&&!e.metaKey)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){
    e.preventDefault();openSearch();
  }
});
if($('#copy'))$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);note('Link copied')}
  catch{window.prompt('Copy this link',location.href)}
};
if($('.reader')){
  const headings=all('.prose h2'), links=all('.sideindex a'), reader=$('.reader');
  const progress=$('#progress');
  function scroll(){
    let n=0;
    headings.forEach((h,i)=>{if(h.getBoundingClientRect().top<140)n=i});
    // A short post can run out of scroll space before its last heading reaches the header.
    const bottom=document.documentElement.scrollHeight-window.innerHeight;
    if(window.scrollY>=bottom-2){
      const target=headings.findIndex(h=>'#'+h.id===location.hash && h.getBoundingClientRect().top>=95);
      if(target>=0) n=target;
      else if(bottom>0) n=headings.length-1;
    }
    links.forEach((a,i)=>{
      a.classList.toggle('active',i===n);
      if(i===n) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    const end=Math.max(1,reader.getBoundingClientRect().bottom+window.scrollY-window.innerHeight);
    progress.style.width=Math.min(100,Math.max(0,100*window.scrollY/end))+'%';
  }
  all('.prose details a').forEach(a=>a.onclick=()=>$('.prose details').open=false);
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('hashchange',scroll);
  window.addEventListener('resize',scroll);
  window.addEventListener('load',scroll);
  scroll();
}
})();
