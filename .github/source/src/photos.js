/* ---------- AI recipe photos: one per dish type, in photos/<key>.jpg; drawings fill in the rest ---------- */
const PHOTOS=new Set(__PHOTO_LIST__),PHOTO_MAIN=new Set(['plate','sheet','bowl','stir','wrap','taco','skew','stuff','soup','salad','zood','air','slow']);
const PHOTO_KSKIP=new Set(['oil','broth','breastmilk','water','hemp','crushed']);
function photoKey(r){if(r.kid){const m=r.ing.map(x=>x[0]).filter(k=>!PHOTO_KSKIP.has(k));return 'kid-'+r.fm+'-'+m.slice(0,r.fm==='puree'||r.fm==='finger'||r.fm==='feed'?1:2).join('-')}
 const nm=r.name.toLowerCase(),k0=(r.ing[0]||[])[0];
 if(PHOTO_MAIN.has(r.fm))return r.fm+'-'+r.pk;
 if(r.fm==='veg'||r.fm==='starch')return r.fm+'-'+((r.v&&r.v[0])||r.st||k0);
 if(r.fm==='breakfast'){const w=['omelet','muffin','pancake','waffle','frittata','shakshuka','hash','scramble','toast','burrito','bites','cups'].find(w=>nm.includes(w));return 'breakfast-'+(w||r.pk||k0)}
 return r.fm+'-'+k0}
function photoSrc(r){if(!r.fm)return '';const k=photoKey(r);if(window.PHOTO_ATLAS)return k in PHOTO_ATLAS?'atlas:'+k:'';return PHOTOS.has(k)?(window.PHOTO_BASE||'photos/')+k+'.jpg':''}

/* artifact build: photos come packed 16 to a sheet (ph/N.jpg, 4x4 of 600x400); CSS shows one cell, sized like object-fit:cover */
function atlasImg(k){const n=PHOTO_ATLAS[k],c=n&15;return `<b class="pha"><i style="background-image:url(ph/${n>>4}.jpg);background-position:${c%4*100/3}% ${(c>>2)*100/3}%"></i></b>`}
