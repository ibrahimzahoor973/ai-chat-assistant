import { RequestOptions, ResponseLength, Tone, Model } from '../types';

interface OptionsPanelProps {
  options: RequestOptions;
  onOptionsChange: (options: RequestOptions) => void;
}

export function OptionsPanel({ options, onOptionsChange }: OptionsPanelProps) {
  const lengths: ResponseLength[] = ['short', 'medium', 'long'];
  const tones: Tone[] = ['formal', 'friendly', 'sarcastic'];

  return (
    <div className="p-5 rounded-xl bg-gradient-to-b from-gray-900/70 to-gray-900/50 border border-gray-700/60 shadow-md">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="flex-1 min-w-0">
          <label className="block text-sm font-semibold text-gray-300 mb-1">Response Length</label>
          <div className="hidden md:block text-xs text-gray-400 mb-3">Choose how long replies should be</div>
          <div className="flex gap-3">
            {lengths.map((len) => {
              const active = options.length === len;
              return (
                <button
                  key={len}
                  onClick={() => onOptionsChange({ ...options, length: len })}
                  className={`flex-1 px-4 py-2 rounded-full text-sm font-medium transition-all select-none
                    ${active
                      ? 'bg-gradient-to-b from-blue-500 to-blue-600 text-white shadow-[0_10px_30px_rgba(59,130,246,0.25)] ring-2 ring-blue-400'
                      : 'bg-gray-800/60 text-gray-300 hover:bg-gray-800/80'
                    }`}
                >
                  {len.charAt(0).toUpperCase() + len.slice(1)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden md:block w-px h-20 bg-gray-700/30 rounded" aria-hidden />

        <div className="flex-1 min-w-0">
          <label className="block text-sm font-semibold text-gray-300 mb-1">Tone</label>
          <div className="hidden md:block text-xs text-gray-400 mb-3">Choose the tone of the reply</div>
          <div className="flex gap-3">
            {tones.map((t) => {
              const active = options.tone === t;
              return (
                <button
                  key={t}
                  onClick={() => onOptionsChange({ ...options, tone: t })}
                  className={`flex-1 px-4 py-2 rounded-full text-sm font-medium transition-all select-none
                    ${active
                      ? 'bg-gradient-to-b from-indigo-500 to-indigo-600 text-white shadow-[0_8px_24px_rgba(99,102,241,0.18)] ring-2 ring-indigo-400'
                      : 'bg-gray-800/60 text-gray-200 border border-gray-700 hover:bg-gray-800/80'
                    }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-1">Model</label>
          <div className="hidden md:block text-xs text-gray-400 mb-3">
            Choose the model to use
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-sm font-medium ${options.model === 'gpt-4' ? 'text-green-400' : 'text-gray-400'
                }`}
            >
              GPT-4
            </span>
            <button
              onClick={() =>
                onOptionsChange({
                  ...options,
                  model: options.model === 'gpt-4' ? 'gpt-5' : 'gpt-4',
                })
              }
              className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${options.model === 'gpt-5'
                  ? 'bg-gradient-to-b from-green-500 to-green-600'
                  : 'bg-gray-700'
                }`}
            >
          <span
                className={`absolute top-[3px] left-[3px] h-[20px] w-[20px] rounded-full bg-white transition-transform duration-300 
          ${options.model === 'gpt-5' ? 'translate-x-7' : 'translate-x-0'}
        `}
              />
            </button>
            <span
              className={`text-sm font-medium ${options.model === 'gpt-5' ? 'text-green-400' : 'text-gray-400'
                }`}
            >
              GPT-5
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
