import { useState } from 'react';
import { FileText, Sparkles, PenLine, Languages, X, Copy } from 'lucide-react';
import { aiSummarize, aiContinue, aiPolish, aiTranslate } from '../utils/ai';

const AIPanel = ({ currentNote, currentContent }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const handleAIAction = async (action) => {
    // 使用当前编辑器中的内容，而不是已保存的内容
    const content = currentContent || currentNote?.content;

    if (!content) {
      setResult('请先输入内容');
      return;
    }

    setLoading(true);
    setResult('🤖 正在处理...');

    try {
      let response;
      switch (action) {
        case 'summarize':
          response = await aiSummarize(content);
          break;
        case 'continue':
          response = await aiContinue(content);
          break;
        case 'polish':
          response = await aiPolish(content);
          break;
        case 'translate':
          response = await aiTranslate(content);
          break;
        default:
          response = '未知操作';
      }
      setResult(response);
    } catch (error) {
      setResult('处理失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
  };

  return (
    <aside className="w-72 bg-gray-50 dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Sparkles className="text-blue-500" size={18} />
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            AI 助手
          </h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <button
          onClick={() => handleAIAction('summarize')}
          disabled={loading}
          className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FileText className="text-gray-500 dark:text-gray-400" size={18} />
          <span className="text-sm text-gray-700 dark:text-gray-300">生成摘要</span>
        </button>

        <button
          onClick={() => handleAIAction('continue')}
          disabled={loading}
          className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PenLine className="text-gray-500 dark:text-gray-400" size={18} />
          <span className="text-sm text-gray-700 dark:text-gray-300">续写内容</span>
        </button>

        <button
          onClick={() => handleAIAction('polish')}
          disabled={loading}
          className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Sparkles className="text-gray-500 dark:text-gray-400" size={18} />
          <span className="text-sm text-gray-700 dark:text-gray-300">润色文本</span>
        </button>

        <button
          onClick={() => handleAIAction('translate')}
          disabled={loading}
          className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Languages className="text-gray-500 dark:text-gray-400" size={18} />
          <span className="text-sm text-gray-700 dark:text-gray-300">翻译成英文</span>
        </button>
      </div>

      {result && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              AI 结果
            </h3>
            <div className="flex items-center gap-1">
              <button
                onClick={copyResult}
                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
                title="复制结果"
              >
                <Copy size={14} />
              </button>
              <button
                onClick={() => setResult('')}
                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
              >
                <X size={14} />
              </button>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap max-h-48 overflow-y-auto">
            {result}
          </div>
        </div>
      )}
    </aside>
  );
};

export default AIPanel;