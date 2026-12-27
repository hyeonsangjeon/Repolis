import assert from 'node:assert/strict';

const metrics='({...__browserGate.renderer.info.memory,programs:__browserGate.renderer.info.programs.length})';
const step=k=>'__lagoon()?.game?.step==='+JSON.stringify(k);
export async function runLanternBrowserCases({run,ready,activate,screenshot}){
  for(const mobile of [true,false]){
    const lang=mobile?'ko':'en',name='relay-'+lang+(mobile?'-mobile-reduced':'-desktop');
    await run({name,group:'lagoon',lang,mobile,lowEnd:mobile,reduced:mobile,query:'?dbg=1&citySeason=winter'},async({page})=>{
      const tap=selector=>activate(page,selector,mobile);
      const relay=k=>tap('[data-relay="'+k+'"]');
      const settle=()=>page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
      const enter=async()=>{
        await tap('[data-lagoon=relay]');await page.until(step('home'));await settle();
      };
      await ready(page);await tap('#startBtn');
      await page.until("__homecoming().cardOpen||document.getElementById('growthSkip').getClientRects().length");
      if(await page.evaluate("document.getElementById('growthSkip').getClientRects().length"))await tap('#growthSkip');
      await page.until('__homecoming().cardOpen');await tap('#intentCardSkip');
      await page.until("window.__lagoon&&__browserGate.draws>0&&!__homecoming().cardOpen");
      const start=await page.evaluate('__scenicWalk().position');
      assert.match(await page.evaluate(mobile?"__det('등불 축제로 데려다줘').repo":"__det('Take me to the lantern relay').repo"),mobile?/운하|베니스/:/Canal|Venise/);
      await tap('#townTools > summary');await tap('#lagoonStart');await page.until("__lagoon()?.phase==='hub'");
      const sizes=[];
      for(let n=0;n<3;n++){
        await enter();await relay('tour');await relay('next');await relay('back');
        await relay('back');await page.until("__lagoon()?.phase==='hub'");await settle();
        sizes.push(await page.evaluate(metrics));
        assert.deepEqual(sizes.at(-1),sizes[0],'market and carousel release WebGL resources');
      }
      await enter();await screenshot(page,name+'-market');
      assert.equal(await page.evaluate('__lagoon().game.online'),false);
      await relay('locks');await relay('nari');
      for(let i=0;i<5;i++){
        const right=await page.evaluate(`[...document.querySelectorAll('.relayPad button')].find(b=>
          b.textContent.endsWith(document.querySelector('.relayTicket b').textContent.split(' · ')[1])).dataset.relay`);
        if(!i)await relay(right==='steer-0'?'steer-1':'steer-0');
        await relay(right);
      }
      await page.until(step('lit'));
      for(let n=1;n<7;n++){
        await relay('continue');
        for(const mark of [0,1,0])await relay('mark-'+mark);
        await relay('solo');await relay('try');
        for(const mark of [1,0,1,0])await relay('mark-'+mark);
        await page.until(step('lit'));
        assert.equal(await page.evaluate('__lagoon().game.lit.length'),n+1);
      }
      await relay('stalls');await page.until("__lagoon().game.spot==='stalls'");
      assert.deepEqual(await page.evaluate('__lagoon().game.stalls'),[0,1,2,3,4,5,6]);
      assert(Number.isInteger(await page.evaluate('__lagoon().game.featured')));
      await screenshot(page,name+'-stalls');await relay('back');
      await relay('parade');await page.until(step('parade'));
      await relay('photo');await page.until("document.querySelector('.relayTour p')?.textContent.length>0");
      await screenshot(page,name+'-whale');
      const render=await page.evaluate('__lagoon().render');
      await relay('photo');
      assert.match(await page.evaluate("document.querySelector('.relayTour p').textContent"),/5/);
      await relay('album');await page.until("document.querySelector('[data-mark=photo]')!==null");
      await screenshot(page,name+'-album');await tap('[data-album=back]');
      await relay('town');await page.until("__scenicWalk().view==='relay'&&__lanternStreet()?.lit===7");
      const street=await page.evaluate('__lanternStreet()');
      assert.equal(street.houses.length,7);assert(!await page.evaluate('__scenicWalk().visible'));
      await screenshot(page,name+'-town');await tap('#scenicScreen');
      await page.until('!__scenicWalk().active&&__scenicWalk().visible&&!__lanternStreet().parade');
      assert.deepEqual(await page.evaluate('__scenicWalk().position'),start);
      assert.equal(await page.evaluate('__lanternLanding().mask'),127);
      await tap('#townTools > summary');await tap('#relayStart');await page.until(step('home'));
      await relay('choose');await relay('walk');await page.until(step('walk'));
      await relay('gate-1');await page.until('!__lagoon()');
      await page.evaluate(`(()=>{const {x,z,yaw}=__lanternWalk().gates.find(g=>g.id===1);
        __tp(x,z,yaw,.29,11)})()`);
      await page.until('!document.getElementById("relayDoor").hidden');
      assert.deepEqual(await page.evaluate('__lanternWalk().visits'),[],'walking past a gate never opens a letter');
      await tap('#relayDoor');await page.until('__lanternWalk().following&&document.getElementById("relayNote").open');
      await screenshot(page,name+'-letter');
      await tap('#relayNote [aria-pressed]');await page.until('!__lanternWalk().following');
      await tap('#relayNote [aria-pressed]');await tap('[data-walk=close]');
      await page.until('!document.getElementById("relayNote").open&&__lanternWalk().visible');
      assert.deepEqual(await page.evaluate('__lanternWalk().visits'),[1]);
      await screenshot(page,name+'-companion');
      await page.evaluate('__tp(...__canalFerry().dock,1.6,.37,11)');
      await page.until('!document.getElementById("relayDock").hidden');
      await tap('#relayDock');await page.until(step('home'));
      await relay('choose');await relay('walk');await relay('cab');await relay('follow');
      assert.equal(await page.evaluate("document.querySelector('[data-relay=cab]').getAttribute('aria-pressed')"),'true');
      await relay('back');await relay('back');await relay('back');await tap('[data-lagoon=back]');
      await page.until('!__lagoon()&&!__lanternWalk().following');
      // Advance both the local diary day and the Korean week in this
      // isolated browser. The seven temporary lamps expire, memories remain.
      const seen=await page.evaluate(`(async()=>{
        const Prior=Date,later=Prior.now()+7*86400000;
        window.Date=class extends Prior{
          constructor(...args){super(...(args.length?args:[later]));}
          static now(){return later;}
        };
        const {diary}=__trioWalk();
        const turns=[];
        for(const who of ['rin','nari','vega']){
          if(who==='vega')__talk('msdocs');else await __npcTalk(who);
          turns.push(document.getElementById('chatLog').textContent.slice(0,145));
        }
        return {turns,memories:diary.memories.filter(m=>m.kind==='relay').length};
      })()`);
      assert.equal(seen.memories,7);
      for(const line of seen.turns)assert.match(line,mobile?/북극성|두 번 뛰는 집|노을 극장|깃펜 서점|메아리 공방|강 건너 관제탑|물음표 도서관/:
        /North Star|Double Hop|Sunset Cinema|Quill Books|Echo Workshop|River Lookout|Book of Questions/);
      await page.until('!__lanternStreet()&&__lanternLanding().mask===0');
      assert.deepEqual(await page.evaluate('__lanternWalk().visits'),[]);
      return {sizes,render,street,memories:seen.memories};
    });
  }
}
