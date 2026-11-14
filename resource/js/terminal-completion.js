// Transient, event-driven Tab candidates: never appended to the command transcript.
(() => {
  'use strict';
  const { t } = window.JasonSite;
  window.JasonSite.mountTerminalCompletion = ({ input, form, getCommands, resolveDirectory, completionCandidates, isComposing, onChange, onError }) => {
    const list = document.createElement('div');
    list.id = 'terminal-completions';
    list.className = 'terminal-completions';
    list.hidden = true;
    list.setAttribute('role', 'list');
    list.setAttribute('aria-label', t('Tab completions', 'Tab 补全候选'));
    const status = document.createElement('span');
    status.className = 'sr-only';
    status.setAttribute('role', 'status');
    form.append(list, status);
    input.setAttribute('aria-controls', list.id);
    let revision = 0;
    function clear() {
      revision++;
      list.replaceChildren();
      list.hidden = true;
      status.textContent = '';
    }
    function setValue(value) {
      input.value = value;
      input.setSelectionRange(value.length, value.length);
      onChange();
    }
    async function complete() {
      clear();
      const version = revision;
      const value = input.value;
      const match = value.match(/^(\s*)(?:(cd|cat|vim|ls|tree)\s+)?(.*)$/);
      if (!match) return;
      const command = match[2];
      const commandPrefix = match[1] + (command ? command + ' ' : '');
      const token = match[3];
      let tokenPrefix = '';
      try {
        let candidates;
        if (!command) candidates = getCommands();
        else if (command === 'ls' && token.startsWith('-') && !token.includes('/')) candidates = ['-a', '-l', '-al', '-la'];
        else {
          const slash = token.lastIndexOf('/');
          tokenPrefix = slash >= 0 ? token.slice(0, slash + 1) : '';
          const parentPath = slash >= 0 ? (slash === 0 ? '/' : token.slice(0, slash)) : '';
          const directory = parentPath ? await resolveDirectory(parentPath) : undefined;
          const includeFiles = command === 'cat' || command === 'vim' || command === 'ls' || command === 'tree';
          candidates = parentPath && !directory ? [] : await completionCandidates(directory, includeFiles);
        }
        // Ignore stale network completions after editing, a command, blur or navigation.
        if (version !== revision || input.value !== value || document.activeElement !== input || input.disabled) return;
        const leaf = token.slice(tokenPrefix.length);
        const choices = [...new Set(candidates)].filter(name => name.toLowerCase().startsWith(leaf.toLowerCase())).sort((a, b) => a.localeCompare(b));
        const makeValue = name => commandPrefix + tokenPrefix + name;
        if (choices.length === 1) {
          setValue(makeValue(choices[0]));
          status.textContent = t('Completed.', '已补全。');
        } else if (choices.length > 1) {
          const common = choices.reduce((prefix, name) => {
            let i = 0;
            while (i < prefix.length && i < name.length && prefix[i].toLowerCase() === name[i].toLowerCase()) i++;
            return prefix.slice(0, i);
          });
          if (common.length > leaf.length) setValue(makeValue(common));
          for (const name of choices) {
            const item = document.createElement('span');
            item.className = name.endsWith('/') ? 'completion-item directory' : 'completion-item';
            item.setAttribute('role', 'listitem');
            item.textContent = name;
            list.append(item);
          }
          list.hidden = false;
          status.textContent = t(`${choices.length} completions available.`, `${choices.length} 个补全候选。`);
        } else status.textContent = t('No completions.', '无补全候选。');
      } catch (error) {
        if (version === revision) onError(error.message || t('Completion failed.', '补全失败。'));
      }
    }
    input.addEventListener('input', clear);
    input.addEventListener('blur', clear);
    input.addEventListener('compositionstart', clear);
    input.addEventListener('keydown', event => {
      if (event.isComposing || event.keyCode === 229 || isComposing()) return;
      if (event.key === 'Tab') {
        if (event.shiftKey) { clear(); return; }
        event.preventDefault();
        void complete();
      } else if (['Escape', 'ArrowUp', 'ArrowDown', 'Enter'].includes(event.key) || (event.ctrlKey && ['c', 'l'].includes(event.key.toLowerCase()))) clear();
    });
    return { clear };
  };
})();
