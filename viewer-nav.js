(() => {
const brand=document.querySelector('.topbar .brand');
if(!brand)return;
const back=document.createElement('a');
back.href='index.html';back.className='go-home';back.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 4-6 6 6 6"/></svg>';
const language=()=>{back.setAttribute('aria-label',document.documentElement.lang.startsWith('en')?'Home':'首页');back.href='index.html?lang='+(document.documentElement.lang.startsWith('en')?'en':'zh')};
language();window.addEventListener('ep-language',language);brand.before(back);
const view=new URLSearchParams(location.search).get('view');
if(view==='custom')document.getElementById('custom')?.click();
if(location.protocol==='file:'||location.hostname==='appassets.androidplatform.net')document.getElementById('save')?.setAttribute('hidden','');
})();
