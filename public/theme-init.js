/* Read appearance only, before the application module; no network or user data. */
(function(){
 var root=document.documentElement,theme='light';
 try{if(localStorage.getItem('lesson-theme')==='dark')theme='dark';}catch{}
 root.dataset.theme=theme;
 root.dataset.themeBoot='true';
 root.style.backgroundColor=theme==='dark'?'#151d1d':'#dce3e1';
 root.style.colorScheme=theme;
})();
