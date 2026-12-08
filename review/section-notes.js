/* Section-linked comments and opt-in speech. Preview only; based on Visual Prototype Review. */
(() => {
  'use strict';
  window.VisualSectionNotes = {
    attach({host,root,config,route,getMarks,saveMark,removeMark,setMode,refresh}) {
      const style=document.createElement('style');
      style.textContent=`
        [hidden]{display:none!important}
        .bar{z-index:5}.section-notes{z-index:1;position:fixed;inset:0;pointer-events:none;font:14px system-ui;color:#102b40}
        .section-outline{position:fixed;pointer-events:none;border:2px solid #b47800;background:#eaba4212;border-radius:8px;box-shadow:0 0 0 2px #fff8}
        .section-pin{position:fixed;pointer-events:auto!important;background:#fff!important;color:#102b40!important;border:1px solid #b47800!important;box-shadow:0 3px 14px #102b4030;max-width:220px;display:flex;align-items:center;gap:7px;padding:7px 10px!important;border-radius:20px!important;font:13px system-ui!important;text-align:left}
        .section-pin span:first-child{display:grid;place-items:center;min-width:24px;height:24px;border-radius:50%;background:#102b40;color:#fff;font-weight:700}.section-pin span:last-child{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
        dialog.comment-editor{position:fixed;inset:auto;margin:0;padding:0;width:344px;max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);overflow:auto;z-index:20;border:1px solid #d6e0e8;border-radius:14px;color:#102b40;background:#fff;box-shadow:0 8px 32px #102b4030;pointer-events:auto;font:14px system-ui}
        dialog.comment-editor::backdrop{display:none;background:transparent}
        .comment-header{display:flex;align-items:center;gap:4px;padding:9px 10px;border-bottom:1px solid #e7edf2;background:#f8fafc;position:sticky;top:0;z-index:2}
        .comment-drag{min-width:0;flex:1;cursor:grab;touch-action:none;user-select:none;border-radius:5px;padding:1px 4px}
        .comment-drag:active{cursor:grabbing}.comment-drag:focus-visible{outline:2px solid #b47800;outline-offset:1px}
        .comment-editor h2{font:600 11px system-ui;color:#647589;margin:0 0 2px;text-transform:uppercase;letter-spacing:.06em}
        .comment-target-title{font:650 14px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:0;color:#102b40}
        .comment-editor .icon-button{touch-action:manipulation;border:0;background:transparent;color:#486174;width:30px;min-width:30px;min-height:30px;height:30px;padding:3px;font:18px system-ui;border-radius:7px;display:grid;place-items:center}
        .comment-editor .icon-button:hover{background:#e8eff5}.comment-editor .icon-button[aria-pressed=true]{background:#fde9ee;color:#b62548}
        .comment-body{padding:11px 13px 12px}.comment-editor.minimized .comment-body{display:none}.comment-editor.minimized .comment-header{border-bottom:0}
        .comment-editor textarea{display:block;width:100%;height:92px;min-height:76px;max-height:250px;resize:vertical;line-height:1.5;border:1px solid #d4dfe8;border-radius:9px;padding:10px;background:#fff;color:#102b40;font:14px/1.5 system-ui}
        .comment-editor textarea:focus,.comment-editor select:focus,.comment-editor input:focus{outline:2px solid #bd8417;outline-offset:1px}
        .comment-editor button:disabled{opacity:.5;cursor:not-allowed}.comment-actions{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:10px}
        .comment-actions .primary{background:#102b40;color:#fff;border:0;border-radius:8px;min-height:34px;padding:7px 18px;font:600 13px system-ui}
        .comment-actions .details-button{background:transparent;color:#536b7e;padding:5px 0;font:13px system-ui}
        .comment-options{margin-top:10px;padding-top:10px;border-top:1px solid #e5ebf0}.comment-options label.field{display:grid;gap:5px;margin:8px 0;font:600 12px system-ui}
        .comment-options select,.comment-options input[type=text]{width:100%;border:1px solid #bdcad5;border-radius:7px;padding:8px;background:#fff;color:#102b40;font:13px system-ui}
        .voice-settings{margin:12px 0 4px;color:#5b6c7e;font:12px/1.45 system-ui}.voice-settings summary{cursor:pointer}.speech-consent{display:flex;gap:7px;align-items:flex-start;margin:8px 0}.speech-consent input{margin:2px 0 0}.voice-settings p{margin:6px 0}
        .comment-options .danger{background:transparent;border:0;color:#a02e44;font:12px system-ui;padding:7px 0}
        .speech-state:empty,.speech-live:empty{display:none}.speech-state{display:block;color:#986313;font:12px/1.35 system-ui;margin-top:7px}.speech-live{font:italic 12px/1.4 system-ui;color:#5b6c7e;white-space:pre-wrap;margin:7px 0 0;max-height:55px;overflow:auto}
        .comment-warning{font:12px/1.4 system-ui;color:#986313;margin:0 0 7px}.comment-hint,.speech-help{display:none}
        dialog.comments-list{position:fixed;inset:auto 16px 125px auto;margin:0;z-index:21;padding:18px;width:344px;max-width:calc(100vw - 24px);max-height:55dvh;overflow:auto;background:#fff;color:#102b40;border:1px solid #d6e0e8;box-shadow:0 8px 32px #102b4030}
        .comments-list h2{font-size:18px;margin:0 0 10px}.comments-list .comment-entry{display:block;width:100%;text-align:left;margin:8px 0;padding:10px;border:1px solid #d6e0e8;border-radius:9px}
        .comment-entry strong,.comment-entry span{display:block}.comment-entry span{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;margin-top:5px}.comment-entry small{color:#627080}
        @media(max-width:500px){.section-pin{max-width:155px;font-size:12px!important}.comment-editor textarea{font-size:16px;height:90px}.comment-header{padding:8px}.comment-body{padding:10px}.comment-editor .icon-button{width:34px;min-width:34px;height:34px;min-height:34px}}
`;
      root.append(style);
      const layer=document.createElement('div');layer.className='section-notes';root.append(layer);
      const outline=document.createElement('div');outline.className='section-outline';outline.hidden=true;layer.append(outline);
      const pins=document.createElement('div');layer.append(pins);
      const dialog=root.querySelector('.note-dialog');dialog.className='note-dialog comment-editor';dialog.setAttribute('aria-label','Section comment');dialog.setAttribute('aria-modal','false');
      dialog.innerHTML=`<form novalidate><header class="comment-header"><div class="comment-drag" role="button" tabindex="0" aria-label="Move comment widget" title="Drag to move. Arrow keys also move this widget."><h2>Comment</h2><p class="comment-target-title"></p></div><button class="icon-button mic-button" type="button" data-speech="start" aria-label="Talk to text" title="Talk to text" aria-pressed="false">🎙</button><button class="icon-button" type="button" data-comment="minimize" aria-label="Minimize comment" title="Minimize">−</button><button class="icon-button" type="button" data-comment="cancel" aria-label="Close comment" title="Close">×</button></header><div class="comment-body"><p class="comment-warning" hidden></p><textarea name="note" aria-label="Review note" placeholder="What should change? Type or tap the mic." maxlength="12000"></textarea><span class="speech-state" role="status" aria-live="polite"></span><p class="speech-live" aria-live="polite"></p><div class="comment-actions"><button class="details-button" type="button" data-comment="details" aria-expanded="false" aria-controls="comment-options">Details</button><button class="primary" type="submit">Save</button></div><div class="comment-options" id="comment-options" hidden><label class="field">Attached to<select aria-label="Comment target"></select></label><label class="field">Specific part<input name="detail" type="text" maxlength="240" placeholder="For example: the count or spacing" aria-label="Specific part"></label><details class="voice-settings"><summary>Voice settings</summary><label class="speech-consent"><input type="checkbox" name="browserSpeech">Use browser dictation</label><p>Browser dictation may send audio to your browser’s speech provider. The mic runs only when you turn it on.</p></details><button class="danger" type="button" data-comment="delete" hidden>Delete comment</button></div><button type="button" data-speech="stop" hidden disabled>Stop</button></div></form>`;
      const list=document.createElement('dialog');list.className='comments-list';list.setAttribute('aria-label','Review comments');root.append(list);
      const listButton=document.createElement('button');listButton.type='button';listButton.textContent='Comments (0)';listButton.setAttribute('aria-label','Review comments');
      root.querySelector('.bar').insertBefore(listButton,root.querySelector('.status'));
      const form=dialog.querySelector('form'),input=form.elements.note,detail=form.elements.detail,select=dialog.querySelector('select');
      const mic=dialog.querySelector('[data-speech=start]'),stopButton=dialog.querySelector('[data-speech=stop]'),speechState=dialog.querySelector('.speech-state'),interim=dialog.querySelector('.speech-live');
      const sourceCheckbox=form.elements.browserSpeech;
      let active=null,candidates=[],mode='navigate',hovered=null,speech=null,speechNonce=0,saving=false,refreshPending=false;
      let browserSpeechAllowed=config.browserSpeechApproved===true,widgetPosition=null,drag=null,positionPending=false;
      const dragHandle=dialog.querySelector('.comment-drag'),minimizeButton=dialog.querySelector('[data-comment=minimize]');
      const app=()=>document.getElementById('root');
      const context=()=>config.captureAnchorState?.()||'';
      const clean=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,150);
      function safeText(node) {
        if(!node)return '';
        const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);let n,result='';
        while((n=walk.nextNode())&&result.length<180){if(n.parentElement?.closest('input,textarea,select,option,[contenteditable=true],[data-review-private]'))continue;result+=' '+n.textContent;}
        return clean(result);
      }
      function label(node) {
        if(!node)return 'Selected area';
        const aria=node.getAttribute('aria-label');if(aria)return clean(aria);
        if(node.matches('input,textarea,select'))return safeText(node.labels?.[0])||node.tagName.toLowerCase()+' field';
        if(node.matches('button,a,label,h1,h2,h3,h4,[role=button]'))return safeText(node)||node.tagName.toLowerCase();
        const heading=node.querySelector('h1,h2,h3,h4,.eyebrow,.metric-label,.kpi-label');
        if(heading&&safeText(heading))return safeText(heading);
        const short=[...node.querySelectorAll('p,span')].find(n=>{const t=safeText(n);return t&&t.length<65&&!n.closest('button,a,select,textarea')});
        if(short)return safeText(short);
        return node.matches('nav')?'Navigation':node.matches('header')?'Header':node.matches('main')?'Page content':'Selected section';
      }
      const groups='[data-review-section],[data-testid],.rounded-2xl.border,.metric-card,.kpi-card,.card,.surface-card,section,article,nav,header,main,.core-form-grid,.core-actions-content,.brain-panel';
      const specifics='button,a,input,textarea,select,label,h1,h2,h3,h4,[role=button]';
      function path(node){const parts=[];while(node&&node!==app()){const tag=node.tagName.toLowerCase();const siblings=[...(node.parentElement?.children||[])].filter(n=>n.tagName===node.tagName);parts.unshift(tag+':nth-of-type('+(siblings.indexOf(node)+1)+')');node=node.parentElement;}return node===app()?'#root > '+parts.join(' > '):null;}
      function data(node,point){const r=node.getBoundingClientRect();return {kind:'dom-section/v1',selector:path(node),tag:node.tagName.toLowerCase(),label:label(node),sectionLabel:label(node.closest(groups)||node),context:context(),rect:{x:Math.round(r.x+scrollX),y:Math.round(r.y+scrollY),width:Math.round(r.width),height:Math.round(r.height)},offset:point?{x:Math.max(0,Math.min(1,(point[0]-r.left)/(r.width||1))),y:Math.max(0,Math.min(1,(point[1]-r.top)/(r.height||1)))}:{x:1,y:0}};}
      function resolve(anchor){if(!anchor?.selector||anchor.context!==context())return null;try{const node=document.querySelector(anchor.selector);if(!node||!app()?.contains(node)||node.tagName.toLowerCase()!==anchor.tag||label(node)!==anchor.label||label(node.closest(groups)||node)!==anchor.sectionLabel)return null;return node;}catch{return null;}}
      function at(x,y){const prior=host.style.visibility;host.style.visibility='hidden';let node;try{node=document.elementFromPoint(x,y);}finally{host.style.visibility=prior;}if(!node||!app()?.contains(node))return null;return node;}
      function optionsAt(x,y){let node=at(x,y);if(!node)return[];const rows=[];let initial=node.closest(specifics);const group=node.closest(groups);if(initial&&group&&!group.contains(initial))initial=null;node=initial||group||node;while(node&&node!==app()&&rows.length<7){if(rows.length===0||node.matches(groups)||node.matches(specifics)){const r=node.getBoundingClientRect();if(r.width>8&&r.height>8)rows.push({node,anchor:data(node,[x,y])});}node=node.parentElement;}return rows.filter((v,i)=>rows.findIndex(n=>n.anchor.selector===v.anchor.selector)===i);}
      function visibleRect(node){if(!node||!node.isConnected||node.getClientRects().length===0)return null;const r=node.getBoundingClientRect();let l=Math.max(0,r.left),t=Math.max(0,r.top),right=Math.min(innerWidth,r.right),bottom=Math.min(innerHeight,r.bottom);for(let p=node.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p),pr=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(s.overflowX)){l=Math.max(l,pr.left);right=Math.min(right,pr.right)}if(/auto|scroll|hidden|clip/.test(s.overflowY)){t=Math.max(t,pr.top);bottom=Math.min(bottom,pr.bottom)}}return right-l>2&&bottom-t>2?{left:l,top:t,width:right-l,height:bottom-t,right,bottom}:null;}
      function showOutline(node){const r=visibleRect(node);outline.hidden=!r;if(r)Object.assign(outline.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});}
      function announce(text){speechState.textContent=text;}
      function micState(listening){mic.setAttribute('aria-pressed',String(listening));mic.textContent=listening?'■':'🎙';mic.setAttribute('aria-label',listening?'Stop dictation':'Talk to text');mic.title=listening?'Stop dictation':'Talk to text';}
      function bounds(){const v=window.visualViewport;return {x:v?.offsetLeft||0,y:v?.offsetTop||0,width:v?.width||innerWidth,height:v?.height||innerHeight};}
      function placeWidget(initial=false){
        if(!dialog.open)return;
        const b=bounds(),bar=root.querySelector('.bar').getBoundingClientRect();
        const bottomBar=bar.top>b.y+b.height/2&&bar.top<b.y+b.height;
        const limit=bottomBar?Math.max(b.y+125,bar.top-10):b.y+b.height-8;
        dialog.style.maxHeight=Math.max(110,limit-b.y-8)+'px';
        const box=dialog.getBoundingClientRect(),w=box.width,h=box.height;
        let x=widgetPosition?.x??box.left,y=widgetPosition?.y??box.top;
        if(initial&&!widgetPosition){
          const node=active?.base.route===route()?resolve(active.base.anchor):null,r=visibleRect(node);
          x=r&&r.right+w+18<b.x+b.width?r.right+14:r&&r.left-w-14>b.x?r.left-w-14:b.x+b.width-w-12;
          y=r?r.top:limit-h;
        }
        x=Math.max(b.x+8,Math.min(b.x+b.width-w-8,x));y=Math.max(b.y+8,Math.min(limit-h,y));
        dialog.style.left=Math.round(x)+'px';dialog.style.top=Math.round(y)+'px';
        if(widgetPosition)widgetPosition={x,y};
      }
      const queuePosition=()=>{if(positionPending)return;positionPending=true;requestAnimationFrame(()=>{positionPending=false;placeWidget()})};
      dragHandle.addEventListener('pointerdown',e=>{if(e.button!==0)return;const r=dialog.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};dragHandle.setPointerCapture(e.pointerId);e.preventDefault()});
      dragHandle.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;widgetPosition={x:drag.left+e.clientX-drag.x,y:drag.top+e.clientY-drag.y};placeWidget()});
      const finishDrag=()=>{drag=null};dragHandle.addEventListener('pointerup',finishDrag);dragHandle.addEventListener('pointercancel',finishDrag);dragHandle.addEventListener('lostpointercapture',finishDrag);
      dragHandle.addEventListener('keydown',e=>{const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;e.preventDefault();e.stopPropagation();const r=dialog.getBoundingClientRect(),step=e.shiftKey?5:20;widgetPosition={x:r.left+delta[0]*step,y:r.top+delta[1]*step};placeWidget()});
      function toggleMinimized(){const minimized=dialog.classList.toggle('minimized');minimizeButton.textContent=minimized?'+':'−';minimizeButton.setAttribute('aria-label',minimized?'Expand comment':'Minimize comment');minimizeButton.title=minimized?'Expand':'Minimize';queuePosition();}
      let lastMinimizeTouch=-Infinity;
      minimizeButton.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')return;e.preventDefault();lastMinimizeTouch=performance.now();toggleMinimized()});
      minimizeButton.addEventListener('click',e=>{if(e.detail!==0&&performance.now()-lastMinimizeTouch<800)return;toggleMinimized()});
      const optionsButton=dialog.querySelector('[data-comment=details]'),optionsPanel=dialog.querySelector('.comment-options');
      optionsButton.addEventListener('click',()=>{optionsPanel.hidden=!optionsPanel.hidden;optionsButton.setAttribute('aria-expanded',String(!optionsPanel.hidden));queuePosition()});
      sourceCheckbox.addEventListener('change',()=>{abortSpeech();browserSpeechAllowed=sourceCheckbox.checked});
      dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel()}else if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();form.requestSubmit()}});
      const widgetObserver=typeof ResizeObserver==='function'?new ResizeObserver(queuePosition):null;widgetObserver?.observe(dialog);
      window.visualViewport?.addEventListener('resize',queuePosition);window.visualViewport?.addEventListener('scroll',queuePosition);addEventListener('resize',queuePosition);

      function endSpeech(rec){if(speech!==rec)return;clearTimeout(rec.timer);speech=null;micState(false);stopButton.disabled=true;sourceCheckbox.disabled=false;input.readOnly=false;interim.textContent='';const done=rec.done;rec.done=null;if(!rec.failed)announce('');done?.();}
      function abortSpeech(){speechNonce++;const rec=speech;if(!rec)return;rec.failed=true;try{rec.engine.abort()}catch{}endSpeech(rec);announce('');}
      async function stopSpeech(){const rec=speech;if(!rec)return;if(rec.stopPromise)return rec.stopPromise;stopButton.disabled=true;announce('Finishing dictation…');rec.stopPromise=new Promise(resolve=>{rec.done=resolve;rec.timer=setTimeout(()=>{try{rec.engine.abort()}catch{}endSpeech(rec)},1800);try{rec.engine.stop()}catch{endSpeech(rec)}});return rec.stopPromise;}
      async function startSpeech(){
        if(speech||!active)return;
        const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
        if(!SR){announce('Dictation is unavailable here. You can still type.');input.focus();return;}
        const nonce=++speechNonce,editorKey=active.base.id;let engine;
        try{engine=new SR()}catch{announce('Could not start the microphone.');return;}
        const browserAllowed=sourceCheckbox.checked;
        if(!browserAllowed){
          if(!('processLocally' in engine)){announce('Enable browser dictation in Details → Voice settings.');return;}
          engine.processLocally=true;
          if(typeof SR.available==='function'){
            announce('Starting microphone…');
            try{const availability=await SR.available({langs:['en-US'],processLocally:true});if(nonce!==speechNonce||active?.base.id!==editorKey||!dialog.open)return;if(availability!=='available'){announce('Enable browser dictation in Details → Voice settings.');return;}}catch{announce('Enable browser dictation in Details → Voice settings.');return;}
          }
        }else if('processLocally' in engine){engine.processLocally=false;}
        if(nonce!==speechNonce||active?.base.id!==editorKey||!dialog.open)return;
        engine.lang='en-US';engine.continuous=true;engine.interimResults=true;engine.maxAlternatives=1;
        if('unspokenPunctuation' in engine)engine.unspokenPunctuation=true;
        const rec={engine,editorKey,nonce,seen:new Set(),start:input.selectionStart,end:input.selectionEnd,failed:false,done:null,timer:null};speech=rec;input.readOnly=true;sourceCheckbox.disabled=true;stopButton.disabled=false;micState(true);announce('Starting microphone…');
        const valid=()=>speech===rec&&active?.base.id===editorKey&&dialog.open;
        engine.onstart=()=>{if(valid())announce('Listening…')};
        engine.onresult=event=>{if(!valid())return;let preview='';for(let i=event.resultIndex;i<event.results.length;i++){const result=event.results[i];const text=String(result[0]?.transcript||'').trim();if(result.isFinal){if(rec.seen.has(i))continue;rec.seen.add(i);if(!text)continue;const before=input.value.slice(0,rec.start),after=input.value.slice(rec.end);const leading=before&&!/\s$/.test(before)&&! /^[.,!?;:]/.test(text)?' ':'';const trailing=after&&!/^\s|^[.,!?;:]/.test(after)?' ':'';const insert=leading+text+trailing;input.setRangeText(insert,rec.start,rec.end,'end');rec.start=rec.end=input.selectionEnd;input.dispatchEvent(new Event('input',{bubbles:true}));active.usedSpeech=true;active.speechMode=browserAllowed?'browser-service':'on-device';}else preview+=text+' ';}interim.textContent=preview.trim();};
        engine.onerror=event=>{if(!valid())return;rec.failed=true;const messages={'not-allowed':'Allow microphone access in your browser to dictate.','service-not-allowed':'Dictation is unavailable here. You can still type.','audio-capture':'No microphone found. Check your connection.','network':'Dictation is unavailable right now. Try again.','no-speech':'No speech heard. Tap the mic to try again.','language-not-supported':'Enable browser dictation in Details → Voice settings.','aborted':'Microphone off'};try{engine.abort()}catch{}endSpeech(rec);announce(messages[event.error]||'Dictation stopped. Your text is kept.');};
        engine.onend=()=>endSpeech(rec);
        try{engine.start()}catch{rec.failed=true;endSpeech(rec);announce('Could not start dictation. Your text is kept.');}
      }
      function populate(){
        select.replaceChildren();for(let i=0;i<candidates.length;i++){const option=document.createElement('option');option.value=String(i);option.textContent=(i===0?'Selected: ':'Section: ')+candidates[i].anchor.label;select.append(option)}select.value='0';
        const anchor=active.base.anchor,title=dialog.querySelector('.comment-target-title');title.textContent=anchor.label;title.title=anchor.label;
        const exists=active.base.route===route()&&resolve(anchor),warning=dialog.querySelector('.comment-warning');warning.hidden=Boolean(exists);warning.textContent='Attached to '+anchor.label+' on another view.';showOutline(exists);
      }
      function open(base,options,existing=false){
        if(active&&dialog.open){dialog.classList.remove('minimized');minimizeButton.textContent='−';minimizeButton.setAttribute('aria-label','Minimize comment');input.focus();announce('Save or close this comment before opening another.');return;}
        abortSpeech();setMode('navigate');active={base:structuredClone(base),existing,usedSpeech:false,openedRoute:route()};candidates=options?.length?options:[{node:resolve(base.anchor),anchor:base.anchor}];
        input.value=base.text||'';detail.value=base.targetDetail||'';sourceCheckbox.checked=browserSpeechAllowed;sourceCheckbox.disabled=false;interim.textContent='';announce('');
        dialog.querySelector('[data-comment=delete]').hidden=!existing;dialog.querySelector('.primary').textContent='Save';
        optionsPanel.hidden=true;optionsButton.setAttribute('aria-expanded','false');dialog.querySelector('.voice-settings').open=false;dialog.classList.remove('minimized');minimizeButton.textContent='−';minimizeButton.setAttribute('aria-label','Minimize comment');
        populate();dialog.show();placeWidget(true);input.focus({preventScroll:true});
      }
      function openExisting(mark){const node=mark.route===route()?resolve(mark.anchor):null;const choices=[{node,anchor:mark.anchor}];if(node){let parent=node.parentElement;while(parent&&parent!==app()&&choices.length<6){if(parent.matches(groups))choices.push({node:parent,anchor:data(parent)});parent=parent.parentElement}}open(mark,choices,true);}
      function cancel(){abortSpeech();active=null;hovered=null;dialog.close('cancel');outline.hidden=true;root.querySelector('[data-mode=note]')?.focus();}
      select.addEventListener('change',()=>{if(!active)return;const chosen=candidates[Number(select.value)];if(!chosen)return;active.base.anchor=structuredClone(chosen.anchor);dialog.querySelector('.comment-target-title').textContent=chosen.anchor.label;dialog.querySelector('.comment-target-title').title=chosen.anchor.label;showOutline(chosen.node)});
      mic.addEventListener('click',()=>void (speech?stopSpeech():startSpeech()));stopButton.addEventListener('click',()=>void stopSpeech());
      dialog.querySelector('[data-comment=cancel]').addEventListener('click',cancel);
      dialog.addEventListener('cancel',e=>{e.preventDefault();cancel()});
      dialog.querySelector('[data-comment=delete]').addEventListener('click',()=>{if(!active)return;const id=active.base.id;cancel();removeMark(id)});
      form.addEventListener('submit',async e=>{e.preventDefault();if(!active||saving)return;saving=true;const key=active.base.id;try{await stopSpeech();if(!active||active.base.id!==key)return;const text=input.value.trim();if(!text){dialog.classList.remove('minimized');input.focus();announce('Add a comment first.');return;}const mark={...active.base,type:'note',text,targetDetail:detail.value.trim(),updatedAt:new Date().toISOString()};if(active.usedSpeech)mark.dictation={mode:active.speechMode,containsAudio:false};saveMark(mark);active=null;dialog.close('save');hovered=null;outline.hidden=true;setMode('navigate');}finally{saving=false}});
      function openList(){list.replaceChildren();const title=document.createElement('h2');title.textContent='Section comments';list.append(title);const notes=getMarks().filter(m=>m.type==='note');if(!notes.length){const p=document.createElement('p');p.textContent='Choose Note, then click a section to add your first comment.';list.append(p)}for(const m of notes){const button=document.createElement('button');button.type='button';button.className='comment-entry';const strong=document.createElement('strong');strong.textContent='#'+m.number+' · '+(m.anchor?.label||'Original pinned note');const small=document.createElement('small');small.textContent=m.route===route()?'This page':m.route;const text=document.createElement('span');text.textContent=m.text;button.append(strong,small,text);button.addEventListener('click',()=>{list.close();if(m.anchor)openExisting(m)});list.append(button)}const close=document.createElement('button');close.type='button';close.textContent='Close comments';close.addEventListener('click',()=>list.close());list.append(close);if(!list.open)list.show();}
      listButton.addEventListener('click',openList);
      function render(marks){
        listButton.textContent='Comments ('+marks.filter(m=>m.type==='note').length+')';pins.replaceChildren();
        const offsets=new Map();
        for(const mark of marks.filter(m=>m.type==='note'&&m.anchor&&m.route===route())){
          const node=resolve(mark.anchor),r=visibleRect(node);if(!r)continue;
          const offset=offsets.get(mark.anchor.selector)||0;offsets.set(mark.anchor.selector,offset+1);
          const button=document.createElement('button');button.type='button';button.className='section-pin';button.setAttribute('aria-label','Open comment '+mark.number+': '+mark.anchor.label);button.title=mark.text;
          const number=document.createElement('span');number.textContent=String(mark.number);const name=document.createElement('span');name.textContent=mark.anchor.label;button.append(number,name);
          button.style.left=Math.min(innerWidth-(innerWidth<500?160:225),Math.max(5,r.right-(innerWidth<500?155:215)))+'px';button.style.top=Math.max(5,Math.min(innerHeight-45,r.top+6+offset*43))+'px';
          button.addEventListener('click',()=>openExisting(mark));button.addEventListener('mouseenter',()=>{hovered=node;showOutline(node)});button.addEventListener('mouseleave',()=>{hovered=null;if(!active)outline.hidden=true});button.addEventListener('focus',()=>showOutline(node));button.addEventListener('blur',()=>{if(!active)outline.hidden=true});pins.append(button);const measured=button.getBoundingClientRect();button.style.left=Math.max(4,Math.min(innerWidth-measured.width-4,Math.max(r.left+4,r.right-measured.width-6)))+'px';
        }
        if(active&&dialog.open){const node=active.base.route===route()?resolve(active.base.anchor):null;showOutline(node);const warning=dialog.querySelector('.comment-warning');warning.hidden=Boolean(node);warning.textContent='Attached to '+active.base.anchor.label+' on another view.';}else if(hovered?.isConnected)showOutline(hovered);else outline.hidden=true;
      }
      const queueRefresh=()=>{if(refreshPending)return;refreshPending=true;requestAnimationFrame(()=>{refreshPending=false;refresh()})};
      document.addEventListener('scroll',queueRefresh,{passive:true,capture:true});addEventListener('resize',queueRefresh);
      const onVisibility=()=>{if(document.hidden)abortSpeech()};document.addEventListener('visibilitychange',onVisibility);addEventListener('pagehide',abortSpeech);
      return {
        begin(event,base){const choices=optionsAt(event.clientX,event.clientY);if(!choices.length){root.querySelector('.status').textContent='Click a visible section, field, heading, or button inside the app.';return;}base.anchor=choices[0].anchor;open(base,choices)},
        hover(event){if(mode!=='note'||dialog.open)return;const choices=optionsAt(event.clientX,event.clientY);hovered=choices[0]?.node||null;showOutline(hovered)},
        onMode(next){mode=next;hovered=null;if(!active)outline.hidden=true;if(next==='note')root.querySelector('.status').textContent='Note: click the exact element or section, then type or dictate a comment.'},
        render,
        pause(){abortSpeech()},
        destroy(){abortSpeech();active=null;hovered=null;input.value='';detail.value='';pins.replaceChildren();dialog.close();list.close();widgetObserver?.disconnect();document.removeEventListener('scroll',queueRefresh,true);removeEventListener('resize',queueRefresh);removeEventListener('resize',queuePosition);removeEventListener('pagehide',abortSpeech);document.removeEventListener('visibilitychange',onVisibility);window.visualViewport?.removeEventListener('resize',queuePosition);window.visualViewport?.removeEventListener('scroll',queuePosition);}
      };
    }
  };
})();
