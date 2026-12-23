// One document per navigation keeps the hosted app's anchor and history behavior.
(() => {
  'use strict';
  const pages=JSON.parse(document.getElementById('book-pages').textContent);
  const slug=new URLSearchParams(location.search).get('page')??'offline';
  const current=Object.hasOwn(pages,slug)?slug:'offline';
  const urls=new Map();
  function asset(key){
    if(!urls.has(key)){
      const el=document.getElementById('file:'+key);
      if(!el)throw Error('Missing file '+key);
      const decoded=atob(el.textContent), bytes=new Uint8Array(decoded.length);
      for(let i=0;i<bytes.length;i++) bytes[i]=decoded.charCodeAt(i);
      urls.set(key,URL.createObjectURL(new Blob([bytes],{type:el.dataset.mime})));
    }
    return urls.get(key);
  }
  window.alsBook={asset};
  document.documentElement.dataset.route=current;
  document.title=(window.HUB.index[current]?.[0]||'Real world evidence')+' | ALS TDI offline';
  document.getElementById('source').innerHTML=pages[current].replace(/(href|src)="book:([^"]+)"/g,
    (_,attr,key)=>attr+'="'+asset(key)+'"');
  if(current==='sql-lab'){
    window.alsSqlSource=document.getElementById('book-sql').textContent;
    const license=atob(document.getElementById('file:assets/lab/sql-js-license.txt').textContent);
    window.alsSqlLicense=new TextDecoder().decode(Uint8Array.from(license,c=>c.charCodeAt(0)));
  }
  const stamp=document.createElement('span');
  stamp.textContent='Updated '+window.HUB.edition;
  document.querySelector('#book-strip .wrap').append(stamp);
  // Hand off references to a new tab so the lesson stays open, even if there is no service.
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');
    if(a&&/^https?:/.test(a.protocol)&&!a.getAttribute('href').startsWith('?')&&!a.getAttribute('href').startsWith('#')){
      a.target='_blank';
      a.rel='noopener noreferrer'
    }
  },true);
})();
