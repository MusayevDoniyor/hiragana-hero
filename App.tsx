import React, { useState, useEffect } from 'react';
import { AppMode, AppLanguage, FontStyle } from './types';
import HiraganaChart from './components/HiraganaChart';
import QuizMode from './components/QuizMode';
import WordBuilder from './components/WordBuilder';
import MemorizeMode from './components/MemorizeMode';
import CustomSelect from './components/ui/CustomSelect';
import { TRANSLATIONS } from './constants';
import { playSound } from './services/audioService';
import { BookOpen, Brain, Gamepad2, Puzzle, Type, Globe } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.LEARN);
  const [language, setLanguage] = useState<AppLanguage>(AppLanguage.ENG);
  const [fontStyle, setFontStyle] = useState<FontStyle>(FontStyle.SANS);
  const [learnedChars, setLearnedChars] = useState<string[]>([]);

  const t = TRANSLATIONS[language];

  // Load persistence
  useEffect(() => {
    const savedLearned = localStorage.getItem('hiragana_learned');
    if (savedLearned) {
      try {
        setLearnedChars(JSON.parse(savedLearned));
      } catch (e) {
        console.error("Failed to parse learned chars");
      }
    }
  }, []);

  const toggleLearned = (char: string) => {
    setLearnedChars(prev => {
      const next = prev.includes(char) 
        ? prev.filter(c => c !== char) 
        : [...prev, char];
      localStorage.setItem('hiragana_learned', JSON.stringify(next));
      return next;
    });
  };

  const handleNavClick = (m: AppMode) => {
    playSound.click();
    setMode(m);
  };

  const fontOptions = [
    { label: 'Gothic', value: FontStyle.SANS },
    { label: 'Handwritten', value: FontStyle.HAND },
    { label: 'Mincho', value: FontStyle.SERIF },
  ];

  const langOptions = Object.values(AppLanguage).map(lang => ({
    label: lang,
    value: lang
  }));

  return (
    <div className="min-h-screen bg-[#faf7f0] text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-[#faf7f0]/95 backdrop-blur border-b border-stone-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3">
          {/* Top Row: Logo & Settings */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-[#b92d1c] rounded-md flex items-center justify-center text-white text-2xl jp-serif -rotate-3">
                あ
              </div>
              <h1 className="font-bold text-2xl tracking-tight text-slate-800">
                Hiragana<span className="text-[#b92d1c]">Hero</span>
              </h1>
            </div>
            
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <CustomSelect 
                value={fontStyle} 
                options={fontOptions} 
                onChange={(v) => setFontStyle(v as FontStyle)} 
                className="z-30"
              />
              <CustomSelect 
                value={language} 
                options={langOptions} 
                onChange={(v) => setLanguage(v as AppLanguage)} 
                className="z-30"
                align="right"
              />
            </div>
          </div>

          {/* Bottom Row: Navigation Tabs */}
          <nav className="grid grid-cols-4 gap-1 sm:flex sm:gap-2">
             <NavButton active={mode === AppMode.LEARN} onClick={() => handleNavClick(AppMode.LEARN)} label={t.study} icon={<BookOpen size={18} />} />
             <NavButton active={mode === AppMode.MEMORIZE} onClick={() => handleNavClick(AppMode.MEMORIZE)} label={t.memorize} icon={<Brain size={18} />} />
             <NavButton active={mode === AppMode.QUIZ} onClick={() => handleNavClick(AppMode.QUIZ)} label={t.quiz} icon={<Gamepad2 size={18} />} />
             <NavButton active={mode === AppMode.BUILDER} onClick={() => handleNavClick(AppMode.BUILDER)} label={t.build} icon={<Puzzle size={18} />} />
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto animate-fade-in">
        {mode === AppMode.LEARN && (
          <HiraganaChart 
            language={language} 
            fontStyle={fontStyle} 
            learnedChars={learnedChars}
            toggleLearned={toggleLearned}
          />
        )}
        {mode === AppMode.MEMORIZE && (
          <MemorizeMode 
            language={language} 
            fontStyle={fontStyle}
          />
        )}
        {mode === AppMode.QUIZ && (
          <QuizMode 
            language={language} 
            fontStyle={fontStyle}
          />
        )}
        {mode === AppMode.BUILDER && (
          <WordBuilder 
            language={language} 
            fontStyle={fontStyle}
          />
        )}
      </main>
    </div>
  );
};

// Helper Components for Nav

const NavButton: React.FC<{ active: boolean; onClick: () => void; label: string; icon: React.ReactNode }> = ({ active, onClick, label, icon }) => (
  <button
    onClick={onClick}
    className={`
      px-1 sm:px-4 py-2 rounded-xl font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center text-xs sm:text-sm leading-tight border
      ${active 
        ? 'bg-slate-900 text-white border-slate-900' 
        : 'text-slate-600 border-transparent hover:bg-stone-200/60 hover:text-slate-900'}
    `}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default App;