import assert from 'node:assert/strict';

// Drive the visible controls. A hidden button or one underneath the HUD
// must not pass just because HTMLElement.click() bypasses hit testing.
async function activate(page,mobile,key){
  const selector=key.startsWith('#')?key:'#seventhPost[open] [data-seven="'+key+'"]';
  const button='document.querySelector('+JSON.stringify(selector)+')';
  await page.until(`${button}?.getClientRects().length`);
  await page.evaluate(`${button}.scrollIntoView({block:'center',behavior:'instant'})`);
  const point=await page.until(`(()=>{
    const b=${button},r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    return !b.disabled&&b.contains(document.elementFromPoint(x,y))&&{x,y};
  })()`);
  if(mobile){
    await page.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
    for(const type of ['mousePressed','mouseReleased'])
      await page.send('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
  }
}

const post="document.querySelector('#seventhPost:modal')";
const prompt="document.querySelector('#seventhPrompt')";
const outside="!document.body.matches('.seventhInside,.seventhReading')&&!__seventh().inside";
const view=name=>`${post}?.dataset.view==='${name}'`;
const frame=async page=>{
  const draws=await page.evaluate('__browserGate.draws');
  await page.until(`__browserGate.draws>${draws}`);
};

// Compare the actual 3D prop before choosing it and on a fresh room entry.
// Only the geometry counts survive leaving the room, never live meshes.
function studyState(){
  const meshes=[];
  __browserGate.scene.traverse(object=>{
    if(object.isMesh)meshes.push([object.geometry.attributes.position.count,object.visible]);
  });
  return meshes;
}

export async function runSeventhBrowserCases({run,ready,click,screenshot}){
  for(const [lang,mobile] of [['en',false],['ko',true]]){
    const name=`seventh-${lang}-${mobile?'mobile':'desktop'}`;
    await run({name,group:'seventh',query:'?dbg=1&citySeason=winter',lang,mobile,lowEnd:mobile,reduced:true},
      async({page,requestInfo})=>{
        const tap=key=>activate(page,mobile,key);
        const open=async()=>{
          await tap('#menuBtn');
          await tap('#seventhButton');
          await page.until(view('inbox'));
          assert(await page.evaluate(`${post}.contains(document.activeElement)`),'mail has native modal focus');
        };
        const enter=async()=>{
          await tap('invite-rin');await tap('enter');
          await page.until(view('room'));
          await page.until("__seventh().inside&&document.body.classList.contains('seventhInside')&&__browserGate.scene.uuid!==__browserGate.townId");
          await tap('look');await frame(page);
          return page.evaluate(`(${studyState.toString()})()`);
        };
        await ready(page);await click(page,'startBtn');
        await page.until("document.getElementById('intro').classList.contains('hidden')");
        await page.until('__homecoming().cardOpen');
        // On mobile go straight from the welcome card to town mail.
        if(!mobile)await tap('#intentCardSkip');
        await page.until("window.__seventh?.()&&__browserGate.draws>0");
        await page.evaluate('__browserGate.townId=__browserGate.scene.uuid');
        const start=await page.evaluate('__pos()');
        await open();
        assert.equal(await page.evaluate('__homecomingOffer().cardOpen'),false,'a delayed arrival card cannot cover mail');
        await tap('letter');await page.until(view('letter'));
        assert(await page.evaluate(`!${post}.querySelector('[data-seven=ask]')`),'no live backend offered on loopback');
        await tap('local');await page.until(view('clue'));
        const choice=await page.evaluate(`(()=>{
          const dialog=${post},value=dialog.querySelector('.s-paper strong').textContent;
          const clue=dialog.querySelector('.s-paper .s-line').textContent;
          // Counts can coincide across different kinds of evidence.
          const kind=/복제|copies/.test(clue)?/클론|clones/:/GitHub/.test(clue)?/조회|views/:
            /버전|release/.test(clue)?/릴리스|Release/:/만든 집|Built on/;
          const cards=[...dialog.querySelectorAll('[data-seven^="pick-"]')];
          const match=cards.filter(b=>{
            const fact=b.querySelector('small').textContent;
            return kind.test(fact)&&fact.includes(value);
          });
          return {count:cards.length,match:match.map(b=>b.dataset.seven)};
        })()`);
        assert(choice.count>=2&&choice.count<=3,'multiple local addresses');
        assert.equal(choice.match.length,1,'a visitor can match one visible clue');
        const other=choice.match[0]==='pick-0'?'pick-1':'pick-0';
        await tap(other);
        await page.until(`${post}.querySelector('[data-wrong=true]')&&${post}.querySelector('.s-feedback').textContent`);
        assert.equal(await page.evaluate('__seventh().book.route'),null);
        await tap(choice.match[0]);await page.until(view('address'));
        assert(await page.evaluate(`__seventh().book.route&&__seventh().places.some(p=>p.active)`));
        await tap('walk');
        await page.until(`${outside}&&!${prompt}.hidden&&${prompt}.dataset.near==='false'`);
        assert.equal(await page.evaluate('__homecomingOffer().cardOpen'),false,'the arrival card stays away from the delivery prompt');
        assert.equal(await page.evaluate(`${prompt}.textContent`),lang==='ko'?'배달 편지':'Delivery letter');
        assert(await page.evaluate("document.getElementById('navBadge').getClientRects().length>0"),'walking shows directions');
        await screenshot(page,name+'-delivery');
        await tap('#seventhPrompt');await page.until(view('address'));
        await tap('cancel');await page.until(view('inbox'));
        assert(await page.evaluate(`!${post}.querySelector('[data-seven=route]')`));
        await tap('close');await page.until(outside);
        // Tick well past the nearby-prompt refresh interval.
        const [first,now]=await page.evaluate('[__browserGate.draws,performance.now()]');
        await page.until(`__browserGate.draws>${first+12}&&performance.now()>${now+320}`);
        assert(await page.evaluate(`${prompt}.hidden&&!__seventh().book.route&&!__seventh().places.length
          &&!document.getElementById('navBadge').getClientRects().length`),'cancelling clears the route, gate, HUD and directions');
        assert.equal(await page.evaluate('__homecomingOffer().cardOpen'),true,'cancellation releases the arrival-card guard');
        await tap('#intentCardSkip');
        await open();
        await tap('invite-vega');await tap('enter');await page.until(view('room'));
        await tap('look');await frame(page);
        await page.until("!!__browserGate.scene.getObjectByName('Vega · visitor')?.getObjectByName('Vega · screen')");
        assert(await page.evaluate("!!__browserGate.scene.getObjectByName('Vega · visitor')?.getObjectByName('Face')?.getObjectByName('Vega · headdress')"));
        await screenshot(page,name+'-vega');await tap('leave');
        await page.until(`${outside}&&__browserGate.scene.uuid===__browserGate.townId`);
        await open();
        const before=await enter();
        await tap('keep-ticket');await frame(page);
        await page.until(`${post}.querySelector('[data-seven=done]')!==null`);
        await screenshot(page,name+'-ticket');
        const after=await page.evaluate(`(${studyState.toString()})()`);
        assert.notDeepEqual(before,after,'the bookmark changes in the rendered room');
        await tap('done');
        await page.until(`${outside}&&__browserGate.scene.uuid===__browserGate.townId`);
        await open();
        const invitation=await page.evaluate(`${post}.querySelector('[data-seven=invite-rin]').textContent`);
        assert.match(invitation,lang==='ko'?/기차표/:/train ticket/i);
        assert.deepEqual(await enter(),after,'a fresh room restores the selected 3D keepsake');
        if(mobile)await tap('leave');
        else for(const type of ['rawKeyDown','keyUp'])await page.send('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await page.until(`${outside}&&__browserGate.scene.uuid===__browserGate.townId`);
        if(!mobile)assert.equal(await page.evaluate('document.activeElement.id'),'menuBtn','keyboard focus returns to a visible control');
        assert.deepEqual(await page.evaluate('__pos()'),start,'returning from the room preserves the traveller’s position');
        assert.deepEqual(await page.evaluate("__seventh().book.stamps.filter(s=>s.id==='rin'&&s.kind==='room').map(s=>s.item)"),['ticket']);
        await open();
        await tap('stroll-ticket');
        await page.until("__trioWalk()?.plan?.stop==='station'&&__trioWalk().stage==='walking'");
        assert.equal(await page.evaluate("__trioWalk().plan.leader"),'rin');
        assert.match(await page.evaluate("document.getElementById('navName').textContent"),lang==='ko'?/기차표/:/ticket/i);
        await screenshot(page,name+'-station');
        assert(requestInfo.every(({url,method})=>method==='GET'&&new URL(url).hostname!=='api.github.com'),'no API or model requests');
        return {clueOptions:choice.count,cancelled:true,restoredProp:'ticket',returned:true,destination:'station'};
      });
    await run({name:name+'-film',group:'seventh',query:'?film=1',lang,mobile,lowEnd:mobile,reduced:mobile},
      async({page,requestInfo})=>{
        await ready(page);
        await page.until("document.querySelector('#filmCaption:not([hidden]) span')?.textContent");
        assert(await page.evaluate("document.documentElement.classList.contains('townFilm')"));
        assert.equal(await page.evaluate("document.getElementById('menuBtn').getClientRects().length"),0);
        assert.doesNotMatch(await page.evaluate("document.title+' '+document.body.innerText"),/hyeonsang|wingnut|https?:|@|repolis/i);
        assert(await page.evaluate("!localStorage.getItem('repolis.trio.v1')&&!localStorage.getItem('repolis.seventh.v1')"));
        assert(requestInfo.every(({url,method})=>method==='GET'&&new URL(url).hostname!=='api.github.com'));
        await screenshot(page,name+'-film');
        const checkAnonymous=async()=>{
          assert.doesNotMatch(await page.evaluate("document.title+' '+document.body.innerText"),
            /hyeonsang|wingnut|https?:|@|repolis|\b[\d,]{3,}\b/i,'no account, URL or traffic count');
          assert(await page.evaluate("!localStorage.getItem('repolis.trio.v1')&&!localStorage.getItem('repolis.seventh.v1')&&!localStorage.getItem('repolis:canal:friends:v1')"));
          assert(requestInfo.every(({url,method})=>method==='GET'&&new URL(url).hostname!=='api.github.com'));
        };
        const tap=key=>activate(page,mobile,key);
        await tap('#filmLetter');await page.until(view('homeward')+'||'+view('quiet'));
        await checkAnonymous();
        // The live catalog can run out of eligible houses. The unit suite
        // exercises both gifts unconditionally, including a missing count.
        if(await page.evaluate(view('quiet')))return {anonymous:true,caption:true,homeward:'empty'};
        await tap('ride');
        await page.until(`!${prompt}.hidden&&${prompt}.dataset.near==='true'`,45000);
        await checkAnonymous();
        await tap('#seventhPrompt');await page.until(view('keepsake'));
        await checkAnonymous();await screenshot(page,name+'-film-lantern');
        const mark=mobile?'flower':'star';
        await tap('hang-'+mark);
        const scene="document.body.classList.contains('scenicWalking')";
        await page.until(scene+'&&!'+post);
        await checkAnonymous();
        await tap('#scenicScreen');await page.until('!'+scene);
        await tap('#filmLetter');await page.until(view('memory'));await checkAnonymous();
        await tap('replay');await page.until(scene);
        await page.until('!'+scene,24000);
        await checkAnonymous();
        return {anonymous:true,caption:true,homeward:mark};
      });
  }
}
