import { Search } from 'lucide-react';
import FolderList from './FolderList';
import TagList from './TagList';
import NoteList from './NoteList';

const Sidebar = ({
  folders,
  tags,
  notes,
  currentFolderId,
  currentTagId,
  currentNoteId,
  searchQuery,
  onSearchChange,
  onSelectFolder,
  onSelectTag,
  onSelectNote,
  onCreateFolder,
  onCreateTag,
}) => {
  return (
    <aside className="w-64 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      {/* 搜索框 */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="搜索笔记..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-gray-200"
          />
        </div>
      </div>

      {/* 文件夹 */}
      <div className="flex-1 overflow-y-auto">
        <FolderList
          folders={folders}
          currentFolderId={currentFolderId}
          onSelectFolder={onSelectFolder}
          onCreateFolder={onCreateFolder}
        />

        {/* 标签 */}
        <TagList
          tags={tags}
          currentTagId={currentTagId}
          onSelectTag={onSelectTag}
          onCreateTag={onCreateTag}
        />

        {/* 最近笔记 */}
        <NoteList
          notes={notes}
          currentNoteId={currentNoteId}
          onSelectNote={onSelectNote}
        />
      </div>
    </aside>
  );
};

export default Sidebar;