import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, X } from 'lucide-react';
import { Message, AttachedFile, RequestOptions } from '../types';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { OptionsPanel } from './OptionsPanel';
import { generateAIResponse } from '../utils/aiResponses';

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'ai',
      content: "Hello! I'm your AI assistant. How can I help you today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [options, setOptions] = useState<RequestOptions>({
    length: 'medium',
    tone: 'friendly',
    model: 'gpt-4',
    fileAttached: false
  });

  const MAX_FILES = 5;
  const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    setOptions(prev => ({ ...prev, fileAttached: files.length > 0 }));
  }, [files]);

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleSend = async () => {
    if (!input.trim() && files.length === 0) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
      files: files.length > 0 ? [...files] : undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setFiles([]);
    setFileError(null);
    setOptions(prev => ({ ...prev, fileAttached: false }));

    setIsTyping(true);

    const responseDelay = 800 + Math.random() * 1200;
    await new Promise(resolve => setTimeout(resolve, responseDelay));

    const aiResponse = generateAIResponse(userMessage.content, options);

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'ai',
      content: aiResponse,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMessage]);
    setIsTyping(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const chosen = e.target.files;
    if (!chosen || chosen.length === 0) {
      return;
    }

    const selected = Array.from(chosen);
    const availableSlots = MAX_FILES - files.length;

    if (selected.length > availableSlots) {
      setFileError(`You can attach up to ${MAX_FILES} files`);
    }

    const toAdd = selected.slice(0, availableSlots);

    const oversized = toAdd.filter(f => f.size > MAX_FILE_BYTES);
    if (oversized.length > 0) {
      setFileError(`Each file must be < ${formatBytes(MAX_FILE_BYTES)}. "${oversized[0].name}" is too large.`);
    }

    const valid = toAdd.filter(f => f.size <= MAX_FILE_BYTES);

    const arr: AttachedFile[] = valid.map((f, i) => ({
      id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      name: f.name,
      size: f.size,
      file: f
    }));

    if (arr.length > 0) {
      setFiles(prev => [...prev, ...arr]);
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    setFileError(null);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800">
      <div className="flex-shrink-0 px-6 py-4 bg-gray-800/50 backdrop-blur border-b border-gray-700/50">
        <h1 className="text-xl font-semibold text-gray-100">AI Chat Assistant</h1>
        <p className="text-sm text-gray-400 mt-1">
          Currently using <span className="text-blue-400">{options.model.toUpperCase()}</span> with{' '}
          <span className="text-purple-400">{options.tone}</span> tone
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
          {messages.map(message => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {isTyping && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="flex-shrink-0 px-4 py-4 bg-gray-800/50 backdrop-blur border-t border-gray-700/50">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          {!isTyping && <OptionsPanel options={options} onOptionsChange={setOptions} />}

          <div className="relative flex gap-3 items-end">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />

            <label
              htmlFor=""
              onClick={() => fileInputRef.current?.click()}
              className="absolute left-4 bottom-3 z-10 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gray-800/60 border border-gray-700 hover:bg-gray-800/70 cursor-pointer"
              title="Attach files"
            >
              <Paperclip size={18} className="text-gray-200" />
            </label>

            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder=" Type your message... (Shift + Enter for new line)"
              className="flex-1 px-14 py-3 bg-gray-700 text-gray-100 rounded-xl border border-gray-600 focus:border-blue-500 focus:outline-none resize-none min-h-[56px] max-h-[200px] placeholder-gray-500 transition-colors"
              rows={1}
              style={{
                height: 'auto',
                minHeight: '56px'
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 200) + 'px';
              }}
            />

            <button
              onClick={handleSend}
              disabled={!input.trim() && files.length === 0}
              className="flex-shrink-0 w-14 h-14 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-all shadow-lg hover:shadow-blue-500/50 disabled:shadow-none"
              aria-label="Send message"
            >
              <Send size={20} className="text-white" />
            </button>
          </div>

          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {files.map(f => (
                <div
                  key={f.id}
                  className="flex items-center gap-2 bg-gray-800/60 border border-gray-700 text-sm text-gray-200 px-3 py-2 rounded-lg"
                >
                  <Paperclip size={14} className="text-gray-300" />
                  <div className="min-w-0">
                    <div className="truncate max-w-xs">{f.name}</div>
                    <div className="text-xs text-gray-400">{formatBytes(f.size)}</div>
                  </div>
                  <button
                    onClick={() => removeFile(f.id)}
                    className="ml-2 p-1 rounded hover:bg-gray-700/50"
                    aria-label={`Remove ${f.name}`}
                    title="Remove"
                  >
                    <X size={14} className="text-gray-300" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {fileError ? (
            <div className="mt-2 text-sm text-rose-400">{fileError}</div>
          ) : files.length > 0 ? (
            <div className="flex items-center gap-3 mt-2 text-sm text-gray-300">
              <Paperclip size={16} className="text-gray-300" />
              <span>{files.length} file{files.length > 1 ? 's' : ''} attached</span>
              <button
                onClick={() => {
                  setFiles([]);
                  setFileError(null);
                  setOptions(prev => ({ ...prev, fileAttached: false }));
                }}
                className="ml-3 text-xs text-gray-400 hover:text-gray-200"
              >
                Clear
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
