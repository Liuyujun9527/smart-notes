import { useState, useEffect, useRef } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useNotes } from './hooks/useNotes';
import { useFolders } from './hooks/useFolders';
import { useTags } from './hooks/useTags';
import { useTheme } from './hooks/useTheme';
import { exportToMarkdown, downloadFile, importFromMarkdown, validateMarkdownFile } from './utils/storage';
import Editor from './components/Editor';
import Toolbar from './components/Toolbar';
import Sidebar from './components/Sidebar';
import AIPanel from './components/AIPanel';
import Modal from './components/Modal';
import ImportModal from './components/ImportModal';

function App() {
  const {
    currentNoteId,
    currentFolderId,
    currentTagId,
    createNote,
    updateNote,
    deleteNote,
    importNote,
    getCurrentNote,
    getFilteredNotes,
    searchNotes,
    selectNote,
    selectFolder,
    selectTag,
  } = useNotes();

  const { folders, createFolder } = useFolders();
  const { tags, createTag } = useTags();
  const { isDark, toggleTheme } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [tagName, setTagName] = useState('');
  const [noteTags, setNoteTags] = useState([]);
  const [importPreview, setImportPreview] = useState(null);
  const [importError, setImportError] = useState('');

  const autoSaveTimeoutRef = useRef(null);
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);

  const currentNote = getCurrentNote();

  // 加载当前笔记内容
  useEffect(() => {
    if (currentNote) {
      setNoteTitle(currentNote.title || '');
      setNoteContent(currentNote.content || '');
      setNoteTags(currentNote.tags || []);
    } else {
      setNoteTitle('');
      setNoteContent('');
      setNoteTags([]);
    }
  }, [currentNoteId, currentNote]);

  // 自动保存
  useEffect(() => {
    if (currentNoteId && (noteTitle !== '' || noteContent !== '')) {
      clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = setTimeout(() => {
        updateNote(currentNoteId, {
          title: noteTitle,
          content: noteContent,
          tags: noteTags,
        });
      }, 500);
    }

    return () => {
      clearTimeout(autoSaveTimeoutRef.current);
    };
  }, [noteTitle, noteContent, noteTags, currentNoteId, updateNote]);

  // 获取显示的笔记列表
  const displayedNotes = searchQuery ? searchNotes(searchQuery) : getFilteredNotes();

  // 创建新笔记
  const handleNewNote = () => {
    const newNote = createNote(currentFolderId);
    selectNote(newNote.id);
  };

  // 保存笔记
  const handleSave = () => {
    if (currentNoteId) {
      updateNote(currentNoteId, {
        title: noteTitle,
        content: noteContent,
        tags: noteTags,
      });
    }
  };

  // 导出笔记
  const handleExport = () => {
    if (!currentNote) {
      alert('请先选择一个笔记');
      return;
    }

    const markdown = exportToMarkdown(currentNote);
    const filename = `${currentNote.title || 'note'}.md`;
    downloadFile(markdown, filename);
  };

  // 创建文件夹
  const handleCreateFolder = () => {
    if (folderName.trim()) {
      createFolder(folderName.trim());
      setFolderName('');
      setShowFolderModal(false);
    }
  };

  // 创建标签
  const handleCreateTag = () => {
    if (tagName.trim()) {
      createTag(tagName.trim());
      setTagName('');
      setShowTagModal(false);
    }
  };

  // 添加标签到笔记
  const handleAddTag = (tagId) => {
    if (!noteTags.includes(tagId)) {
      setNoteTags([...noteTags, tagId]);
    }
  };

  // 移除标签
  const handleRemoveTag = (tagId) => {
    setNoteTags(noteTags.filter(id => id !== tagId));
  };

  // 删除笔记
  const handleDeleteNote = () => {
    if (currentNoteId) {
      deleteNote(currentNoteId);
      setShowDeleteModal(false);
    }
  };

  // 导入 Markdown
  const handleImport = () => {
    fileInputRef.current?.click();
  };

  // 处理文件选择
  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 重置文件输入
    e.target.value = '';

    // 验证文件
    const validation = validateMarkdownFile(file);
    if (!validation.valid) {
      setImportError(validation.error);
      return;
    }

    try {
      const importedData = await importFromMarkdown(file);
      setImportPreview(importedData);
      setImportError('');
      setShowImportModal(true);
    } catch (error) {
      setImportError(error.message);
    }
  };

  // 确认导入
  const handleConfirmImport = (noteData) => {
    try {
      const newNote = importNote(noteData);
      setShowImportModal(false);
      setImportPreview(null);
    } catch (error) {
      setImportError('导入失败: ' + error.message);
    }
  };

  // 取消导入
  const handleCancelImport = () => {
    setShowImportModal(false);
    setImportPreview(null);
    setImportError('');
  };

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + S 保存
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      // Ctrl/Cmd + N 新建笔记
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        handleNewNote();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentNoteId, noteTitle, noteContent, noteTags]);

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      {/* 顶部导航栏 */}
      <header className="h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📝</span>
          <h1 className="text-lg font-semibold">智能笔记</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400"
            title={isDark ? '切换到亮色主题' : '切换到暗色主题'}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 侧边栏 */}
        <Sidebar
          folders={folders}
          tags={tags}
          notes={displayedNotes}
          currentFolderId={currentFolderId}
          currentTagId={currentTagId}
          currentNoteId={currentNoteId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectFolder={selectFolder}
          onSelectTag={selectTag}
          onSelectNote={selectNote}
          onCreateFolder={() => setShowFolderModal(true)}
          onCreateTag={() => setShowTagModal(true)}
        />

        {/* 编辑器区域 */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {currentNote ? (
            <>
              {/* 笔记标题 */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="笔记标题"
                  className="w-full text-2xl font-semibold bg-transparent border-none outline-none placeholder-gray-400 dark:placeholder-gray-600"
                />
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                  <span>
                    {new Date(currentNote.updatedAt).toLocaleString('zh-CN')}
                  </span>
                  <span>
                    文件夹: {folders.find(f => f.id === currentNote.folderId)?.name || '未分类'}
                  </span>
                </div>
                {/* 标签 */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {noteTags.map(tagId => {
                    const tag = tags.find(t => t.id === tagId);
                    if (!tag) return null;
                    return (
                      <span
                        key={tagId}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white"
                        style={{ backgroundColor: tag.color }}
                      >
                        #{tag.name}
                        <button
                          onClick={() => handleRemoveTag(tagId)}
                          className="hover:opacity-80"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                  <select
                    value=""
                    onChange={(e) => e.target.value && handleAddTag(Number(e.target.value))}
                    className="px-2 py-1 rounded-full text-xs border border-gray-300 dark:border-gray-600 bg-transparent text-gray-600 dark:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">+ 添加标签</option>
                    {tags.filter(t => !noteTags.includes(t.id)).map(tag => (
                      <option key={tag.id} value={tag.id}>#{tag.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 工具栏 */}
              <Toolbar
                editor={editorRef.current}
                onNewNote={handleNewNote}
                onSave={handleSave}
                onExport={handleExport}
                onImport={handleImport}
                onDelete={() => setShowDeleteModal(true)}
              />

              {/* 编辑器 */}
              <div className="flex-1 overflow-y-auto">
                <Editor
                  ref={editorRef}
                  content={noteContent}
                  onChange={setNoteContent}
                  placeholder="开始写作..."
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-600">
              <div className="text-center">
                <div className="text-6xl mb-4">📝</div>
                <p className="text-lg">选择一个笔记或创建新笔记开始</p>
                <button
                  onClick={handleNewNote}
                  className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  创建新笔记
                </button>
              </div>
            </div>
          )}
        </main>

        {/* AI 面板 */}
        <AIPanel currentNote={currentNote} currentContent={noteContent} />
      </div>

      {/* 创建文件夹模态框 */}
      <Modal
        isOpen={showFolderModal}
        onClose={() => setShowFolderModal(false)}
        title="创建文件夹"
      >
        <input
          type="text"
          value={folderName}
          onChange={(e) => setFolderName(e.target.value)}
          placeholder="文件夹名称"
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
        />
        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={() => setShowFolderModal(false)}
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            取消
          </button>
          <button
            onClick={handleCreateFolder}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            创建
          </button>
        </div>
      </Modal>

      {/* 创建标签模态框 */}
      <Modal
        isOpen={showTagModal}
        onClose={() => setShowTagModal(false)}
        title="创建标签"
      >
        <input
          type="text"
          value={tagName}
          onChange={(e) => setTagName(e.target.value)}
          placeholder="标签名称"
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
        />
        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={() => setShowTagModal(false)}
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            取消
          </button>
          <button
            onClick={handleCreateTag}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            创建
          </button>
        </div>
      </Modal>

      {/* 删除笔记确认模态框 */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="删除笔记"
      >
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          确定要删除这条笔记吗？此操作无法撤销。
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setShowDeleteModal(false)}
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            取消
          </button>
          <button
            onClick={handleDeleteNote}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
          >
            删除
          </button>
        </div>
      </Modal>

      {/* 导入 Markdown 模态框 */}
      <ImportModal
        isOpen={showImportModal}
        onClose={handleCancelImport}
        onConfirm={handleConfirmImport}
        folders={folders}
        tags={tags}
        preview={importPreview}
      />

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* 导入错误提示 */}
      {importError && (
        <div className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50">
          {importError}
          <button
            onClick={() => setImportError('')}
            className="ml-2 hover:opacity-80"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default App;