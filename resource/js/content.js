// Site metadata and page composition only. Page bodies live in content/{en,zh}/*.md.
(() => {
  'use strict';
  const site = window.JasonSite;
  const { t } = site;
  site.profile = {
    name: 'Jason Ye',
    lastUpdated: '2026-12-05',
    email: 'zisenye@stu.xidian.edu.cn',
    github: 'https://github.com/Jason-Yeah',
    summary: t('M.S. student at Xidian University. Intrusion detection, cybersecurity, AI agent security, and hands-on systems development.', '西安电子科技大学硕士研究生。研究入侵检测、网络安全与 AI Agent 安全，喜欢动手构建系统。'),
  };
  // Shared blocks are fetched once and reused (for example, projects and info).
  site.pages = {
    home: { title: t('Home', '首页'), sections: [] },
    about: { title: t('About', '关于我'), sections: ['about'] },
    research: { title: t('Research', '研究成果'), sections: ['interests', 'research'] },
    projects: { title: t('Projects', '项目经历'), sections: ['projects', 'experience'] },
    awards: { title: t('Awards', '荣誉与资格'), sections: ['awards'] },
    contact: { title: t('Contact', '联系我'), sections: ['contact'] },
    info: { title: t('Info', '完整档案'), sections: ['bio', 'interests', 'research', 'awards', 'projects', 'experience', 'skills', 'contact'] },
    book: { title: t('Book', '书籍'), sections: ['recommendations-intro', 'books-os', 'books-cpp', 'books-networking'] },
    help: { title: t('Help', '操作说明'), sections: ['help', 'shell', 'shortcuts'] },
  };
})();
