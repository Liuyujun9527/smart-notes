// 默认数据
const DEFAULT_DATA = {
  folders: [
    { id: 1, name: '工作', icon: '💼' },
    { id: 2, name: '学习', icon: '📚' },
    { id: 3, name: '生活', icon: '🏠' }
  ],
  tags: [
    { id: 1, name: '重要', color: '#ef4444' },
    { id: 2, name: '待办', color: '#22c55e' },
    { id: 3, name: '灵感', color: '#eab308' }
  ],
  notes: [
    {
      id: 1,
      title: '欢迎使用智能笔记',
      content: '<h1>欢迎使用智能笔记</h1><p>这是一个功能强大的笔记应用，支持：</p><ul><li>📝 富文本编辑</li><li>📁 文件夹管理</li><li>🏷️ 标签系统</li><li>🤖 AI辅助功能</li><li>💾 保存到本地文件</li></ul><p>开始创建你的第一条笔记吧！</p>',
      folderId: 1,
      tags: [1],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  currentNoteId: null,
  currentFolderId: null,
  currentTagId: null,
  isDark: false
};

const STORAGE_KEY = 'smartNotesData';

// 获取数据
export const getData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_DATA, ...JSON.parse(saved) };
    }
    return DEFAULT_DATA;
  } catch (error) {
    console.error('读取数据失败:', error);
    return DEFAULT_DATA;
  }
};

// 保存数据
export const saveData = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('保存数据失败:', error);
    return false;
  }
};

// 导出笔记为Markdown
export const exportToMarkdown = (note) => {
  // 简单的HTML转Markdown
  let markdown = note.title ? `# ${note.title}\n\n` : '';

  const html = note.content;
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const processNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const tag = node.tagName.toLowerCase();
    const children = Array.from(node.childNodes).map(processNode).join('');

    switch (tag) {
      case 'h1':
        return `# ${children}\n\n`;
      case 'h2':
        return `## ${children}\n\n`;
      case 'h3':
        return `### ${children}\n\n`;
      case 'h4':
        return `#### ${children}\n\n`;
      case 'h5':
        return `##### ${children}\n\n`;
      case 'h6':
        return `###### ${children}\n\n`;
      case 'p':
        return `${children}\n\n`;
      case 'strong':
      case 'b':
        return `**${children}**`;
      case 'em':
      case 'i':
        return `*${children}*`;
      case 'u':
        return `<u>${children}</u>`;
      case 's':
        return `~~${children}~~`;
      case 'ul':
        return `${children}\n`;
      case 'ol':
        return `${children}\n`;
      case 'li':
        return `- ${children}\n`;
      case 'blockquote':
        return `> ${children}\n\n`;
      case 'pre':
        return `\`\`\`\n${children}\n\`\`\`\n\n`;
      case 'code':
        return `\`${children}\``;
      case 'a':
        const href = node.getAttribute('href');
        return `[${children}](${href})`;
      case 'hr':
        return '---\n\n';
      default:
        return children;
    }
  };

  markdown += Array.from(doc.body.childNodes).map(processNode).join('');
  return markdown;
};

// 下载文件
export const downloadFile = (content, filename, type = 'text/markdown') => {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

// HTML 转义
const escapeHtml = (text) => {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
};

// Markdown 转 HTML
export const markdownToHTML = (markdown) => {
  if (!markdown) return '';

  const lines = markdown.split('\n');
  let html = '';
  let inCodeBlock = false;
  let codeBlockContent = '';
  let codeBlockLang = '';
  let inList = false;
  let listType = null;
  let listItems = [];
  let inBlockquote = false;
  let blockquoteLines = [];

  const flushList = () => {
    if (listItems.length > 0) {
      const tag = listType === 'ordered' ? 'ol' : 'ul';
      const dataAttr = listType === 'task' ? ' data-type="taskList"' : '';
      html += `<${tag}${dataAttr}>`;
      listItems.forEach(item => {
        const taskAttr = listType === 'task' ? ' data-type="taskItem"' : '';
        const checkbox = listType === 'task' ? `<input type="checkbox"${item.checked ? ' checked' : ''}> ` : '';
        html += `<li${taskAttr}>${checkbox}${item.content}</li>`;
      });
      html += `</${tag}>\n`;
      listItems = [];
      listType = null;
      inList = false;
    }
  };

  const flushBlockquote = () => {
    if (blockquoteLines.length > 0) {
      html += `<blockquote>${blockquoteLines.join('<br>')}</blockquote>\n`;
      blockquoteLines = [];
      inBlockquote = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 处理代码块
    if (line.startsWith('```')) {
      if (!inCodeBlock) {
        flushList();
        flushBlockquote();
        inCodeBlock = true;
        codeBlockLang = line.slice(3).trim();
        codeBlockContent = '';
      } else {
        inCodeBlock = false;
        const escapedContent = escapeHtml(codeBlockContent.trim());
        const langClass = codeBlockLang ? ` class="language-${codeBlockLang}"` : '';
        html += `<pre><code${langClass}>${escapedContent}</code></pre>\n`;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent += line + '\n';
      continue;
    }

    // 处理空行
    if (line.trim() === '') {
      flushList();
      flushBlockquote();
      continue;
    }

    // 处理引用
    if (line.startsWith('>')) {
      flushList();
      inBlockquote = true;
      blockquoteLines.push(escapeHtml(line.slice(1).trim()));
      continue;
    }

    if (inBlockquote) {
      flushBlockquote();
    }

    // 处理分割线
    if (/^[-*_]{3,}$/.test(line.trim())) {
      flushList();
      html += '<hr>\n';
      continue;
    }

    // 处理标题
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      const level = headingMatch[1].length;
      const content = parseInlineMarkdown(headingMatch[2]);
      html += `<h${level}>${content}</h${level}>\n`;
      continue;
    }

    // 处理列表
    const unorderedMatch = line.match(/^[\s]*[-*]\s+(.+)$/);
    const orderedMatch = line.match(/^[\s]*(\d+)\.\s+(.+)$/);
    const taskMatch = line.match(/^[\s]*-\s*\[([ x])\]\s+(.+)$/);

    if (taskMatch) {
      if (!inList || listType !== 'task') {
        flushList();
        listType = 'task';
        inList = true;
      }
      listItems.push({
        content: parseInlineMarkdown(taskMatch[2]),
        checked: taskMatch[1] === 'x'
      });
      continue;
    }

    if (unorderedMatch) {
      if (!inList || listType !== 'unordered') {
        flushList();
        listType = 'unordered';
        inList = true;
      }
      listItems.push({
        content: parseInlineMarkdown(unorderedMatch[1]),
        checked: false
      });
      continue;
    }

    if (orderedMatch) {
      if (!inList || listType !== 'ordered') {
        flushList();
        listType = 'ordered';
        inList = true;
      }
      listItems.push({
        content: parseInlineMarkdown(orderedMatch[2]),
        checked: false
      });
      continue;
    }

    // 处理普通段落
    flushList();
    html += `<p>${parseInlineMarkdown(line)}</p>\n`;
  }

  // 刷新剩余内容
  flushList();
  flushBlockquote();

  return html;
};

// 解析行内 Markdown
const parseInlineMarkdown = (text) => {
  if (!text) return '';

  let result = escapeHtml(text);

  // 图片 ![alt](url)
  result = result.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');

  // 链接 [text](url)
  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  // 粗体 **text**
  result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // 斜体 *text*
  result = result.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // 删除线 ~~text~~
  result = result.replace(/~~([^~]+)~~/g, '<s>$1</s>');

  // 行内代码 `code`
  result = result.replace(/`([^`]+)`/g, '<code>$1</code>');

  return result;
};

// 解析 Markdown 元数据 (frontmatter)
export const parseMarkdownMetadata = (markdown) => {
  if (!markdown) return { title: '', folder: '', tags: [], content: markdown };

  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = markdown.match(frontmatterRegex);

  if (!match) {
    // 尝试从第一行提取标题
    const lines = markdown.split('\n');
    const firstLine = lines[0];
    const titleMatch = firstLine.match(/^#\s+(.+)$/);
    const title = titleMatch ? titleMatch[1].trim() : '';
    const content = titleMatch ? lines.slice(1).join('\n').trim() : markdown;
    return { title, folder: '', tags: [], content };
  }

  const metadata = match[1];
  const content = match[2].trim();

  const result = {
    title: '',
    folder: '',
    tags: [],
    content
  };

  const lines = metadata.split('\n');
  for (const line of lines) {
    const [key, ...valueParts] = line.split(':');
    if (key && valueParts.length > 0) {
      const value = valueParts.join(':').trim();
      const trimmedKey = key.trim().toLowerCase();

      if (trimmedKey === 'title') {
        result.title = value;
      } else if (trimmedKey === 'folder') {
        result.folder = value;
      } else if (trimmedKey === 'tags') {
        result.tags = value.split(',').map(t => t.trim()).filter(t => t);
      }
    }
  }

  // 如果没有标题，尝试从内容第一行提取
  if (!result.title) {
    const contentLines = content.split('\n');
    const firstLine = contentLines[0];
    const titleMatch = firstLine.match(/^#\s+(.+)$/);
    if (titleMatch) {
      result.title = titleMatch[1].trim();
      result.content = contentLines.slice(1).join('\n').trim();
    }
  }

  return result;
};

// 验证 Markdown 文件
export const validateMarkdownFile = (file) => {
  if (!file) {
    return { valid: false, error: '未选择文件' };
  }

  const fileName = file.name.toLowerCase();
  if (!fileName.endsWith('.md') && !fileName.endsWith('.markdown')) {
    return { valid: false, error: '请选择 .md 或 .markdown 文件' };
  }

  const maxSize = 1 * 1024 * 1024; // 1MB
  if (file.size > maxSize) {
    return { valid: false, error: '文件大小不能超过 1MB' };
  }

  if (file.size === 0) {
    return { valid: false, error: '文件为空' };
  }

  return { valid: true };
};

// 从 Markdown 文件导入
export const importFromMarkdown = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const metadata = parseMarkdownMetadata(content);
        const htmlContent = markdownToHTML(metadata.content);

        resolve({
          title: metadata.title || file.name.replace(/\.(md|markdown)$/, ''),
          content: htmlContent,
          folder: metadata.folder,
          tags: metadata.tags,
          originalContent: content
        });
      } catch (error) {
        reject(new Error('解析 Markdown 文件失败: ' + error.message));
      }
    };

    reader.onerror = () => {
      reject(new Error('读取文件失败'));
    };

    reader.readAsText(file, 'UTF-8');
  });
};