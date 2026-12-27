(function(){try{
var m=location.pathname.match(/^\/(en|pt|es|ja|zh-hans|zh-hant|ru)(\/|$)/);
if(m){localStorage.setItem('soulmon-lang',m[1]);return;}
if(!localStorage.getItem('soulmon-lang')){var g=document.querySelector('[data-lingua-gate]');if(g){g.hidden=false;document.documentElement.style.overflow='hidden';}}
}catch(e){}})();
