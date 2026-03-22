import { FileText } from 'lucide-react';

const NoteList = ({ notes, currentNoteId, onSelectNote }) => {
  const recentNotes = notes.slice(0, 10);

  return (
    <div className="p-4">
      <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
        最近笔记
      </h3>
      <div className="space-y-1">
        {recentNotes.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
            暂无笔记
          </p>
        ) : (
          recentNotes.map((note) => (
            <button
              key={note.id}
              onClick={() => onSelectNote(note.id)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                currentNoteId === note.id
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800'
              }`}
            >
              <FileText size={14} />
              <span className="truncate flex-1">
                {note.title || '无标题'}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default NoteList;