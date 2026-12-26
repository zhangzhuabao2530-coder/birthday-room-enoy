// Cinematic Otome-style first-person inner monologue dialogue bar
export function createStoryDialogue() {
  const root = document.createElement('section');
  root.id = 'story-dialogue';
  root.setAttribute('aria-live', 'polite');
  root.setAttribute('aria-label', '故事旁白');
  root.classList.add('is-hidden');

  root.innerHTML = `
    <div class="sd-inner">
      <div class="sd-rule" aria-hidden="true"><span></span><i>✦</i><span></span></div>
      <div class="sd-text-wrap" role="button" tabindex="0" aria-label="点击继续">
        <p class="sd-text"></p>
        <span class="sd-caret" aria-hidden="true">▾</span>
      </div>
      <div class="sd-actions"></div>
    </div>
  `;

  document.body.appendChild(root);

  const textWrap = root.querySelector('.sd-text-wrap');
  const textEl = root.querySelector('.sd-text');
  const caretEl = root.querySelector('.sd-caret');
  const actionsEl = root.querySelector('.sd-actions');

  let queue = [];
  let lineIndex = 0;
  let currentFullText = '';
  let charIndex = 0;
  let typingTimer = 0;
  let typing = false;
  let currentActions = [];
  let onCompleteCb = null;
  let suppressed = false;
  let hasContent = false;

  function clearTyping() {
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = 0;
    }
    typing = false;
  }

  function renderActions(actions) {
    actionsEl.innerHTML = '';
    if (!actions?.length) {
      actionsEl.classList.remove('is-visible');
      return;
    }
    for (const act of actions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = act.primary ? 'sd-choice is-primary' : 'sd-choice';
      btn.textContent = act.label;
      btn.addEventListener('click', e => {
        e.stopPropagation();
        if (act.dismiss !== false) hide();
        act.onClick?.();
      });
      actionsEl.appendChild(btn);
    }
    actionsEl.classList.add('is-visible');
  }

  function finishCurrentLine() {
    clearTyping();
    textEl.textContent = currentFullText;
    const hasMore = lineIndex < queue.length - 1;
    caretEl.classList.toggle('is-visible', hasMore);
    if (!hasMore) {
      renderActions(currentActions);
    }
  }

  function typeLine(text) {
    clearTyping();
    currentFullText = text;
    charIndex = 0;
    textEl.textContent = '';
    caretEl.classList.remove('is-visible');
    actionsEl.classList.remove('is-visible');

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      finishCurrentLine();
      return;
    }

    typing = true;
    function step() {
      charIndex++;
      textEl.textContent = currentFullText.slice(0, charIndex);
      if (charIndex < currentFullText.length) {
        const ch = currentFullText[charIndex - 1];
        const delay = /[。！？…]/.test(ch) ? 140 : /[，、；]/.test(ch) ? 80 : 28;
        typingTimer = window.setTimeout(step, delay);
      } else {
        finishCurrentLine();
      }
    }
    typingTimer = window.setTimeout(step, 35);
  }

  function syncVisibility() {
    const show = hasContent && !suppressed;
    root.classList.toggle('is-hidden', !show);
    root.setAttribute('aria-hidden', String(!show));
  }

  function advance() {
    if (!hasContent || suppressed) return;
    if (typing) {
      finishCurrentLine();
      return;
    }
    if (lineIndex < queue.length - 1) {
      lineIndex++;
      typeLine(queue[lineIndex]);
    } else if (!currentActions.length) {
      hide();
      onCompleteCb?.();
    }
  }

  function say(lines, { actions = [], onComplete = null } = {}) {
    queue = Array.isArray(lines) ? lines : [String(lines)];
    lineIndex = 0;
    currentActions = actions;
    onCompleteCb = onComplete;
    hasContent = queue.length > 0;
    syncVisibility();
    if (hasContent) {
      typeLine(queue[0]);
    }
  }

  function hide() {
    clearTyping();
    hasContent = false;
    actionsEl.classList.remove('is-visible');
    syncVisibility();
  }

  textWrap.addEventListener('click', advance);
  textWrap.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      advance();
    }
  });

  return {
    say,
    hide,
    setSuppressed(isSuppressed) {
      suppressed = Boolean(isSuppressed);
      syncVisibility();
    },
    get visible() {
      return hasContent && !suppressed;
    },
  };
}
