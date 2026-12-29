(() => {
  'use strict';
  const quiz = window.BestieQuiz;
  const locales = window.bestieStrings;
  const find = selector => document.querySelector(selector);
  const stage = find('#stage');
  const picker = find('#language');
  const status = find('#status');
  const hasLanguage = code => Object.prototype.hasOwnProperty.call(locales, code);
  let lang = [new URLSearchParams(location.search).get('lang'),
    ...(navigator.languages || [navigator.language]).map(code => code.toLowerCase().split('-')[0])
  ].find(hasLanguage) || 'en';
  // Index 0 is the tutorial, 1–10 are everyday themes, 11–13 are featured events.
  const creatorThemeCount = 13;
  const featuredTheme = {palace:11,beach:12,christmas:13};
  const instagram = location.pathname.startsWith('/ig/');
  const gameEvents = new Map([[1002, 11], [1003, 12], [1004, 13]]);
  const scenes = ['Park','Date','School','Shopping','Cafe','Picnic','Sports','Birthday','Concert','Office','Banquet',
    'Princess','Seaside','Christmas'];
  let t, round, choices, guessing, pending, epoch = 0;
  const sound = button('', '', () => {
    muted = !muted;
    if (muted) {
      clips.forEach(clip => clip.pause());
      window.BestieReveal?.mute();
    }
    else play('click');
    soundLabel();
  });
  const clips = new Map();
  let muted = false;
  sound.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z"/><path class="waves" d="M15 8q4 4 0 8M18 4q8 8 0 16"/><path class="off" d="m16 9 6 6m0-6-6 6"/></svg>';
  picker.before(sound);
  function soundLabel() {
    sound.setAttribute('aria-pressed', String(muted));
    sound.setAttribute('aria-label', muted ? t.unmute : t.mute);
  }
  function play(name) {
    if (muted) return;
    try {
      if (!clips.has(name)) clips.set(name, new Audio('/bestie/sfx/' + name + '.mp3'));
      const clip = clips.get(name);
      clip.volume = name === 'tap_gain' ? .25 : .48;
      clip.currentTime = 0;
      clip.play().catch(() => {});
    } catch { /* A browser can block playback without interrupting the quiz. */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clips.forEach(clip => clip.pause());
  });
  for (const [value, info] of Object.entries(locales)) {
    picker.add(new Option(info.lang, value, false, lang === value));
  }
  function translate() {
    t = locales[lang];
    soundLabel();
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
    document.title = t.title + ' · Left or Right | Starlane';
    picker.setAttribute('aria-label', t.language);
    find('.brand').href = '/?lang=' + lang;
    find('footer a').href = '/privacy.html?lang=' + lang;
    find('footer a').textContent = t.privacy;
    find('#download').textContent = t.download;
    find('#more').textContent = t.more + ' ↗';
  }
  picker.onchange = () => {
    lang = picker.value;
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
    translate();
    render();
  };
  // The modal keeps the current round alive, even for visitors who use Back.
  let privacy, stopReveal;
  const policy = find('footer a');
  policy.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) {
      policy.target = '_blank';
      policy.rel = 'noopener noreferrer';
      return;
    }
    event.preventDefault();
    if (privacy) return;
    const dialog = el('dialog','privacy');
    dialog.setAttribute('aria-label', t.privacy);
    const frame = el('iframe');
    frame.title = t.privacy;
    frame.src = policy.href;
    const close = () => {
      if (privacy !== dialog) return;
      privacy = null;
      dialog.close();
      dialog.remove();
      if (history.state?.bestiePrivacy) history.back();
    };
    dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dialog.append(button('quiet','‹  ' + t.back,close),frame);
    document.body.append(dialog);
    privacy = dialog;
    history.pushState({bestiePrivacy:true},'',location.href);
    dialog.showModal();
  };
  window.addEventListener('popstate', () => {
    if (privacy) {
      privacy.close();
      privacy.remove();
      privacy = null;
    }
  });

  function load() {
    const params = new URLSearchParams(location.hash.slice(1));
    guessing = !!location.hash || /\/(game|play|result)\//.test(location.pathname);
    const requested = new URLSearchParams(location.search).get('event');
    const theme = Object.hasOwn(featuredTheme, requested) ? featuredTheme[requested] : instagram ? 13 : undefined;
    round = guessing ? (params.getAll('q').length === 1 && quiz.decode(params.get('q'))) : quiz.make(theme);
    choices = [];
    render();
  }
  function create() {
    const previous = round && round.theme;
    history.replaceState(null, '', '/bestie/?lang=' + lang);
    // Give a returning player a different occasion without an extra start screen.
    guessing = false;
    choices = [];
    if (instagram && previous >= 11 && previous <= 13) {
      round = quiz.make(previous === 11 ? 13 : previous - 1);
    } else if (previous >= 1 && previous <= creatorThemeCount) {
      const next = 1 + Math.floor(Math.random() * (creatorThemeCount - 1));
      round = quiz.make(next >= previous ? next + 1 : next);
    } else round = quiz.make();
    render();
  }
  function el(tag, cls, text) {
    const elem = document.createElement(tag);
    if (cls) elem.className = cls;
    if (text !== undefined) elem.textContent = text;
    return elem;
  }
  function button(cls, label, action) {
    const node = el('button', cls, label);
    node.type = 'button';
    node.onclick = event => {
      if (cls === 'action' || cls === 'quiet' || cls === 'action alt') play('click');
      action(event);
    };
    return node;
  }
  function heading(title, subtitle) {
    const text = el('h1', '', title);
    text.tabIndex = -1;
    stage.append(text, el('p', 'hint', subtitle));
  }
  function art(id) {
    const wrapper = el('span', 'art');
    const img = el('img');
    img.alt = '';
    img.draggable = false;
    img.src = '/bestie/art/' + id + '.png';
    wrapper.append(img);
    return wrapper;
  }
  function line(answers, compare = false) {
    const list = el('ol', 'slots');
    t.parts.forEach((name,i) => {
      const cell = el('li');
      const chosen = i < answers.length;
      cell.setAttribute('aria-label', name + (chosen ? ' · ' + (answers[i] ? t.right : t.left) : ''));
      cell.append(art(chosen ? round.pairs[i][answers[i]] : 'part' + (i+1)));
      if (chosen) cell.className = 'chosen';
      else if (i === answers.length) cell.setAttribute('aria-current', 'step');
      if (compare) {
        const match = answers[i] === round.answers[i];
        const mark = el('span', match ? 'mark yes' : 'mark', match ? '✓' : '×');
        cell.setAttribute('aria-label', name + ' · ' + (match ? t.match : t.miss));
        cell.append(mark);
      }
      list.append(cell);
    });
    return list;
  }
  function undo() {
    choices.pop();
    render();
  }
  // Use the game's head, hair and face slots in the same coordinate system as
  // the full looks. The neutral top is only a backdrop for the first question.
  async function portrait(artwork, id, step) {
    if (!window.BestieModel || (step !== 0 && step !== 5)) return;
    const head = el('canvas');
    const first = step === 0;
    const ids = first ? [id,10178,10199,10137,10190,10248]
      : round.pairs.map((pair,i) => i === 5 ? id : pair[choices[i]]);
    if (!await window.BestieModel.draw(head,ids,true) || !artwork.isConnected) return;
    const face = el('canvas','portrait');
    const size = first ? 206 : 172;
    face.width = face.height = size;
    const ctx = face.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(head,187 - size/2,first ? 47 : 68,size,size,0,0,size,size);
    artwork.append(face);
    artwork.firstChild.hidden = true;
  }
  // The first web challenges used theme 0 with the date backdrop.
  // 1001 is the game's special tutorial in the amusement park.
  function themeIndex() {
    if (round.theme === 1001) return 0;
    if (round.source === 0 && gameEvents.has(round.theme)) return gameEvents.get(round.theme);
    return round.theme >= 1 && round.theme <= creatorThemeCount ? round.theme : 1;
  }
  function themeName() { return t.themes[themeIndex()]; }
  function occasion(step) {
    const editable = !guessing && step === 0;
    const badge = el(editable ? 'label' : 'div', 'occasion');
    badge.append(el('span','', t.themeLabel), el('strong','',themeName()));
    if (editable) {
      const view = epoch;
      const select = el('select');
      select.setAttribute('aria-label',t.switchTheme);
      const ids = Array.from({length:creatorThemeCount}, (_,i) => i + 1);
      if (instagram) ids.reverse();
      ids.forEach(id => {
        select.add(new Option(t.themes[id], id, false, round.theme === id));
      });
      select.onchange = () => {
        const id = Number(select.value);
        if (pending || view !== epoch || guessing || choices.length || id === round.theme) return;
        play('click');
        round = quiz.make(id);
        render();
        stage.querySelector('.occasion select')?.focus({preventScroll:true});
      };
      badge.append(el('b','',t.switchTheme + ' ▾'), select);
    }
    return badge;
  }
  function question() {
    const step = choices.length;
    heading(guessing ? t.guess : t.make, guessing ? t.guessHint : t.makeHint);
    const progress = el('div', 'progress');
    progress.setAttribute('aria-live', 'polite');
    progress.append(el('span', '', t.parts[step]), el('b', '', (step+1) + ' / 6'));
    const cards = el('div', 'cards');
    const buttons = [];
    let loaded = 0;
    const view = epoch;
    round.pairs[step].forEach((id,side) => {
      const option = button(side ? 'right' : 'left', '', () => {
        if (pending || view !== epoch) return;
        play(side ? 'right' : 'left');
        const dest = stage.querySelector('[aria-current]');
        if (dest && option.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const from = picture.getBoundingClientRect();
          const to = dest.getBoundingClientRect();
          const dx = to.x + to.width/2 - from.x - from.width/2;
          const dy = to.y + to.height/2 - from.y - from.height/2;
          const flying = picture.cloneNode(true);
          const original = picture.querySelector('canvas');
          if (original) flying.querySelector('canvas').getContext('2d').drawImage(original,0,0);
          Object.assign(flying.style, {position:'fixed', left:from.x+'px', top:from.y+'px',
            width:from.width+'px', height:from.height+'px', zIndex:2});
          stage.append(flying);
          flying.animate([{transform:'scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+(to.width/from.width)+')'}],
            {duration:270,easing:'ease-in-out',fill:'forwards'});
        }
        for (const b of buttons) b.disabled = true;
        option.classList.add('picked');
        pending = setTimeout(() => {
          choices.push(side);
          if (choices.length === 6 && window.BestieReveal) {
            stopReveal = window.BestieReveal.play(stage, muted, () => render(true, true));
            return;
          }
          play(choices.length === 6 ? 'pickdone' : 'tap_gain');
          render(true);
        }, 275);
      });
      buttons.push(option);
      option.disabled = true;
      const picture = art(id);
      const image = picture.firstChild;
      image.onload = () => {
        if (view === epoch && ++loaded === 2) buttons.forEach(b => b.disabled = false);
      };
      image.onerror = () => {
        if (view === epoch) status.replaceChildren(el('span','',t.error), button('quiet', t.retry, () => render()));
      };
      option.append(picture, el('strong','', side ? t.right : t.left));
      cards.append(option);
      portrait(picture,id,step);
    });
    const divider = el('span','divider','♥');
    divider.setAttribute('aria-hidden','true');
    cards.append(divider);
    const info = el('div','round-info');
    info.append(occasion(step),progress);
    stage.append(info, cards, line(choices));
    window.BestieModel?.preload(round.pairs[step]);
    if (step) stage.append(button('quiet','‹  ' + t.back, undo));
    else stage.append(el('p','note', t.tips));
    if (step < 5) {
      for (const id of round.pairs[step + 1]) new Image().src = '/bestie/art/' + id + '.png';
    }
  }
  function shareURL() {
    const path = guessing ? 'result' : 'play';
    const origin = ['joystarlane.github.io', 'www.joystarlane.com'].includes(location.hostname)
      ? 'https://joystarlane.com' : location.origin;
    return origin + '/bestie/' + path + '/#q=' + quiz.encode(round);
  }
  async function copy(text) {
    const view = epoch;
    try {
      await navigator.clipboard.writeText(text);
      if (view === epoch) status.textContent = t.copied;
    } catch {
      if (view !== epoch) return;
      const input = el('textarea');
      input.readOnly = true;
      input.value = text;
      input.setAttribute('aria-label', t.linkLabel);
      input.onclick = () => input.select();
      status.replaceChildren(el('span', '', t.manual), input);
      input.select();
    }
  }
  function backdrop() {
    return '/bestie/scenes/' + scenes[themeIndex()] + '.jpg';
  }
  function runway() {
    if (!window.BestieModel) return;
    const scene = el('div','runway');
    scene.style.backgroundImage = 'url(' + backdrop() + ')';
    const outfit = (answers, label) => {
      const look = el('figure','look');
      const canvas = el('canvas');
      canvas.width = 384;
      canvas.height = 768;
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',label);
      const labelText = el('figcaption','',label);
      const ids = round.pairs.map((pair,i) => pair[answers[i]]);
      const draw = () => {
        look.replaceChildren(labelText,canvas);
        window.BestieModel.draw(canvas,ids).then(ok => {
          if (!look.isConnected) return;
          if (!ok) {
            look.replaceChildren(labelText, button('retry', t.error + ' · ' + t.retry, draw));
            return;
          }
          canvas.classList.add('ready');
        });
      };
      scene.append(look);
      draw();
    };
    if (guessing) outfit(round.answers,t.friendShort);
    outfit(choices,guessing ? t.guessShort : t.lookShort);
    stage.append(scene);
  }
  function result() {
    const score = guessing ? quiz.score(round,choices) : 0;
    if (guessing) {
      heading(t.score.replace('{n}',score), themeName() + ' · ' + (score === 6 ? t.perfect : score >= 4 ? t.close : t.different));
      runway();
      stage.append(line(choices,true));
    } else {
      round.answers = choices.slice();
      heading(t.done, t.inviteTheme.replace('{theme}',themeName()));
      runway();
      stage.append(line(choices));
    }
    const message = guessing
      ? t.resultTheme.replace('{theme}',themeName()).replace('{score}',score)
      : t.shareTheme[themeIndex()];
    const url = shareURL();
    const main = button('action', (guessing ? t.returnScore : t.send) + '  ↗', async () => {
      if (!navigator.share) return copy(message + '\n' + url);
      const view = epoch;
      main.disabled = true;
      try {
        await navigator.share({title: t.title, text: message, url});
      } catch (e) {
        if (e.name !== 'AbortError' && epoch === view) await copy(message + '\n' + url);
      } finally {
        main.disabled = false;
      }
    });
    const actions = el('div','actions');
    actions.append(main, button('action alt', guessing ? t.create : t.again, create));
    stage.append(actions);
    find('#replay')?.remove();
    if (guessing) {
      const replay = button('quiet',t.replay, () => {
        choices = [];
        render();
      });
      replay.id = 'replay';
      find('#more').before(replay);
    }
    find('#stores').hidden = false;
  }
  function render(fromPick = false, covered = false) {
    if (!covered && stopReveal) {
      stopReveal();
      stopReveal = null;
    }
    clearTimeout(pending);
    pending = null;
    epoch++;
    stage.replaceChildren();
    status.replaceChildren();
    find('#stores').hidden = true;
    document.body.classList.toggle('finished', choices.length === 6);
    document.body.classList.toggle('themed', !!round);
    if (round) document.body.style.setProperty('--scene','url(' + backdrop() + ')');
    else document.body.style.removeProperty('--scene');
    if (!round) {
      heading(t.title,t.bad);
      stage.append(button('action', t.newGame, create));
    } else if (choices.length === 6) result();
    else question();
    if (choices.length === 6 || !fromPick && document.activeElement !== picker) window.scrollTo(0,0);
    if (fromPick && document.body.matches(':focus-within') === false) {
      stage.querySelector('h1').focus({preventScroll: true});
    }
  }
  translate();
  window.addEventListener('hashchange',load);
  load();
})();
