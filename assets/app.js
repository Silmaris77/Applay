'use strict';

(() => {
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],app=$('.apx'),menu=$('.theme'),dlg=$('dialog'),out=$('#inside');
  let en=0,theme=1,mode='',answers=[],scene=0,picks=[],draft='',fields=['','',''];
  const t=(p,e)=>en?e:p;
  try{en=+(localStorage.getItem('applay.lang')==='en');let a=localStorage.getItem('applay.look');if(['0','1','2'].includes(a))theme=+a}catch{}
  all('[data-en]').forEach(n=>n.dataset.pl=n.innerHTML);
  all('.looks img,[data-pic]').forEach((n,i)=>n.src=all('.plate img')[n.dataset.pic??i].src);
  all('a[href^="https"]').forEach(n=>{n.target='_blank';n.rel='noopener noreferrer'});
  function applyTheme() {
  app.dataset.look=theme;app.style.setProperty('--ice',['#abd9ff','#ffca99','#82e2ff'][theme]);
  all('[data-visual]').forEach((n,i)=>n.setAttribute('aria-pressed',String(i===theme)));
  try { localStorage.setItem('applay.look', theme); } catch {}
  }
  function prefs(){
  applyTheme();
  document.documentElement.lang=en?'en':'pl';app.lang=document.documentElement.lang;
  $('header nav').setAttribute('aria-label', t('Menu główne', 'Main navigation'));
  all('[data-en]').forEach(n=>n.innerHTML=en?n.dataset.en:n.dataset.pl);
  $('#language').textContent=en?'PL':'EN';story();$('.close').ariaLabel=t('Zamknij','Close');
  $('[data-card-close]').ariaLabel=t('Zamknij kartę','Close notes');
  try{localStorage.setItem('applay.lang',en?'en':'pl')}catch{}
  }
  let chapter = 0;
  let storyChoice = null;
  const conversation = $('#conversation');
  const storySection = $('#dzien87');
  const rewind = $('#rewind');
  const storyMotion = matchMedia('(prefers-reduced-motion: no-preference)');
  const storyClock = $('.story-clock');
  let clockFrame = 0;

  function openQuestionCard(key, text) {
    document.dispatchEvent(new CustomEvent('applay:question-card', { detail: { key, text } }));
  }

  function story() {
    const choices = storyChoices[en];
    const selected = choices[storyChoice];
    const row = chapter === 2 ? selected.dialogue : (en ? storyEN : storyPL)[chapter];
    all('[data-ch]').forEach((button, index) => {
      button.setAttribute('aria-pressed', String(index === chapter));
      button.disabled = index === 2 && !selected;
    });

    conversation.innerHTML = [t('Firma', 'Employer'), 'Marta'].map((speaker, index) =>
      '<article><small>' + speaker + '</small><p>' + row[index] + '</p></article>'
    ).join('');

    if (chapter === 1) {
      conversation.insertAdjacentHTML('beforeend', '<fieldset class="story-choices"><legend>' +
        t('Jesteś Martą. O co zapytasz?', 'You’re Marta. What do you ask?') + '</legend>' +
        choices.map((choice, index) => '<button class="choice" type="button" data-story-choice="' +
          index + '">' + choice.question + '</button>').join('') + '</fieldset>');
    } else {
      conversation.insertAdjacentHTML('beforeend', '<aside><b>' +
        row[2] + '</b>' + row[3] + '</aside>');
    }

    if (chapter === 2) {
      conversation.insertAdjacentHTML('afterbegin', '<div class="story-question" tabindex="-1"><b>' +
        t('Pytanie Marty', 'Marta’s question') + '</b><p>' + selected.question + '</p></div>');
      conversation.insertAdjacentHTML('beforeend', '<button type="button" class="pill story-save" data-story-save>' +
        t('Pobierz pytanie jako TXT', 'Download question as TXT') + '</button>');
      conversation.insertAdjacentHTML('beforeend', '<button type="button" class="pill story-save" data-story-card>' +
        t('Otwórz kartę rozmowy', 'Open interview notes') + '</button>');
    }

    const signal = $('#story-signal');
    signal.hidden = chapter === 0;
    signal.dataset.outcome = chapter === 2 ? (storyChoice === 1 ? 'aligned' : 'apart') : 'pending';
    $('#story-signal-label').textContent = chapter === 2 ? selected.signal :
      t('Dwie perspektywy przed pytaniem', 'Two perspectives before the question');
    rewind.hidden = chapter === 1;
    $('#story-comparison').hidden = chapter !== 2;
    rewind.textContent = chapter === 2 ? t('Wypróbuj drugie pytanie', 'Try the other question') :
      t('Wróć do dnia zero', 'Go back to day zero');
  }
  function changeChapter(next) {
    if (next === chapter) return;
    const from = chapter;
    const direction = next === 1 ? -1 : 1;
    cancelAnimationFrame(clockFrame);
    storyClock.textContent = next === 0 ? '87' : '00';
    chapter = next;
    story();
    $('.chapters').style.setProperty('--chapter', chapter);
    if (!storyMotion.matches) return;

    if (from === 0 && next === 1) {
      const start = performance.now();
      storyClock.textContent = '87';
      const tick = time => {
        const progress = Math.min(1, (time - start) / 850);
        storyClock.textContent = String(Math.ceil(87 * (1 - progress))).padStart(2, '0');
        if (progress < 1) clockFrame = requestAnimationFrame(tick);
      };
      clockFrame = requestAnimationFrame(tick);

      all('.rewind-bead').forEach((bead, index) => {
        const startOffset = index === 0 ? 75 : 25;
        bead.animate([
          { opacity: 0, offsetDistance: startOffset + '%' },
          { opacity: 1, offset: .18 },
          { opacity: 0, offsetDistance: (startOffset - 65) + '%' }
        ], { duration: 850, easing: 'ease-out' });
      });
    }

    if (next === 2) {
      $('.signal-orbits').animate(
        [{ scale: 1 }, { scale: 1.09, offset: .56 }, { scale: 1 }],
        { duration: 900, easing: 'ease-in-out' }
      );
    }

    const panels = [...$('#conversation').children];
    panels.forEach((panel, index) => {
      panel.animate([
        { opacity: 0.55, transform: 'translateX(' + direction * 12 + 'px)' },
        { opacity: 1, transform: 'translateX(0)' }
      ], { duration: 360, delay: index * 45, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
    });
    $('.story-glint').getAnimations().forEach(animation => animation.cancel());
    $('.story-glint').animate([
      { opacity: 0, transform: 'translateX(-22%)' },
      { opacity: 0.72, offset: 0.3 },
      { opacity: 0, transform: 'translateX(24%)' }
    ], { duration: 820, easing: 'ease-out' });
  }

  all('[data-ch]').forEach((button, index) => {
    button.addEventListener('click', () => changeChapter(index));
  });
  rewind.addEventListener('click', () => {
    changeChapter(1);
    conversation.querySelector('[data-story-choice]').focus({ preventScroll: true });
    $('#story-signal').scrollIntoView({ block: 'nearest' });
  });
  conversation.addEventListener('click', (event) => {
    const question = event.target.closest('[data-story-choice]');
    if (question) {
      storyChoice = Number(question.dataset.storyChoice);
      changeChapter(2);
      conversation.querySelector('.story-question').focus({ preventScroll: true });
      $('#story-signal').scrollIntoView({ block: 'nearest' });
      return;
    }
    if (event.target.closest('[data-story-save]')) {
      download(storyChoices[en][storyChoice].question + '\n',
        t('APPLAY-pytanie-na-rozmowe.txt', 'APPLAY-interview-question.txt'));
    }
    if (event.target.closest('[data-story-card]')) {
      openQuestionCard('day-87-' + storyChoice, storyChoices[en][storyChoice].question);
    }
  });
  const mobile=$('.mobileNav');mobile.addEventListener('click',e=>{if(e.target.closest('a'))mobile.open=false});
  document.addEventListener('click',e=>{if(!mobile.contains(e.target))mobile.open=false});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')mobile.open=false});
  let plan=null,fromBrief=false;
  const download=(v,name)=>{let a=document.createElement('a'),u=URL.createObjectURL(new Blob(['\ufeff',v],{type:'text/plain;charset=utf-8'}));a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)};
  prefs();$('#language').onclick=()=>{en=1-en;prefs()};
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false;const b=e.target.closest('button');if(!b)return;
  if(b.dataset.visual!=null){theme=+b.dataset.visual;applyTheme();menu.open=false;menu.querySelector('summary').focus({preventScroll:true})}
  if(b.dataset.act){mode=b.dataset.act;dlg.showModal();render()}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false});
  $('.close').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target===dlg){let q=dlg.getBoundingClientRect();if(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom)dlg.close()}});
  const btn=(key,txt,cl='pill')=>'<button data-do="'+key+'" class="'+cl+'">'+txt+'</button>';
  const title=(name,head)=>'<div class="micro">'+name+'</div><h2 id="title">'+head+'</h2>';
  const emailLink=()=>mode==='note'?'<a id="email-draft" class="pill" href="mailto:krajewski@applay.pl">'+t('Otwórz w poczcie','Open in email')+'</a>':'';
  const interviewCardButton=()=>mode==='play'?btn('card',t('Otwórz kartę rozmowy','Open interview notes')):'';
  const copy=()=>'<textarea id="message" aria-label="'+t('Treść wiadomości','Message')+'"></textarea><small>'+(mode==='play'?t('Edytuj listę i pobierz ją przed rozmową.','Edit and download your questions before the interview.'):t('Otwórz szkic w programie pocztowym albo skopiuj tekst do LinkedIn.','Open the draft in your email app or copy the text to LinkedIn.'))+'</small><div class="actions">'+btn('copy',t('Kopiuj tekst','Copy text'),'cta')+btn('save',t('Pobierz TXT','Download TXT'))+emailLink()+interviewCardButton()+'</div><small role="status" id="status"></small>';
  const labels=()=>[t('Czego potrzebujesz?','What do you need?'),t('Co ma się wydarzyć i do kiedy?','What needs to happen and by when?'),t('Co dziś stoi na przeszkodzie?','What is getting in the way?')];
  function render(){
  let z='',value='',q=questions[en],n=answers.length,ds=dialogues[en];
  if(mode==='lab'){
  if(n<5){z=title('Decision Lab · '+(n+1)+' / 5',q[n][0])+'<progress value="'+(n+1)+'" max="5" aria-label="Decision Lab"></progress><div class="answers">'+q[n].slice(1).map((x,i)=>btn('a'+i,x,'choice')).join('')+'</div>'}
  else{let [a,b,c,d,f]=answers,k=c===2||b===2?0:b===1||a===2||f===2?1:a===1||c===1||f===1?2:3;
  let result=[t('Ustalcie zakres roli','Clarify the role'),t('Rozważ czasowe wsparcie','Consider interim support'),t('Zaplanuj budowę zespołu','Plan the hiring sequence'),t('Zacznij od direct search','Start with direct search')][k];
  let advice=[t('Uzgodnijcie, za jaki wynik odpowie nowa osoba i które decyzje podejmie samodzielnie.','Agree on what the new hire will deliver and which decisions they can make.'),t('Określ, co ma zostać po projekcie i kto przejmie odpowiedzialność.','Define the handover and who takes ownership after the project.'),t('Kto powinien dołączyć pierwszy, żeby pomóc wybrać pozostałe osoby?','Who should join first to help hire the rest of the team?'),t('Wybierz trzy firmy, w których ktoś mierzył się z podobnym wyzwaniem. Co mogłoby przekonać tę osobę do zmiany?','Identify three companies dealing with a similar challenge. What might convince someone there to move?')][k];
  z=title(t('Proponowany kierunek','Suggested approach'),result)+'<p>'+advice+'</p><p class="tip">'+[t('Na najbliższe tygodnie ustal też, kto może przejąć zadanie od razu.','Decide who can take immediate ownership in the next few weeks.'),t('Zapisz jeden mierzalny rezultat na koniec kwartału.','Write down one measurable target for quarter-end.'),t('Przed startem porównaj oczekiwania dwóch osób z zespołu.','Compare expectations with two people on the team before you start.')][d]+'</p>'+btn('toBrief',t('Uzupełnij brief','Complete the brief'),'cta');
  }
  if(n)z+='<div class="actions">'+btn('back',t('Wstecz','Back'))+btn('reset',t('Od początku','Start over'))+'</div>'}
  if(mode==='play'){
  if(scene<3){let row=ds[scene],p=picks[scene];z=title(t('Fikcyjna rozmowa','Practice scenario')+' · '+(scene+1)+' / 3',row[1])+'<progress max="3" value="'+(scene+1)+'" aria-label="Scena"></progress><p>'+t('Jak odpowiesz? Wybierz pytanie.','How would you respond? Pick a question.')+'</p><div class="answers">'+[0,1].map(i=>'<button class="choice" aria-pressed="'+(p===i)+'" data-do="p'+i+'">'+row[i+2]+'</button>').join('')+'</div>';
  if(p!=null)z+='<small>'+t('Przykładowa odpowiedź','Possible answer')+'</small><p>'+row[p+4]+'</p><p>'+row[6]+'</p>';
  z+='<div class="actions">'+(scene?btn('prev',t('Wstecz','Back')):'')+(p!=null?btn('next',scene===2?t('Zbierz pytania','Collect questions'):t('Następna scena','Next scenario'),'cta'):'')+'</div>'}
  else{value=plan??ds.map((d,i)=>(i+1)+'. '+d[0]+'\n'+d[2+picks[i]]+'\n'+t('Do ustalenia — ','Discuss — ')+d[6]).join('\n\n');z=title(t('Przed spotkaniem','Before the interview'),t('Twoje trzy pytania','Your three questions'))+copy()+'<div class="actions">'+btn('prev',t('Wstecz','Back'))+btn('replay',t('Od początku','Start over'))+'</div>'}}
  if(mode==='brief')z=title('APPLAY',t('Krótki brief dla Jakuba','A short brief for Jakub'))+labels().map((l,i)=>'<label>'+l+'<textarea maxlength="1800" data-field="'+i+'"></textarea></label>').join('')+btn('build',t('Przygotuj wiadomość','Draft a message'),'cta')+'<small id="status" role="status"></small>';
  if(mode==='note'){z=title('APPLAY',t('Wiadomość do Jakuba','Message to Jakub'))+copy()+(fromBrief?btn('edit',t('Wróć do briefu','Edit the brief'),'quiet'):'');value=draft}
  out.innerHTML=z;all('[data-field]').forEach((e,i)=>{e.value=fields[i];e.oninput=()=>fields[i]=e.value});
  if($('#message')){$('#message').value=value;$('#message').oninput=()=>{if(mode==='note')draft=$('#message').value;else plan=$('#message').value}}
  const emailDraft=$('#email-draft');
  if(emailDraft)emailDraft.addEventListener('click',()=>{const subject=t('Kontakt przez APPLAY','Enquiry via APPLAY');emailDraft.href='mailto:krajewski@applay.pl?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent($('#message').value)});
  dlg.scrollTop=0;$('#title').tabIndex=-1;$('#title').focus({preventScroll:true})}
  out.onclick=async e=>{let k=e.target.closest('[data-do]')?.dataset.do;if(!k)return;
  if(/^a[012]$/.test(k))answers.push(+k[1]);
  if(k==='reset'){answers=[]}if(k==='back')answers.pop();
  if(k==='toBrief'){mode='brief';fields=[questions[en][0][1+answers[0]]+' · '+questions[en][1][1+answers[1]],questions[en][4][1+answers[4]]+' — '+questions[en][3][1+answers[3]],questions[en][2][1+answers[2]]]}
  if(/^p[01]$/.test(k)){if(picks[scene]!==+k[1])plan=null;picks[scene]=+k[1]}if(k==='next')scene++;if(k==='prev')scene--;if(k==='replay'){scene=0;picks=[];plan=null}
  if(k==='edit')mode='brief';if(k==='build'){if(!fields.some(x=>x.trim())){$('#status').textContent=t('Wpisz odpowiedź na przynajmniej jedno pytanie.','Please answer at least one question.');return}draft=t('Cześć Jakub, chcę porozmawiać o rekrutacji.','Hi Jakub, I’d like to discuss hiring.')+'\n\n'+fields.map((x,i)=>x.trim()?labels()[i]+'\n'+x.trim():'').filter(Boolean).join('\n\n');mode='note';fromBrief=true}
  if(k==='card'){openQuestionCard('interview-'+picks.join('-'),$('#message').value);return}
  if(k==='save'){let v=$('#message').value;if(!v.trim()){$('#message').focus();return}download(v,mode==='play'?'APPLAY-'+t('pytania','questions')+'.txt':'APPLAY-'+t('wiadomosc','message')+'.txt');return}
  if(k==='copy'){let m=$('#message');if(!m.value.trim()){m.focus();return}m.select();try{await navigator.clipboard.writeText(m.value);$('#status').textContent=t('Tekst skopiowany.','Text copied.')}catch{$('#status').textContent=t('Tekst jest zaznaczony. Użyj opcji Kopiuj.','Text selected. Use Copy.')}return}render()};
})();
