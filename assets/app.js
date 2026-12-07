'use strict';

(() => {
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],app=$('.apx'),menu=$('.theme'),dlg=$('dialog'),out=$('#inside');
  let en=0,theme=1,mode='',answers=[],scene=0,picks=[],draft='',fields=['','',''];
  const t=(p,e)=>en?e:p;
  try{en=+(localStorage.getItem('applay.lang')==='en');let a=localStorage.getItem('applay.look');if(['0','1','2'].includes(a))theme=+a}catch{}
  all('[data-en]').forEach(n=>n.dataset.pl=n.innerHTML);
  const themeImages = all('.plate img');
  all('[data-visual]').forEach(button => {
    button.querySelector('img').src = themeImages[Number(button.dataset.visual)].src;
  });
  all('[data-pic]').forEach(image => {
    image.src = themeImages[Number(image.dataset.pic)].src;
  });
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
  const themeTrigger = menu.querySelector('summary');
  themeTrigger.title = t('Zmień wygląd strony', 'Change site appearance');
  themeTrigger.setAttribute('aria-label', themeTrigger.title);
  $('#language').textContent=en?'PL':'EN';story();$('.close').ariaLabel=t('Zamknij','Close');
  $('[data-card-close]').ariaLabel=t('Zamknij kartę','Close notes');
  try{localStorage.setItem('applay.lang',en?'en':'pl')}catch{}
  }
  let chapter = 0;
  let storyChoice = null;
  const conversation = $('#conversation');
  const storyMotion = matchMedia('(prefers-reduced-motion: no-preference)');
  const storySignal = $('#story-signal');
  const storyComparison = $('#story-comparison');

  function openQuestionCard(key, text) {
    document.dispatchEvent(new CustomEvent('applay:question-card', { detail: { key, text } }));
  }

  function story() {
    const choices = storyChoices[en];
    const currentChoice = choices[storyChoice];
    const steps = all('.chapters li');
    steps.forEach((step, index) => {
      if (index === chapter) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    $('.chapters').style.setProperty('--chapter', chapter);

    const heading = label => '<h3 class="story-step-title" tabindex="-1">' + label + '</h3>';
    if (chapter === 0) {
      conversation.innerHTML = '<div class="story-entry"><p>' +
        t('Wybierzesz jedno z dwóch pytań i od razu zobaczysz, co odpowie firma.',
          'Choose one of two questions and see the company’s response right away.') +
        '</p><button class="cta" id="rewind" type="button" data-story-step="1">' +
        t('Wróć do rozmowy rekrutacyjnej', 'Revisit the interview') + '</button></div>';
    }

    if (chapter === 1) {
      const offer = (en ? storyEN : storyPL)[1][0];
      conversation.innerHTML = heading(t('Jesteś Martą. O co zapytasz?', 'You’re Marta. What do you ask?')) +
        '<p class="story-offer"><b>' + t('Firma mówi:', 'The employer says:') + '</b> ' + offer + '</p>' +
        '<div class="story-choices">' + choices.map((choice, index) =>
          '<button class="choice" type="button" data-story-choice="' + index + '">' + choice.question + '</button>'
        ).join('') + '</div><div class="actions story-tools"><button class="pill" type="button" data-story-step="0">' +
        t('Wróć do wprowadzenia', 'Back to the introduction') + '</button></div>';
    }

    if (chapter === 2) {
      const row = currentChoice.dialogue;
      conversation.innerHTML = heading(t('Co odpowiedziała firma?', 'How did the employer respond?')) +
        '<div class="story-question"><b>' + t('Twoje pytanie', 'Your question') + '</b><p>' + currentChoice.question + '</p></div>' +
        [t('Firma', 'Employer'), 'Marta'].map((speaker, index) =>
          '<article><small>' + speaker + '</small><p>' + row[index] + '</p></article>'
        ).join('') +
        '<aside><b>' + row[2] + '</b>' + row[3] + '</aside>' +
        '<div class="actions story-tools"><button type="button" class="cta" data-story-step="1">' +
        t('Sprawdź drugie pytanie', 'Try the other question') +
        '</button><button type="button" class="pill" data-story-card>' +
        t('Otwórz kartę rozmowy', 'Open interview notes') +
        '</button><button type="button" class="pill" data-story-save>' +
        t('Pobierz pytanie jako TXT', 'Download question as TXT') + '</button></div>';
    }

    storySignal.hidden = chapter !== 2;
    storySignal.dataset.outcome = storyChoice === 1 ? 'aligned' : 'apart';
    $('#story-signal-label').textContent = chapter === 2 ? currentChoice.signal : '';
    storyComparison.hidden = chapter !== 2;
    if (chapter !== 2) storyComparison.open = false;
  }

  function changeChapter(next) {
    if (next === chapter) return;
    chapter = next;
    story();
    const focusTarget = conversation.querySelector('.story-step-title, #rewind');
    focusTarget.focus({ preventScroll: true });
    focusTarget.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    if (!storyMotion.matches) return;

    const glint = $('.story-glint');
    glint.getAnimations().forEach(animation => animation.cancel());
    glint.animate([
      { opacity: 0, transform: 'translateX(-22%)' },
      { opacity: 0.62, offset: 0.3 },
      { opacity: 0, transform: 'translateX(24%)' }
    ], { duration: 720, easing: 'ease-out' });
  }

  conversation.addEventListener('click', event => {
    const step = event.target.closest('[data-story-step]');
    if (step) {
      changeChapter(Number(step.dataset.storyStep));
      return;
    }

    const question = event.target.closest('[data-story-choice]');
    if (question) {
      storyChoice = Number(question.dataset.storyChoice);
      changeChapter(2);
      return;
    }

    if (event.target.closest('[data-story-save]')) {
      download(storyChoices[en][storyChoice].question + '\n',
        t('APPLAY-pytanie-na-rozmowe.txt', 'APPLAY-interview-question.txt'));
    }
    if (event.target.closest('[data-story-card]')) {
      openQuestionCard('marta-' + storyChoice, storyChoices[en][storyChoice].question);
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
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    const restoreFocus = menu.contains(document.activeElement);
    menu.open = false;
    if (restoreFocus) menu.querySelector('summary').focus({ preventScroll: true });
  });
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
