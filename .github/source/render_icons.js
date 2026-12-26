// Renders the app icons for the standalone build: node .github/source/render_icons.js
const {chromium}=require('playwright');
const mark=(pad,bg)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${bg}"/><g transform="translate(${pad} ${pad}) scale(${(512-2*pad)/40})"><circle cx="20" cy="20" r="19" fill="#ffffff"/><circle cx="20" cy="20" r="14" fill="#e8f2de"/><path d="M11 22c2-6 7-8 11-7-1 4-5 8-11 7z" fill="#e4462a"/><circle cx="25" cy="23" r="3.2" fill="#3f8f3a"/><circle cx="21" cy="27" r="2.4" fill="#f08a24"/><circle cx="27" cy="17" r="2.2" fill="#3f8f3a"/></g></svg>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage();
 for(const [f,size,pad] of [['icon-512.png',512,48],['icon-192.png',192,48],['apple-touch-icon.png',180,56],['icon-512-maskable.png',512,110]]){
  await pg.setViewportSize({width:size,height:size});await pg.setContent(`<style>html,body{margin:0}</style><img src="data:image/svg+xml,${encodeURIComponent(mark(pad,'#173f2b'))}" width="${size}" height="${size}">`);
  await pg.screenshot({path:__dirname+'/../../icons/'+f})}
 await b.close();console.log('icons done')})();
