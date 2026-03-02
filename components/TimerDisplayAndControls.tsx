import React from 'react';
import { TimerItem } from '../types';
import CircularProgressBar from './CircularProgressBar';
import { PlayIcon, PauseIcon, ResetIcon, DownloadIcon, FullScreenIcon, ExitFullScreenIcon } from './icons';

interface TimerDisplayAndControlsProps {
    items: TimerItem[];
    currentItem: TimerItem | null;
    timeLeft: number;
    totalTimeElapsed: number;
    totalPlannedDuration: number;
    isRunning: boolean;
    isComplete: boolean;
    activeIndex: number | null;
    onStart: () => void;
    onPause: () => void;
    onNextStep: () => void;
    onReset: () => void;
    onExport: () => void;
    formatTime: (seconds: number) => string;
    isFullscreen: boolean;
    onToggleFullScreen: () => void;
}

const TimerDisplayAndControls: React.FC<TimerDisplayAndControlsProps> = ({
    items,
    currentItem,
    timeLeft,
    totalTimeElapsed,
    totalPlannedDuration,
    isRunning,
    isComplete,
    activeIndex,
    onStart,
    onPause,
    onNextStep,
    onReset,
    onExport,
    formatTime,
    isFullscreen,
    onToggleFullScreen,
}) => {
    const initialDuration = currentItem ? currentItem.duration : (items.length > 0 ? items[0].duration : 0);
    const progress = initialDuration > 0 ? Math.max(0, Math.min(100, ((initialDuration - timeLeft) / initialDuration) * 100)) : 0;
    const isOvertime = timeLeft < 0;

    return (
        <div className={`
            relative w-full h-full
            bg-gradient-to-br from-[var(--bg-secondary)] to-[var(--bg-primary)] 
            flex flex-col items-center justify-center transition-all duration-300
            ${isFullscreen ? 'p-0 space-y-6 rounded-none' : 'p-6 space-y-4 rounded-lg'}
        `}>
            <button
                onClick={onToggleFullScreen}
                className="absolute top-4 right-4 p-2 rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-element)] transition-transform duration-200 ease-in-out hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)]"
                aria-label={isFullscreen ? "Sair da Tela Cheia" : "Entrar em Tela Cheia"}
            >
                {isFullscreen ? <ExitFullScreenIcon className="w-8 h-8" /> : <FullScreenIcon className="w-6 h-6" />}
            </button>
            <div className="text-center">
                <p className={`text-[var(--text-secondary)] font-medium ${isFullscreen ? 'text-xl' : 'text-sm'}`}>TEMPO TOTAL</p>
                <p className={`font-bold tracking-wider ${isFullscreen ? 'text-5xl' : 'text-2xl'}`}>
                    {formatTime(totalTimeElapsed)} / {formatTime(totalPlannedDuration)}
                </p>
            </div>
            <h2 className={`font-extrabold text-center truncate max-w-full px-4 ${isFullscreen ? 'text-8xl min-h-[110px]' : 'text-5xl min-h-[60px]'}`}>
              {isComplete ? "Concluído!" : currentItem?.name || "Pronto para começar"}
            </h2>
            <div className="relative flex items-center justify-center my-4">
              <CircularProgressBar progress={progress} colorClassName="text-[var(--accent-color)]" size={isFullscreen ? 200 : 85} />
              <div className="absolute flex flex-col items-center text-center">
                <p className={`font-black tracking-tighter ${isOvertime ? 'text-red-500' : 'text-[var(--text-primary)]'} ${isFullscreen ? 'text-[10rem] leading-none' : 'text-7xl'}`}>
                  {formatTime(timeLeft)}
                </p>
              </div>
            </div>
            
            <div className="flex flex-col items-center space-y-4 w-full">
              <div className="flex space-x-4">
                {!isRunning ? (
                    <button
                        onClick={onStart}
                        disabled={items.length === 0}
                        className={`flex items-center justify-center rounded-full font-bold text-white transition disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed bg-[var(--accent-color)] hover:bg-[var(--accent-hover)] ${isFullscreen ? 'w-56 p-5 text-2xl' : 'w-40 p-4 text-lg'}`}
                        aria-label={isComplete ? "Recomeçar" : "Iniciar"}
                    >
                        <PlayIcon className={`mr-2 ${isFullscreen ? 'w-8 h-8' : 'w-6 h-6'}`} />
                        <span>{isComplete ? 'Recomeçar' : 'Iniciar'}</span>
                    </button>
                ) : (
                    <button
                        onClick={onPause}
                        className={`flex items-center justify-center rounded-full font-bold text-white transition bg-yellow-500 hover:bg-yellow-600 ${isFullscreen ? 'w-56 p-5 text-2xl' : 'w-40 p-4 text-lg'}`}
                        aria-label="Pausar"
                    >
                        <PauseIcon className={`mr-2 ${isFullscreen ? 'w-8 h-8' : 'w-6 h-6'}`} />
                        <span>Pausar</span>
                    </button>
                )}

                <button
                    onClick={onNextStep}
                    disabled={activeIndex === null || isComplete}
                    className={`flex items-center justify-center rounded-full font-bold text-white transition bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed ${isFullscreen ? 'w-56 p-5 text-2xl' : 'w-40 p-4 text-lg'}`}
                    aria-label="Próxima Etapa"
                >
                    <span>{currentItem && activeIndex === items.length - 1 ? 'Finalizar' : 'Próxima'}</span>
                </button>
              </div>
              
              <div className="pt-2">
                {isComplete ? (
                    <button 
                        onClick={onExport}
                        className={`flex items-center justify-center rounded-full font-bold transition bg-indigo-600 text-gray-100 hover:bg-indigo-500 ${isFullscreen ? 'p-4 text-xl' : 'p-3 text-md'}`}
                    >
                       <DownloadIcon className={`mr-2 ${isFullscreen ? 'w-6 h-6' : 'w-5 h-5'}`} />
                       <span>Exportar Resumo</span>
                    </button>
                ) : (
                    <button 
                      onClick={onReset} 
                      disabled={(!isRunning && activeIndex === null) || items.length === 0}
                      className={`flex items-center justify-center rounded-full font-bold transition disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed bg-[var(--reset-button-bg)] text-[var(--text-primary)] hover:bg-[var(--reset-button-hover)] ${isFullscreen ? 'p-4 text-xl' : 'p-3 text-md'}`}
                    >
                       <ResetIcon className={`mr-2 ${isFullscreen ? 'w-6 h-6' : 'w-5 h-5'}`} />
                       <span>Resetar</span>
                    </button>
                )}
              </div>
            </div>
        </div>
    );
};

export default React.memo(TimerDisplayAndControls);