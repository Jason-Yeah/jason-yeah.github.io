// Single source for the linked pages and terminal commands. No fetched HTML.
(() => {
  'use strict';
  const site = window.JasonSite;
  const { t } = site;
  site.profile = {
    name: 'Jason Ye',
    lastUpdated: '2026-11-13',
    email: 'zisenye@stu.xidian.edu.cn',
    github: 'https://github.com/Jason-Yeah',
    summary: t('M.S. student at Xidian University. Intrusion detection, cybersecurity, AI agent security, and hands-on systems development.', '西安电子科技大学硕士研究生。研究入侵检测、网络安全与 AI Agent 安全，喜欢动手构建系统。'),
  };
  // Preserve the exact publication URLs provided by the author.
  site.publications = [
    {
      title: 'MineTS: Robust Cryptomining Traffic Detection Based on Temporal-Statistical Learning.',
      href: 'https://ieeexplore.ieee.org/document/11710201',
      meta: t('NaNA 2026 · EI-indexed conference paper', 'NaNA 2026 · EI 国际会议论文'),
      description: t('Temporal-statistical learning for robust cryptomining traffic detection.', '基于时序与统计学习的加密挖矿流量检测，关注检测鲁棒性。'),
    },
    {
      title: t('Dynamic security defense in wireless networks based on risk evolution reasoning', '基于风险演化推理的无线网络动态安全防御方法及装置'),
      href: 'https://kns.cnki.net/kcms2/article/abstract?v=phcjkAe6zZjw-5gNJqoPDCXMOxW1HXU4fV0le5Lg8DnBhSjG-wNLggcD2x6h8szb2EpFGBeuZGoZdkaCaPk76bx89Stc85uaY3sJHaZgP4fCWs5PDa3Il6UNwdjPYgnq_p6V0v65onXrcaVH38YpDXVP8tjrwnlfAXwFk5aHvhGo6b1TqXnBJg==',
      meta: t('Invention patent · CN122054149B · Granted · CNKI', '发明专利 · CN122054149B · 已授权 · 中国知网'),
      description: t('Risk evolution reasoning and dynamic security defense for wireless networks.', '风险演化推理与无线网络动态安全防御。'),
    },
    {
      title: t('Dynamic prediction of unknown attacks based on adaptive Kalman filtering', '基于自适应卡尔曼滤波的未知攻击动态预测方法及系统'),
      href: 'https://kns.cnki.net/kcms2/article/abstract?v=phcjkAe6zZj9AwKgKr8EEWuu_NcQ07EbzCTJYi9jtu3ndIvudmAW0N5LKpF9FDHPh3sKY1rLXGaJnGtfTql3UlMeagUaxpxrTV3Q8WEYBt2WfBLMdtm8REgqlZ3NDGOHvEFoxLjlqRVUeiIkfEuOSoyiVHnCK7nrbrFgeDSfHO8BqgQz5xNIJQ==',
      meta: t('Invention patent · Filing no. 2026102128303 · Granted · CNKI', '发明专利 · 文件编号 2026102128303 · 已授权 · 中国知网'),
      description: t('Adaptive Kalman filtering for dynamic prediction of unknown attacks.', '基于自适应卡尔曼滤波的未知攻击动态预测。'),
    },
    {
      title: t('Continuous task risk analysis for the industrial Internet', '一种面向工业互联网的任务风险持续分析方法'),
      href: 'https://kns.cnki.net/kcms2/article/abstract?v=phcjkAe6zZgvzVtmjTeblgAWFIEnqRoYxgwHlQLGqgUQZ_JROOVmNfOOQ3BTWcYk-Nuxe0tNZgOmKt4PRN5SPUpqidOosGSHVGoIqrCn7eaNepo8Bmdr459I9xV0g2omLScRlbEFmNVCNBlLkSe0r3j-lTSYfQE2uvMh93EfENCYUPOHA13N0Q==',
      meta: t('Invention patent application · Filing no. 2026110454840 · Accepted · CNKI', '发明专利申请 · 文件编号 2026110454840 · 已受理 · 中国知网'),
      description: t('Continuous task risk analysis in industrial Internet environments.', '面向工业互联网的任务风险持续分析。'),
    },
    {
      title: t('Defense-related invention patent (title redacted)', '基于******方法及装置（GF 专利，名称脱敏）'),
    },
  ];
  const projectLinks = [
    {
      title: 'RISC-V Emulator', href: 'https://github.com/Jason-Yeah/riscvemu-study',
      description: t('A personal learning project exploring the RISC-V ISA, instruction execution, and emulator implementation through reading and writing code.', '围绕 RISC-V 指令体系、指令执行与模拟器实现，通过阅读和编写代码理解计算机系统。'),
    },
    {
      title: 'C Kernel Learning', href: 'https://github.com/Jason-Yeah/c-kernel-learning',
      description: t('Open-source notes and code covering C/C++ fundamentals, operating systems, and the Linux kernel.', '从 C/C++ 基础、操作系统到 Linux 内核的开源学习笔记与代码实践。'),
    },
  ];
  site.sections = {
    about: {
      title: t('A short introduction', '简短介绍'),
      paragraphs: [
        site.profile.summary,
        t('I work with the NSS team at Xidian University and enjoy exploring C/C++, Python, operating systems, and AI agent security through research and experiments.', '在西安电子科技大学 NSS 团队开展科研，喜欢通过研究与实验探索 C/C++、Python、操作系统和 AI Agent 安全。'),
      ],
    },
    bio: {
      title: t('About', '个人简介'),
      paragraphs: [
        t('I’m Jason Ye (Zisen Ye), a CPC member and a master’s student in the School of Computer Science and Technology at Xidian University.', '我是叶子森（Jason Ye），中共党员，西安电子科技大学计算机科学与技术学院硕士研究生。'),
        t('I conduct research with the Network and System Security (NSS) team at the Shaanxi Key Laboratory of Network and System Security, Xidian University. My research focuses on intrusion detection and cybersecurity.', '在陕西省网络与系统安全重点实验室西安电子科技大学 NSS 团队（Network and System Security Team）开展科研，研究方向为入侵检测与网络安全。'),
        t('I study network threat identification, AI agent security, and security defense methods. I work with C/C++ and Python and am interested in related software development roles.', '关注网络威胁识别、AI Agent 安全以及安全防御方法的研究与实现。熟悉 C/C++、Python，希望从事相关技术开发工作。'),
        t('My work includes an EI-indexed conference paper at NaNA 2026, invention patent grants and applications, and contributions to defense research, national R&D, and Huawei collaboration projects.', '已发表 NaNA 2026 EI 国际会议论文，有多项发明专利授权及申请经历，并参与 GF、国家重点研发计划及华为合作项目。'),
      ],
    },
    interests: {
      title: t('Research interests', '研究方向'),
      items: [
        t('Intrusion detection: network traffic analysis, anomaly identification, and malicious traffic detection.', '入侵检测：网络流量分析、异常行为识别与恶意流量检测。'),
        t('Cybersecurity: network threats, risk analysis, and dynamic security defense.', '网络安全：网络威胁识别、安全风险分析与动态安全防御。'),
        t('Systems: C/C++, Python, computer architecture, and operating systems.', '系统实践：C/C++、Python、计算机体系结构与操作系统。'),
        t('AI agents: agent security, workflows, tool use, and task collaboration.', 'AI Agent：智能体安全、工作流程、工具调用与任务协作。'),
      ],
    },
    research: {
      title: t('Publications & patents', '论文与专利'), entries: site.publications,
      note: t('Publication titles open the original external pages. CNKI may require access or authentication.', '点击成果标题查看外部原始页面；中国知网可能需要访问权限或登录。'),
    },
    projects: { title: t('Open-source projects', '开源项目'), entries: projectLinks },
    experience: {
      title: t('Research & engineering experience', '科研与项目经历'),
      paragraphs: [t('I have contributed to technical discussions, integration testing, and project documentation in the following research and collaboration projects. Sensitive titles are redacted.', '参与以下科研与合作项目的方案研讨、联调测试及阶段性文档工作；涉密项目名称以脱敏形式展示。')],
      items: [
        t('GF foundational reinforcement: UAV technology (details redacted).', 'GF 基础加强项目《无人机***技术研究》（脱敏）。'),
        t('GF foundational reinforcement: unmanned-system security (details redacted).', 'GF 基础加强项目《无人***安全保障》（脱敏）。'),
        t('GF innovation: endogenous security development (details redacted).', 'GF 创新项目《内生安全***研发》（脱敏）。'),
        t('National Key R&D Program: Key Technologies for Highly Reliable Real-time Industrial Wireless Network Security.', '国家重点研发计划《高可靠实时互联的工业无线网络安全关键技术》。'),
        t('Huawei collaboration: Security Risk Prediction and Inference Technology Exploration (Phase III).', '华为科技有限公司安全风险预测推理技术探索合作项目（华为三期）。'),
      ],
    },
    awards: {
      title: t('Awards & qualifications', '荣誉与资格'),
      items: [
        t('Third Prize, National Finals — 2nd China Graduate Open-source Innovation Competition in Operating Systems.', '第二届中国研究生操作系统开源创新大赛，国赛三等奖。'),
        t('First Prize — 37th Spark Cup / 2026 Challenge Cup College Students’ Entrepreneurship Plan Competition.', '第37届“星火杯”暨2026年“挑战杯”大学生创业计划竞赛一等奖。'),
        t('Software Designer — Intermediate Professional Qualification.', '软件设计师，中级资格证书。'),
      ],
    },
    skills: {
      title: t('Skills & learning', '技能与学习'),
      items: [
        t('C/C++ and Python; hands-on systems development and experiments.', '熟悉 C/C++、Python，通过动手开发与实验理解系统。'),
        t('Intrusion detection and cybersecurity, including cryptomining traffic detection and wireless network defense.', '研究入侵检测与网络安全，涉及加密挖矿流量检测及无线网络安全防御。'),
        t('AI agent concepts, workflows, and Python-based application exploration.', '熟悉 AI Agent 原理、工作流程，并通过 Python 探索应用。'),
      ],
    },
    contact: {
      title: t('Contact', '联系方式'),
      paragraphs: [t('Feel free to get in touch about cybersecurity, C/C++, AI agents, and computer systems.', '欢迎就网络安全、C/C++、AI Agent 与计算机系统相关话题交流。')],
      entries: [
        { title: site.profile.email, href: `mailto:${site.profile.email}`, meta: t('Xidian University student email', '西安电子科技大学学生邮箱'), copyEmail: true },
        { title: 'GitHub / Jason-Yeah', href: site.profile.github },
      ],
    },
    recommendationsIntro: {
      paragraphs: [t('Recommended reading for learning — I have read every book listed below.', '学习书籍推荐，以下书籍本人均已阅读。')],
    },
    booksOS: {
      title: t('OS / Systems', 'OS / 系统基础'),
      entries: [
        { title: t("Computer Systems: A Programmer’s Perspective (CSAPP)", '深入理解计算机系统（CSAPP）'), href: 'https://csapp.cs.cmu.edu/' },
        { title: 'xv6: a simple, Unix-like teaching operating system', href: 'https://pdos.csail.mit.edu/6.1810/2025/xv6.html' },
      ],
    },
    booksCpp: {
      title: t('C++ Development / Design Patterns', 'C++ 开发 / 设计模式'),
      entries: [
        { title: 'Effective C++', href: 'https://www.aristeia.com/books.html' },
        { title: '大话设计模式' },
      ],
    },
    booksNetworking: {
      title: t('Network Programming', '网络编程'),
      entries: [
        { title: 'TCP/IP 网络编程 — 尹圣雨' },
        { title: 'Linux 高性能服务器编程 — 游双' },
      ],
    },
    help: {
      title: t('Pages & reset', '页面导航与重置'),
      paragraphs: [t('Click a navigation link or type the corresponding command. Both open the same page; links inside a page open the original external sources.', '点击导航链接或输入对应命令，均可打开同一页面；页面内的成果及项目链接指向原始外部来源。')],
      items: [
        t('index — Restore the initial homepage; clear output and command history, reset to /, and keep the current language.', 'index — 恢复初始首页，清空输出和命令历史，目录重置为 /，保留当前语言。'),
        t('home — Return home while keeping the working directory and command history.', 'home — 返回首页，保留当前工作目录和命令历史。'),
        t('about — A short personal introduction.', 'about — 简短的个人介绍。'),
        t('research — Research interests, paper, and patent links.', 'research — 研究方向、论文与专利链接。'),
        t('projects — Open-source projects and research experience.', 'projects — 开源项目与科研经历。'),
        t('awards — Competition awards and qualifications.', 'awards — 竞赛荣誉与资格简介。'),
        t('contact — University email, email copy, and GitHub.', 'contact — 学院邮箱、邮箱复制与 GitHub。'),
        t('info — Full profile, including publications, projects, awards, and skills.', 'info — 包含研究成果、项目、荣誉与技能的完整个人档案。'),
        t('recommendations — Recommended books, grouped by topic.', 'recommendations — 按主题分类的推荐书籍。'),
        t('help — Show commands, shortcuts, and usage notes.', 'help — 查看命令、快捷键和使用说明。'),
      ],
    },
    shell: {
      title: t('Repository browser', '仓库浏览与文件查看'),
      items: [
        t('ls [-a] [-l] [path] — List directories; prj/ contains public repositories, bin/ lists commands.', 'ls [-a] [-l] [路径] — 浏览目录；prj/ 是公开仓库，bin/ 是命令列表。'),
        t('cd <path> — Change directory; supports ., .., / and relative paths.', 'cd <路径> — 切换目录，支持 .、..、/ 和相对路径。'),
        t('tree [path] — Show a directory tree (up to three levels).', 'tree [路径] — 展示目录树（最多三级）。'),
        t('pwd — Show the virtual working directory. whoami — Show the user name.', 'pwd — 显示当前虚拟目录。whoami — 显示用户名。'),
        t('cat <file> / vim <file> — Read a public file after cd prj/<repository>.', 'cat <文件> / vim <文件> — 先 cd prj/<仓库>，再读取公开文件。'),
        t('clear — Clear command output only, keeping the current page, directory, and history. Use index for a full reset.', 'clear — 仅清空命令输出，保留当前资料页、目录和历史；完全重置请用 index。'),
      ],
      note: t('Try: ls prj/ → cd prj/<repository> → ls → vim README.md. Replace <repository> with a name returned by ls.', '示例：ls prj/ → cd prj/<仓库> → ls → vim README.md。将 <仓库> 替换为 ls 实际返回的名称。'),
    },
    shortcuts: {
      title: t('Shortcuts & boundaries', '快捷键与说明'),
      items: [
        t('Click a page link or type its command — both open the same view and URL.', '点击页面链接或输入对应命令，打开相同的内容与网址。'),
        t('Tab completes unique matches or lists candidates below the prompt, wrapping onto more rows as needed. Typing or Escape hides the list.', 'Tab 自动补全唯一匹配，或在输入行下方横向显示候选，放不下自动换行；编辑输入或按 Escape 收起。'),
        t('↑/↓ browse command history; && runs commands in sequence. Shift+Tab moves focus backwards.', '↑/↓ 浏览命令历史；&& 顺序执行多条命令；Shift+Tab 向前一个控件移动焦点。'),
        t('Ctrl+L clears the transcript; Ctrl+C clears the current input when no text is selected.', 'Ctrl+L 清空输出；没有选中文本时，Ctrl+C 清空当前输入。'),
        t('Vim: hjkl/arrows move, v/V select, y/yy copy, / or ? search, :q exits.', 'Vim：hjkl/方向键移动、v/V 选择、y/yy 复制、/ 或 ? 搜索、:q 退出。'),
        t('This is a read-only browser, not a real shell. GitHub browsing needs network access and is subject to API limits.', '这是只读浏览器，不是真实 Shell。GitHub 仓库浏览需要联网，并受 API 限流影响。'),
      ],
    },
  };
  site.pages = {
    home: { title: t('Home', '首页'), sections: [] },
    about: { title: t('About', '关于我'), sections: ['about'] },
    research: { title: t('Research', '研究成果'), sections: ['interests', 'research'] },
    projects: { title: t('Projects', '项目经历'), sections: ['projects', 'experience'] },
    awards: { title: t('Awards', '荣誉与资格'), sections: ['awards'] },
    contact: { title: t('Contact', '联系我'), sections: ['contact'] },
    info: { title: t('Info', '完整档案'), sections: ['bio', 'interests', 'research', 'awards', 'projects', 'experience', 'skills', 'contact'] },
    recommendations: { title: t('Recommendations', '推荐'), sections: ['recommendationsIntro', 'booksOS', 'booksCpp', 'booksNetworking'] },
    help: { title: t('Help', '操作说明'), sections: ['help', 'shell', 'shortcuts'] },
  };
})();
