import { Plus } from 'lucide-react';

const TagList = ({ tags, currentTagId, onSelectTag, onCreateTag }) => {
  return (
    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          标签
        </h3>
        <button
          onClick={onCreateTag}
          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
          title="创建标签"
        >
          <Plus size={14} />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => onSelectTag(tag.id)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              currentTagId === tag.id
                ? 'text-white'
                : 'text-gray-700 dark:text-gray-300 hover:opacity-80'
            }`}
            style={{
              backgroundColor: currentTagId === tag.id ? tag.color : `${tag.color}20`,
            }}
          >
            #{tag.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TagList;