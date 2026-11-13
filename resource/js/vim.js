(() => {
'use strict';
const { highlightVimText } = window.JasonSite;

window.JasonSite.createVimViewer = function createVimViewer({ onClose }) {
  const vimViewer = document.getElementById('vim-viewer');
  const vimContent = document.getElementById('vim-content');
  const vimHighlight = document.getElementById('vim-highlight');
  vimContent.addEventListener('scroll', () => {
    vimHighlight.scrollTop = vimContent.scrollTop;
    vimHighlight.scrollLeft = vimContent.scrollLeft;
  });
  let vimLineHeight = 22;
  let visualMode = null;
  let visualAnchor = 0;
  let cursorColumn = null;
  let pendingYank = false;
  let searchQuery = '';
  let lastSearchIndex = -1;
  const vimExCommand = document.getElementById('vim-ex-command');
  function vimTextNode() { return vimContent.firstChild; }
  let vimCursorIndex = 0;
  function cursorPosition() {
    if (visualMode) return vimCursorIndex;
    const selection = window.getSelection(); const node = vimTextNode();
    if (selection && selection.focusNode === node) return selection.focusOffset;
    return 0;
  }
  function placeCursor(position) {
    const node = vimTextNode(); if (!node) return;
    const offset = Math.max(0, Math.min(position, node.length));
    vimCursorIndex = offset;
    const range = document.createRange(); range.setStart(node, offset); range.collapse(true);
    const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
  }
  function updateVisualSelection(position) {
    const node = vimTextNode(); if (!node) return;
    let start = Math.min(visualAnchor, position), end = Math.max(visualAnchor, position);
    if (visualMode === 'line') {
      const text = node.textContent;
      start = text.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      const lineEnd = text.indexOf('\n', end);
      end = lineEnd < 0 ? text.length : lineEnd + 1;
    } else if (end < node.length) end += 1;
    const range = document.createRange(); range.setStart(node, start); range.setEnd(node, Math.max(start, end));
    const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
  }
  function setVimCursor(position) {
    const node = vimTextNode(); if (!node) return;
    const offset = Math.max(0, Math.min(position, node.length));
    vimCursorIndex = offset;
    if (visualMode) updateVisualSelection(offset); else placeCursor(offset);
    const selection = window.getSelection();
    if (selection?.focusNode === node) {
      const range = document.createRange(); range.setStart(node, Math.min(offset, node.length)); range.collapse(true);
      const rect = range.getBoundingClientRect(); const box = vimContent.getBoundingClientRect();
      const scrollMargin = vimLineHeight * 3;
      if (rect.top < box.top + scrollMargin) vimContent.scrollTop -= box.top + scrollMargin - rect.top;
      else if (rect.bottom > box.bottom - scrollMargin) vimContent.scrollTop += rect.bottom - (box.bottom - scrollMargin);
    }
  }
  function findVimMatch(direction, initial = false) {
    if (!searchQuery) return false;
    const text = vimTextNode()?.textContent || '';
    if (!text) return false;
    const anchor = lastSearchIndex >= 0 ? lastSearchIndex : cursorPosition();
    let index = direction > 0
      ? text.indexOf(searchQuery, anchor + (initial ? 1 : Math.max(1, searchQuery.length)))
      : text.lastIndexOf(searchQuery, anchor - 1);
    if (index < 0) index = direction > 0 ? text.indexOf(searchQuery) : text.lastIndexOf(searchQuery);
    if (index < 0) {
      document.getElementById('vim-mode').textContent = `Pattern not found: ${searchQuery}`;
      return false;
    }
    const node = vimTextNode();
    const range = document.createRange(); range.setStart(node, index); range.setEnd(node, index + searchQuery.length);
    const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
    lastSearchIndex = index; vimCursorIndex = index; cursorColumn = null;
    document.getElementById('vim-mode').textContent = `/${searchQuery}`;
    const box = vimContent.getBoundingClientRect(), rect = range.getBoundingClientRect(), margin = vimLineHeight * 3;
    if (rect.top < box.top + margin) vimContent.scrollTop -= box.top + margin - rect.top;
    else if (rect.bottom > box.bottom - margin) vimContent.scrollTop += rect.bottom - (box.bottom - margin);
    return true;
  }
  async function yankSelection(text) {
    try {
      await navigator.clipboard.writeText(text);
      document.getElementById('vim-mode').textContent = `YANKED ${text.length} CHARACTERS`;
      return true;
    } catch {
      document.getElementById('vim-mode').textContent = 'Clipboard unavailable — selection kept; press Ctrl+C';
      return false;
    }
  }
  function openVim(filename, content) {
    document.getElementById('vim-filename').textContent = filename;
    highlightVimText(vimHighlight, filename, content);
    vimContent.textContent = content;
    vimViewer.hidden = false;
    vimLineHeight = parseFloat(getComputedStyle(vimContent).lineHeight) || 22;
    vimExCommand.hidden = true; vimExCommand.value = '';
    visualMode = null; visualAnchor = 0; cursorColumn = null; pendingYank = false; vimCursorIndex = 0; searchQuery = ''; lastSearchIndex = -1;
    document.getElementById('vim-mode').textContent = '-- NORMAL --';
    vimContent.scrollTop = 0; vimContent.scrollLeft = 0; vimContent.focus();
    requestAnimationFrame(() => setVimCursor(0));
  }
  function closeVim() { vimViewer.hidden = true; vimExCommand.hidden = true; vimExCommand.value = ''; onClose(); }
  document.querySelector('#vim-close').addEventListener('click', closeVim);
  vimViewer.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const targets = [...vimViewer.querySelectorAll('button, input:not([hidden]), [tabindex="0"]')];
    const index = targets.indexOf(document.activeElement);
    event.preventDefault();
    targets[(index + (event.shiftKey ? -1 : 1) + targets.length) % targets.length].focus();
  });
  vimExCommand.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const rawCommand = vimExCommand.value.trim();
      if (rawCommand.startsWith('/')) {
        searchQuery = rawCommand.slice(1);
        lastSearchIndex = -1;
        if (searchQuery) findVimMatch(1, true);
        else document.getElementById('vim-mode').textContent = '-- NORMAL --';
        vimExCommand.hidden = true; vimExCommand.value = ''; vimContent.focus();
      } else if (rawCommand.startsWith('?')) {
        searchQuery = rawCommand.slice(1);
        lastSearchIndex = -1;
        if (searchQuery) findVimMatch(-1, true);
        else document.getElementById('vim-mode').textContent = '-- NORMAL --';
        vimExCommand.hidden = true; vimExCommand.value = ''; vimContent.focus();
      } else if (rawCommand.replace(/^:/, '') === 'q' || rawCommand.replace(/^:/, '') === 'q!') closeVim();
      else {
        const command = rawCommand.replace(/^:/, '');
        document.getElementById('vim-mode').textContent = command.startsWith('w') ? 'E45: readonly file — changes are not saved' : `Unknown command: ${command}`;
        vimExCommand.hidden = true; vimContent.focus();
      }
    } else if (event.key === 'Escape') {
      event.preventDefault(); vimExCommand.hidden = true; vimExCommand.value = ''; vimContent.focus();
      document.getElementById('vim-mode').textContent = '-- VIEW ONLY --';
    }
  });
  vimContent.addEventListener('beforeinput', event => event.preventDefault());
  vimContent.addEventListener('paste', event => event.preventDefault());
  vimContent.addEventListener('cut', event => event.preventDefault());
  vimContent.addEventListener('drop', event => event.preventDefault());
  document.addEventListener('keydown', async event => {
    if (vimViewer.hidden) return;
    if (event.target === vimExCommand) return;
    if ((!visualMode && event.shiftKey && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) ||
        ((event.ctrlKey || event.metaKey) && ['a', 'c'].includes(event.key.toLowerCase()))) return;
    const mode = document.getElementById('vim-mode');
    const node = vimTextNode(); if (!node) return;
    const text = node.textContent;
    const length = node.length;
    const current = Math.min(cursorPosition(), Math.max(0, length - 1));
    const lineStart = index => text.lastIndexOf('\n', Math.max(0, index - 1)) + 1;
    const lineEnd = index => { const at = text.indexOf('\n', index); return at < 0 ? Math.max(0, length - 1) : Math.max(index, at - 1); };
    let next = current;
    let handled = true;
    if (event.key === ':') {
      event.preventDefault(); vimExCommand.hidden = false; vimExCommand.value = ':'; mode.textContent = 'COMMAND'; vimExCommand.focus(); vimExCommand.setSelectionRange(1, 1); return;
    }
    if (event.key === '/') {
      event.preventDefault(); vimExCommand.hidden = false; vimExCommand.value = '/'; mode.textContent = 'SEARCH'; vimExCommand.focus(); vimExCommand.setSelectionRange(1, 1); return;
    }
    if (event.key === '?') {
      event.preventDefault(); vimExCommand.hidden = false; vimExCommand.value = '?'; mode.textContent = 'SEARCH BACKWARD'; vimExCommand.focus(); vimExCommand.setSelectionRange(1, 1); return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      if (visualMode) { visualMode = null; placeCursor(current); }
      pendingYank = false;
      mode.textContent = '-- NORMAL --';
      return;
    }
    if (event.key === 'q') { event.preventDefault(); return; }
    if ((event.key === 'n' || event.key === 'N') && searchQuery) {
      event.preventDefault(); findVimMatch(event.key === 'N' ? -1 : 1); return;
    }
    if (event.key === 'v' || event.key === 'V') {
      event.preventDefault();
      if (visualMode) { visualMode = null; mode.textContent = '-- NORMAL --'; placeCursor(current); }
      else { visualMode = event.key === 'V' ? 'line' : 'char'; visualAnchor = current; mode.textContent = visualMode === 'line' ? '-- VISUAL LINE --' : '-- VISUAL --'; updateVisualSelection(current); }
      return;
    }
    if (event.key === 'y') {
      event.preventDefault();
      if (visualMode) {
        const selection = window.getSelection(); const selected = selection?.toString() || '';
        visualMode = null; pendingYank = false; const copied = await yankSelection(selected); if (copied) placeCursor(vimCursorIndex); mode.textContent = copied ? `-- NORMAL --  ${selected.length} chars yanked` : 'Selection kept — press Ctrl+C to copy';
      } else if (pendingYank) {
        const start = lineStart(current), end = lineEnd(current);
        const selected = text.slice(start, end + (text[end + 1] === '\n' ? 1 : 0));
        const range = document.createRange(); range.setStart(node, start); range.setEnd(node, Math.min(length, start + selected.length));
        const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
        pendingYank = false; const copied = await yankSelection(selected); if (copied) placeCursor(vimCursorIndex);
      } else { pendingYank = true; mode.textContent = 'y'; }
      return;
    }
    if (pendingYank) { pendingYank = false; mode.textContent = visualMode ? '-- VISUAL --' : '-- NORMAL --'; }
    const start = lineStart(current), end = lineEnd(current), column = cursorColumn ?? (current - start);
    if (event.key === 'h' || event.key === 'ArrowLeft') next = Math.max(start, current - 1);
    else if (event.key === 'l' || event.key === 'ArrowRight') next = Math.min(end, current + 1);
    else if (event.key === 'j' || event.key === 'ArrowDown' || event.key === 'k' || event.key === 'ArrowUp') {
      const down = event.key === 'j' || event.key === 'ArrowDown';
      const targetStart = down ? (text.indexOf('\n', end) < 0 ? -1 : text.indexOf('\n', end) + 1) : start - 1;
      if (targetStart >= 0) {
        const targetEnd = lineEnd(targetStart); next = Math.min(targetStart + column, targetEnd); cursorColumn = column;
      }
    } else if (event.key === '0' || event.key === 'Home') { next = start; cursorColumn = 0; }
    else if (event.key === '$' || event.key === 'End') { next = end; cursorColumn = null; }
    else if (event.key === 'w') { const match = /\w+|\W+/.exec(text.slice(current + 1)); next = match ? current + 1 + match[0].length : length - 1; cursorColumn = null; }
    else if (event.key === 'b') { const before = text.slice(0, current).match(/\w+|\W+$/); next = before ? Math.max(0, current - before[0].length) : 0; cursorColumn = null; }
    else if (event.key === 'g') { next = 0; cursorColumn = null; }
    else if (event.key === 'G') { next = Math.max(0, length - 1); cursorColumn = null; }
    else if (event.key === 'H' || event.key === 'M' || event.key === 'L') {
      const rows = text.split('\n');
      const currentRow = text.slice(0, current).split('\n').length - 1;
      const visibleRows = Math.max(1, Math.floor(vimContent.clientHeight / vimLineHeight));
      const targetRow = event.key === 'H' ? Math.max(0, currentRow - Math.floor(visibleRows / 2)) : event.key === 'M' ? Math.min(rows.length - 1, currentRow + Math.floor(visibleRows / 2)) : Math.min(rows.length - 1, currentRow + visibleRows - 1);
      next = rows.slice(0, targetRow).reduce((sum, row) => sum + row.length + 1, 0); cursorColumn = null;
    }
    else if (event.key === 'PageDown' || event.key === ' ' || (event.ctrlKey && event.key.toLowerCase() === 'f')) { vimContent.scrollTop += vimContent.clientHeight * .7; handled = true; }
    else if (event.key === 'PageUp' || (event.ctrlKey && event.key.toLowerCase() === 'b')) { vimContent.scrollTop -= vimContent.clientHeight * .7; handled = true; }
    else if (event.ctrlKey && event.key.toLowerCase() === 'd') { vimContent.scrollTop += vimContent.clientHeight * .35; handled = true; }
    else if (event.ctrlKey && event.key.toLowerCase() === 'u') { vimContent.scrollTop -= vimContent.clientHeight * .35; handled = true; }
    else handled = false;
    if (handled) {
      event.preventDefault();
      if (!['PageDown', 'PageUp', ' '].includes(event.key) && !(event.ctrlKey && ['f', 'b', 'd', 'u'].includes(event.key.toLowerCase()))) {
        cursorColumn ??= next - lineStart(next);
        setVimCursor(next);
      }
    } else if (event.key.length === 1 || event.key.startsWith('Arrow')) event.preventDefault();
  }, true);
  return { openVim, closeVim, isOpen: () => !vimViewer.hidden };
};
})();
