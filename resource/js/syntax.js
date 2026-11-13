// Lightweight highlighting for the read-only viewer. All source text is escaped.
(() => {
'use strict';
window.JasonSite.highlightVimText = function highlightVimText(vimHighlight, filename, content) {
  const ext = filename.split('.').pop().toLowerCase();
  const escapeHtml = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const kind = ['md','markdown','txt','rst'].includes(ext) ? 'prose' : ['json','yml','yaml','toml'].includes(ext) ? 'data' : ['js','jsx','ts','tsx','py','go','rs','c','cpp','java','sh','css','html'].includes(ext) ? 'code' : 'plain';
  vimHighlight.className = `vim-highlight vim-${kind}`;
  if (kind === 'prose') {
    vimHighlight.innerHTML = content.split('\n').map(line => {
      const escaped = escapeHtml(line);
      if (/^#{1,6}\s/.test(line)) {
        const marker = line.match(/^#{1,6}\s+/)[0];
        return `<span class="syn-heading"><span class="syn-marker">${escapeHtml(marker)}</span>${escapeHtml(line.slice(marker.length))}</span>`;
      }
      if (/^\s*([-*+] |\d+\. )/.test(line)) {
        const marker = line.match(/^\s*(?:[-*+] |\d+\. )/)[0];
        return `<span class="syn-list"><span class="syn-marker">${escapeHtml(marker)}</span>${escapeHtml(line.slice(marker.length))}</span>`;
      }
      if (/^\s*>/.test(line)) {
        const marker = line.match(/^\s*>\s?/)[0];
        return `<span class="syn-quote"><span class="syn-marker">${escapeHtml(marker)}</span>${escapeHtml(line.slice(marker.length))}</span>`;
      }
      return escaped.replace(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g, '<span class="syn-emphasis">$1</span>');
    }).join('\n');
  } else if (kind === 'code' || kind === 'data') {
    const tokenPattern = /(\/\/.*$|#.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|for|while|class|import|from|export|async|await|new|def|self|in|with|as|try|except|true|false|null|None|True|False)\b|\b\d+(?:\.\d+)?\b)/gm;
    let html = '', last = 0, match;
    while ((match = tokenPattern.exec(content))) {
      html += escapeHtml(content.slice(last, match.index));
      const token = match[0], cls = /^(\/\/|#|\/\*)/.test(token) ? 'syn-comment' : /^["'`]/.test(token) ? 'syn-string' : /^\d/.test(token) ? 'syn-number' : 'syn-keyword';
      html += `<span class="${cls}">${escapeHtml(token)}</span>`; last = tokenPattern.lastIndex;
    }
    vimHighlight.innerHTML = html + escapeHtml(content.slice(last));
  } else vimHighlight.textContent = content;
};
})();
