(() => {
'use strict';
const site = window.JasonSite;
const { isEnglish, createVimViewer, github: { getJson, pathUrl, listRepos } } = site;

window.JasonSite.initTerminal = function initTerminal() {
  const form = document.getElementById('terminal-form');
  if (!form) return;
  const lines = document.getElementById('terminal-lines');
  const input = document.getElementById('terminal-input');
  const promptPath = document.getElementById('terminal-pwd');
  const { openVim, closeVim, isOpen: isVimOpen } = createVimViewer({ onClose: () => input.focus({ preventScroll: true }) });
  let cwd = [];
  let busy = false;
  const history = [];
  let historyIndex = 0;
  let tabState = null;
  let navigatedDuringCommand = false;
  const addLine = (text, className = '') => {
    const line = document.createElement('div');
    line.className = `terminal-line ${className}`;
    line.textContent = text;
    lines.insertBefore(line, form);
    lines.scrollTop = lines.scrollHeight;
  };
  const promptLocation = () => `~${cwd.length ? '/' + cwd.join('/') : ''}`;
  const setPrompt = () => { promptPath.textContent = promptLocation(); };
  const addCommandLine = command => {
    const line = document.createElement('div'); line.className = 'terminal-command-history';
    const head = document.createElement('div'); head.className = 'prompt-head';
    [['prompt-branch', '┌──('], ['prompt-user', 'jason@jason'], ['prompt-branch', ')-['], ['prompt-path', promptLocation()], ['prompt-branch', ']']].forEach(([className, text]) => { const span = document.createElement('span'); span.className = className; span.textContent = text; head.append(span); });
    const row = document.createElement('div'); row.className = 'prompt-command-history';
    const symbol = document.createElement('span'); symbol.className = 'prompt-symbol'; symbol.textContent = '└─';
    const dollar = document.createElement('span'); dollar.className = 'prompt-dollar'; dollar.textContent = '$'; symbol.append(dollar);
    const text = document.createElement('span'); text.textContent = command;
    row.append(symbol, text); line.append(head, row); lines.insertBefore(line, form); lines.scrollTop = lines.scrollHeight;
  };
  const clearScreen = () => { lines.replaceChildren(form); input.focus({ preventScroll: true }); };
  const builtinCommands = ['index', 'ls', 'cd', 'cat', 'vim', 'clear', 'pwd', 'whoami', 'tree', ...Object.keys(site.pages)];
  window.addEventListener('site:viewchange', () => {
    navigatedDuringCommand = true;
    if (isVimOpen()) closeVim();
    lines.replaceChildren(form);
  });
  const addMarkdownLine = (marker, text = '') => {
    const line = document.createElement('div');
    line.className = marker.startsWith('#') ? 'terminal-line markdown-heading' : 'terminal-line';
    if (marker) { const token = document.createElement('span'); token.className = 'markdown-marker'; token.textContent = marker; line.append(token); }
    if (text) { const body = document.createElement('span'); body.textContent = text; line.append(body); }
    lines.insertBefore(line, form); lines.scrollTop = lines.scrollHeight;
  };
  async function showLs(directory = cwd, showHidden = false, longFormat = false) {
    if (!directory.length) {
      addLine('bin/', 'directory'); addLine('prj/', 'directory'); Object.keys(site.pages).forEach(name => addLine(name)); return;
    }
    if (directory.length === 1 && directory[0] === 'bin') {
      builtinCommands.forEach(command => addLine(command, 'file')); return;
    }
    if (directory.length === 1 && directory[0] === 'prj') {
      const repos = await listRepos();
      if (!repos.length) { addLine(isEnglish ? 'No active public repositories found.' : '没有找到有效的公开仓库。'); return; }
      repos.forEach(repo => addLine(`${repo.name}/` + (repo.description ? `  — ${repo.description}` : ''), 'directory'));
      return;
    }
    if (directory[0] !== 'prj' || directory.length < 2) { addLine(isEnglish ? 'This directory is empty.' : '此目录为空。'); return; }
    const [_, repo, ...folders] = directory;
    const entries = await getJson(pathUrl(repo, folders.join('/')));
    const items = Array.isArray(entries) ? entries : [entries];
    const visible = items.filter(item => ['dir', 'file'].includes(item.type) && (showHidden || !item.name.startsWith('.')));
    if (!visible.length) { addLine(isEnglish ? 'This directory is empty.' : '此目录为空。'); return; }
    visible.forEach(item => {
      const name = item.type === 'dir' ? `${item.name}/` : item.name;
      const detail = longFormat ? `${item.type === 'dir' ? (isEnglish ? 'directory' : '目录') : (isEnglish ? 'file' : '文件')}\t${item.size ?? 0} B\t` : '';
      addLine(detail + name, item.type === 'dir' ? 'directory' : 'file');
    });
  }
  async function showTree(directory = cwd, depth = 0, prefix = '') {
    if (depth > 2) return;
    let entries = [];
    if (!directory.length) entries = [{ name: 'bin/', dir: true }, { name: 'prj/', dir: true }, ...Object.keys(site.pages).map(name => ({ name }))];
    else if (directory.length === 1 && directory[0] === 'bin') entries = builtinCommands.map(name => ({ name }));
    else if (directory.length === 1 && directory[0] === 'prj') entries = (await listRepos()).map(repo => ({ name: repo.name + '/', dir: true }));
    else if (directory[0] === 'prj' && directory.length >= 2) {
      const items = await getJson(pathUrl(directory[1], directory.slice(2).join('/')));
      entries = (Array.isArray(items) ? items : [items]).filter(item => ['dir', 'file'].includes(item.type) && !item.name.startsWith('.')).map(item => ({ name: item.name + (item.type === 'dir' ? '/' : ''), dir: item.type === 'dir' }));
    }
    const capped = entries.slice(0, 80);
    for (let i = 0; i < capped.length; i++) {
      const item = capped[i], last = i === capped.length - 1;
      addLine(prefix + (last ? '└── ' : '├── ') + item.name, item.dir ? 'directory' : 'file');
      if (item.dir && depth < 2 && !(directory.length === 0 && item.name === 'bin/')) {
        const childPath = item.name.endsWith('/') ? item.name.slice(0, -1) : item.name;
        await showTree([...directory, childPath], depth + 1, prefix + (last ? '    ' : '│   '));
      } else if (directory.length === 0 && item.name === 'bin/') {
        for (const command of builtinCommands) addLine(prefix + (last ? '    ' : '│   ') + '├── ' + command, 'file');
      }
    }
    if (entries.length > capped.length) addLine(prefix + '└── …');
  }
  async function run(raw) {
    const command = raw.trim();
    if (!command) return;
    if (command.includes('&&')) {
      for (const part of command.split('&&').map(value => value.trim()).filter(Boolean)) await run(part);
      return;
    }
    const [verb, ...args] = command.split(/\s+/);
    if (verb === 'index' && args.length === 0) {
      cwd = []; history.length = 0; historyIndex = 0; tabState = null; input.value = '';
      setPrompt();
      site.navigate('home');
      return;
    }
    const view = site.resolveView(verb);
    if (view && args.length === 0) { site.navigate(view); return; }
    addCommandLine(command);
    try {
      if (verb === 'clear') clearScreen();
      else if (verb === 'pwd') addLine('/' + cwd.join('/'));
      else if (verb === 'whoami') addLine('jason');
      else if (verb === 'ls') {
        const flags = new Set(args.filter(arg => arg.startsWith('-')).flatMap(arg => [...arg.slice(1)]));
        if ([...flags].some(flag => !['a', 'l'].includes(flag))) throw new Error(isEnglish ? 'ls supports -a, -l, and -al/-la.' : 'ls 支持 -a、-l 和 -la/-al。');
        const target = args.filter(arg => !arg.startsWith('-')).join(' ');
        const directory = target ? await resolveDirectory(target) : cwd;
        if (!directory) throw new Error(`${isEnglish ? 'Directory not found: ' : '找不到目录：'}${target}`);
        await showLs(directory, flags.has('a'), flags.has('l'));
      } else if (verb === 'tree') {
        const target = args.join(' ');
        const directory = target ? await resolveDirectory(target) : cwd;
        if (!directory) throw new Error(`${isEnglish ? 'Directory not found: ' : '找不到目录：'}${target}`);
        addLine(target || directory.length ? (directory.at(-1) || '~') : '.');
        await showTree(directory);
      } else if (verb === 'cd') {
        const target = args.join(' ') || '~';
        let aboveRoot = false;
        const path = target.replace(/^~(?=\/|$)/, '');
        const parts = path.split('/').filter(Boolean);
        const absolute = target.startsWith('/') || target === '~' || target.startsWith('~/');
        const start = absolute ? [] : [...cwd];
        let resolved = [...start];
        for (const part of parts) {
          if (part === '.') continue;
          if (part === '..') { if (resolved.length) resolved.pop(); else aboveRoot = true; continue; }
          const candidate = [...resolved, part];
          if (candidate.length === 1 && !['bin', 'prj'].includes(part)) throw new Error(isEnglish ? 'At root, enter bin/ or prj/ first.' : '根目录下请先进入 bin/ 或 prj/。');
          if (candidate.length === 2 && candidate[0] === 'prj') {
            const repos = await listRepos();
            const repo = repos.find(item => item.name.toLowerCase() === part.toLowerCase());
            if (!repo) throw new Error(isEnglish ? 'Only active public repositories in prj/ can be entered.' : '只能进入 prj/ 中列出的有效公开仓库。');
            candidate[1] = repo.name;
          } else if (candidate.length >= 3 && candidate[0] === 'prj') {
            const parent = candidate.slice(2, -1);
            const items = await getJson(pathUrl(candidate[1], parent.join('/')));
            const found = (Array.isArray(items) ? items : [items]).find(item => item.type === 'dir' && item.name.toLowerCase() === part.toLowerCase());
            if (!found) throw new Error(isEnglish ? 'Directory not found in the public repository.' : '公开仓库中找不到这个目录。');
            candidate[candidate.length - 1] = found.name;
          } else if (candidate[0] === 'bin' && candidate.length > 1) throw new Error(isEnglish ? 'bin/ contains command entries, not subdirectories.' : 'bin/ 中是命令列表，没有子目录。');
          resolved = candidate;
        }
        cwd = resolved;
        setPrompt();
        if (aboveRoot) addLine(isEnglish ? 'Already at the root; cannot go up further.' : '已经在根目录，无法再向上。');
      } else if (verb === 'cat' || verb === 'vim') {
        if (cwd[0] !== 'prj' || cwd.length < 2) throw new Error(isEnglish ? `Use cd prj/<repository> before ${verb} <file>.` : `请先进入 prj/ 下的公开项目，再使用 ${verb} <文件路径>。`);
        const requestedPath = args.join(' ');
        if (!requestedPath) throw new Error(`${isEnglish ? 'Usage: ' : '用法：'}${verb} <${isEnglish ? 'file path' : '文件路径'}>`);
        const repo = cwd[1]; let folders = [...cwd.slice(2)];
        let filePath = requestedPath.replace(/^\.\//, '');
        if (filePath.startsWith('/')) { folders = []; filePath = filePath.replace(/^\/+/, ''); }
        for (const part of filePath.split('/')) {
          if (!part || part === '.') continue;
          if (part === '..') { if (folders.length) folders.pop(); else throw new Error(isEnglish ? 'Path cannot leave the public repository.' : '路径不能离开当前公开仓库。'); }
          else folders.push(part);
        }
        const file = await getJson(pathUrl(repo, folders.join('/')));
        if (Array.isArray(file) || file.type !== 'file') throw new Error(isEnglish ? 'Target is not a file; cat and vim only read public repository files.' : '目标不是文件；cat 和 vim 只读取公开仓库中的文件。');
        let content;
        if (typeof file.content === 'string' && file.content.trim()) {
          const bytes = Uint8Array.from(atob(file.content.replace(/\s/g, '')), char => char.charCodeAt(0));
          content = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        } else if (file.download_url) {
          const response = await fetch(file.download_url);
          if (!response.ok) throw new Error(`${isEnglish ? 'File read failed' : '文件读取失败'} (${response.status}).`);
          content = await response.text();
        } else throw new Error(isEnglish ? 'GitHub API did not return file contents.' : 'GitHub API 未返回文件内容。');
        if (verb === 'cat') {
          addLine('');
          const ext = folders.at(-1).split('.').pop().toLowerCase();
          content.split('\n').forEach(line => {
            if (['md','markdown','txt','rst'].includes(ext) && /^#{1,6}\s/.test(line)) addMarkdownLine(line.match(/^#{1,6}/)[0], line.replace(/^#{1,6}\s*/, ''));
            else addLine(line, ['md','markdown','txt','rst'].includes(ext) ? 'file-content prose-line' : 'file-content');
          });
        }
        else openVim(['prj', repo, ...folders].join('/'), content);
      } else addLine(`${isEnglish ? 'Command not found: ' : '未找到命令：'}${verb}. ${isEnglish ? 'Type help for commands.' : '输入 help 查看可用命令。'}`, 'error');
    } catch (error) { addLine(error.message || (isEnglish ? 'Read failed; please try again.' : '读取失败，请稍后再试。'), 'error'); }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (busy) return;
    navigatedDuringCommand = false;
    const command = input.value; input.value = ''; if (command.trim()) history.push(command); historyIndex = history.length; tabState = null; busy = true; input.disabled = true;
    try { await run(command); } finally {
      busy = false; input.disabled = false;
      if (!isVimOpen()) {
        input.focus({ preventScroll: true });
        if (!navigatedDuringCommand) input.scrollIntoView({ block: 'nearest' });
      }
    }
  });
  document.querySelector('.terminal').addEventListener('click', event => {
    if (event.target.closest('button, a, .vim-viewer')) return;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) input.focus({ preventScroll: true });
  });
  async function resolveDirectory(path) {
    const absolute = path.startsWith('/') || path === '~' || path.startsWith('~/');
    const normalized = path.replace(/^~(?=\/|$)/, '');
    const next = absolute ? [] : [...cwd];
    for (const part of normalized.split('/').filter(Boolean)) {
      if (part === '.') continue;
      if (part === '..') { next.pop(); continue; }
      const candidate = [...next, part];
      if (candidate.length === 1) {
        if (!['bin', 'prj'].includes(part)) return null;
      } else if (candidate.length === 2 && candidate[0] === 'prj') {
        const repos = await listRepos();
        const repo = repos.find(item => item.name.toLowerCase() === part.toLowerCase());
        if (!repo) return null;
        candidate[1] = repo.name;
      } else if (candidate.length >= 3 && candidate[0] === 'prj') {
        const items = await getJson(pathUrl(candidate[1], candidate.slice(2, -1).join('/')));
        const found = (Array.isArray(items) ? items : [items]).find(item => item.type === 'dir' && item.name.toLowerCase() === part.toLowerCase());
        if (!found) return null;
        candidate[candidate.length - 1] = found.name;
      } else return null;
      next.splice(0, next.length, ...candidate);
    }
    return next;
  }
  async function completionCandidates(directory = cwd, includeFiles = false) {
    if (!directory.length) return ['bin/', 'prj/'];
    if (directory.length === 1 && directory[0] === 'bin') return [...builtinCommands];
    if (directory.length === 1 && directory[0] === 'prj') return (await listRepos()).map(repo => repo.name + '/');
    if (directory[0] !== 'prj' || directory.length < 2) return [];
    const [, repo, ...folders] = directory;
    const entries = await getJson(pathUrl(repo, folders.join('/')));
    return (Array.isArray(entries) ? entries : [entries]).filter(item => item.type === 'dir' || (includeFiles && item.type === 'file')).map(item => item.name + (item.type === 'dir' ? '/' : ''));
  }
  input.addEventListener('keydown', async event => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault(); if (!history.length) return;
      if (event.key === 'ArrowUp') historyIndex = Math.max(0, historyIndex - 1);
      else historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || ''; input.setSelectionRange(input.value.length, input.value.length); return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      try {
        const value = input.value; const match = value.match(/^(\s*)(?:(cd|cat|vim|ls|tree)\s+)?(.*)$/);
        if (!match) return;
        const commandPrefix = match[1] + (match[2] ? match[2] + ' ' : '');
        const token = match[3];
        const commands = [...builtinCommands, 'intr', 'introduction'];
        let tokenPrefix = '';
        let candidates;
        if (!match[2]) candidates = commands;
        else if (match[2] === 'ls' && token.startsWith('-') && !token.includes('/')) candidates = ['-a', '-l', '-al', '-la'];
        else if (match[2] === 'cat' || match[2] === 'vim' || match[2] === 'cd' || match[2] === 'ls' || match[2] === 'tree') {
          const slash = token.lastIndexOf('/');
          tokenPrefix = slash >= 0 ? token.slice(0, slash + 1) : '';
          const parentPath = slash >= 0 ? (slash === 0 ? '/' : token.slice(0, slash)) : '';
          const directory = parentPath ? await resolveDirectory(parentPath) : cwd;
          const includeFiles = match[2] === 'cat' || match[2] === 'vim' || match[2] === 'ls' || match[2] === 'tree';
          candidates = directory ? await completionCandidates(directory, includeFiles) : [];
        }
        const leaf = token.slice(tokenPrefix.length);
        const choices = candidates.filter(name => name.toLowerCase().startsWith(leaf.toLowerCase()));
        const makeValue = name => commandPrefix + tokenPrefix + name;
        if (choices.length === 1) input.value = makeValue(choices[0]);
        else if (choices.length > 1) {
          if (tabState === value) choices.forEach(name => addLine(name, name.endsWith('/') ? 'directory' : 'file'));
          else tabState = value;
          const common = choices.reduce((prefix, name) => { let i = 0; while (i < prefix.length && i < name.length && prefix[i].toLowerCase() === name[i].toLowerCase()) i++; return prefix.slice(0, i); });
          if (common.length > leaf.length) input.value = makeValue(common);
        }
        input.setSelectionRange(input.value.length, input.value.length); lines.scrollTop = lines.scrollHeight;
      } catch (error) { addLine(error.message || '补全失败。', 'error'); }
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === 'l') { event.preventDefault(); clearScreen(); }
    if (event.ctrlKey && event.key.toLowerCase() === 'c') {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && lines.contains(selection.anchorNode)) return;
      event.preventDefault(); addCommandLine(`${input.value}^C`); input.value = '';
    }
    tabState = null;
  });
  lines.append(form);
};
})();
