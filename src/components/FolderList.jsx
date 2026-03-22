import { Plus } from 'lucide-react';

const FolderList = ({ folders, currentFolderId, onSelectFolder, onCreateFolder }) => {
  return (
    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          文件夹
        </h3>
        <button
          onClick={onCreateFolder}
          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
          title="创建文件夹"
        >
          <Plus size={14} />
        </button>
      </div>
      <div className="space-y-1">
        {folders.map((folder) => (
          <button
            key={folder.id}
            onClick={() => onSelectFolder(folder.id)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
              currentFolderId === folder.id
                ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800'
            }`}
          >
            <span>{folder.icon}</span>
            <span>{folder.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default FolderList;