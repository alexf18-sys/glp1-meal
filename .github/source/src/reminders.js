/* ---------- grocery list to Apple Reminders ----------
   Apple gives web pages no way to write to Reminders, so a small Shortcut the person makes once does it: Apple's
   shortcuts:// link hands it the list, and it adds to the Reminders list they already use. claude.ai blocks that
   kind of link, so there the button goes through send.html on the website, with the items after the #. */
const REM_SC='Meal Groceries';
/* "broccoli florets: 10 ½ oz (300 g)" reads better as a reminder as "Broccoli florets, 10 ½ oz" */
const remLine=t=>{t=t.replace(/^For side dishes: (.*)$/,'$1 (for side dishes)').replace(/ \(\d+ g\)/g,'').replace(': ',', ');return t[0].toUpperCase()+t.slice(1)};
const remItems=()=>grocery().flatMap(o=>o.items).filter(it=>!plan.chk[it.key]).map(it=>remLine(it.t));
function remCopy(txt,msg){return navigator.clipboard.writeText(txt).then(()=>toast(msg),()=>toast('Your browser blocked copying. Use “Copy list” or select the text by hand.'))}
function showRem(){const l=remItems();if(!l.length)return toast('Nothing to send: every item is ticked or the list is empty');
 let d=$('remdlg');if(!d){d=document.createElement('div');d.className='dlg';d.id='remdlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','remt');document.body.append(d);
  const shut=()=>{d.hidden=true;$('grem')?.focus()};
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-rx]'))return shut();
   if(e.target.closest('[data-rname]'))remCopy(REM_SC,'Name copied');
   if(e.target.closest('[data-rcopy]'))remCopy(remItems().join('\n'),'Copied. Now paste it into a new reminder');
   if(e.target.closest('#rgo'))try{localStorage.setItem('glp1-rem','1')}catch(x){}});
  /* before the app's own Escape handler, which would also leave an open recipe */
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.hidden){e.stopPropagation();shut()}},true)}
 const n=l.length,done=lsGet('glp1-rem'),txt=encodeURIComponent(l.join('\n'));
 const send=`<a class="btn pri" id="rgo" ${window.STANDALONE?`href="shortcuts://run-shortcut?name=${encodeURIComponent(REM_SC)}&amp;input=text&amp;text=${txt}"`:`href="https://alexf18-sys.github.io/glp1-meal/send.html#${txt}" target="_blank" rel="noopener"`}>Send ${n} item${n>1?'s':''}</a>`;
 const steps=`<ol>
 <li>Open the <b>Shortcuts</b> app, tap <b>+</b>, and name the new shortcut <b>${REM_SC}</b>. The name has to match exactly. <button type="button" class="btn sm" data-rname>Copy name</button></li>
 <li>Add the action <b>Split Text</b>. Tap its <b>Text</b> box and choose <b>Shortcut Input</b>, so it reads “Split Shortcut Input by New Lines”.</li>
 <li>Add <b>Repeat with Each</b> below it.</li>
 <li>Add <b>Add New Reminder</b> and drag it between Repeat and End Repeat. Set the reminder to <b>Repeat Item</b>, then tap the list name and pick <b>the grocery list you already use</b>.</li>
 <li>Tap <b>Done</b>, come back here and tap <b>Send</b>. Your iPhone asks for permission the first time.</li></ol>
 <details><summary>Optional: skip items already on your list</summary><p>Without this, sending twice adds everything twice.</p><ol>
 <li>In the same shortcut, add <b>Find Reminders</b> just above Add New Reminder. Give it three filters: <b>List</b> is your grocery list, <b>Is Completed</b> is off, and <b>Title</b> is <b>Repeat Item</b>.</li>
 <li>Add <b>If</b> below it, set to <b>Reminders</b> <b>does not have any value</b>.</li>
 <li>Drag <b>Add New Reminder</b> between If and Otherwise.</li></ol></details>`;
 d.innerHTML=`<div class="ardlg"><div class="arh"><h2 id="remt">Send to grocery list</h2><button type="button" class="ib" data-rx aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
 <p class="arp">Adds ${n} item${n>1?'s':''} to the Reminders list you already use, one reminder each. Ticked items are left out.${/Mac|iPhone|iPad|iPod/.test(navigator.userAgent)?'':' Open this page on your iPhone, iPad or Mac to use it.'}</p>
 <section class="remway">${done?`${send}<details><summary>How to set up the shortcut</summary>${steps}</details>`
  :`<h3>Set up once</h3><p>A small shortcut puts items in your list. After this, it’s one tap.</p>${steps}${send}`}</section>
 <details class="remway"><summary>Copy the items instead</summary><p>Open your list in Reminders, tap <b>New Reminder</b> and paste. Each line usually becomes its own reminder.</p><button type="button" class="btn" data-rcopy>${IC.copy}Copy ${n} item${n>1?'s':''}</button></details></div>`;
 d.hidden=false;d.querySelector('[data-rx]').focus()}
