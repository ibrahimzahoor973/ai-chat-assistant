import { Paperclip, X } from 'lucide-react';
import { AttachedFile } from '../types';

interface FileInputProps {
  files: AttachedFile[];
  onFilesChange: (files: AttachedFile[]) => void;
}

export function FileInput({ files, onFilesChange }: FileInputProps) {
  const MAX_FILES = 5;
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const newFiles: AttachedFile[] = selectedFiles.map(file => ({
      id: Math.random().toString(36).substring(7),
      name: file.name,
      size: file.size
    }));

    onFilesChange([...files, ...newFiles]);

    e.target.value = '';
  };

  const removeFile = (id: string) => {
    onFilesChange(files.filter(f => f.id !== id));
  };

  return (
    <div className="flex flex-col gap-2">
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 pb-2">
          {files.map(file => (
            <div
              key={file.id}
              className="flex items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-full text-sm text-gray-300 animate-slideIn"
            >
              <span className="truncate max-w-[150px]">{file.name}</span>
              <span className="text-gray-500 text-xs">
                {(file.size / 1024).toFixed(1)}KB
              </span>
              <button
                onClick={() => removeFile(file.id)}
                className="hover:bg-gray-700 rounded-full p-0.5 transition-colors"
                aria-label="Remove file"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <label className="inline-flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-750 rounded-lg cursor-pointer transition-colors text-gray-300 text-sm">
        <Paperclip size={16} />
        <span>Attach Files</span>
        <input
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          disabled={files.length >= MAX_FILES}
        />
      </label>
    </div>
  );
}
