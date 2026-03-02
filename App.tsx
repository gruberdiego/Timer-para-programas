import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { TimerItem } from './types';
import { themes } from './themes';
import ThemeSwitcher from './components/ThemeSwitcher';
import TimerSetup from './components/TimerSetup';
import TimerDisplayAndControls from './components/TimerDisplayAndControls';

const App: React.FC = () => {
  const [items, setItems] = useState<TimerItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [soundPlayedForIndex, setSoundPlayedForIndex] = useState<number | null>(null);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [totalTimeElapsed, setTotalTimeElapsed] = useState(0);
  const [theme, setTheme] = useState('dark-blue');
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const workerRef = useRef<Worker | null>(null);
  const timeLeftRef = useRef(timeLeft);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mainContainerRef = useRef<HTMLElement | null>(null);

  useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);

  useEffect(() => {
    const savedTheme = localStorage.getItem('timer-app-theme') || 'dark-blue';
    setTheme(savedTheme);

    audioRef.current = new Audio('https://cdn.pixabay.com/audio/2021/08/04/audio_bb630cc098.mp3');
    
    const workerCode = `
      let timerId = null;
      let timeLeft = 0;

      function startTimer() {
        if (timerId) return;
        timerId = setInterval(() => {
          timeLeft--;
          self.postMessage({ type: 'tick', timeLeft: timeLeft });
        }, 1000);
      }

      self.onmessage = function(e) {
        const { command, value } = e.data;

        switch (command) {
          case 'start':
            startTimer();
            break;
          case 'pause':
            if (timerId) {
              clearInterval(timerId);
              timerId = null;
            }
            break;
          case 'reset':
            if (timerId) {
              clearInterval(timerId);
              timerId = null;
            }
            timeLeft = value;
            self.postMessage({ type: 'tick', timeLeft: value });
            break;
          case 'setTime':
            timeLeft = value;
            break;
        }
      };
    `;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    workerRef.current = worker;

    return () => {
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('timer-app-theme', theme);
    const root = document.documentElement;
    const themeColors = themes[theme];
    for (const [key, value] of Object.entries(themeColors)) {
      root.style.setProperty(key, value);
    }
  }, [theme]);
  
  useEffect(() => {
    const handleFullScreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullScreenChange);
    };
  }, []);

  const resetTimerState = useCallback((updatedItems: TimerItem[] = items) => {
    setIsRunning(false);
    setIsComplete(false);
    setSoundPlayedForIndex(null);
    if (updatedItems.length > 0) {
      setActiveIndex(0);
      const newTime = updatedItems[0].duration;
      setTimeLeft(newTime);
      workerRef.current?.postMessage({ command: 'reset', value: newTime });
    } else {
      setActiveIndex(null);
      setTimeLeft(0);
      workerRef.current?.postMessage({ command: 'reset', value: 0 });
    }
  }, [items]);

  const handleNextStep = useCallback(() => {
    if (activeIndex === null || activeIndex >= items.length) return;

    const updatedItems = items.map((item, index) => 
        index === activeIndex
            ? { ...item, completedDuration: item.duration - timeLeftRef.current }
            : item
    );
    setItems(updatedItems);

    if (activeIndex < items.length - 1) {
        const nextIndex = activeIndex + 1;
        setActiveIndex(nextIndex);
        const nextItemDuration = updatedItems[nextIndex].duration;
        setTimeLeft(nextItemDuration);
        setSoundPlayedForIndex(null);
        workerRef.current?.postMessage({ command: 'setTime', value: nextItemDuration });
        if (!isRunning) { // If paused, send new time to worker but don't auto-start
            workerRef.current?.postMessage({ command: 'reset', value: nextItemDuration });
        }
    } else {
        setIsComplete(true);
        setIsRunning(false);
        setActiveIndex(null);
        workerRef.current?.postMessage({ command: 'pause' });
    }
  }, [activeIndex, items, isRunning]);

  useEffect(() => {
    if (!workerRef.current) return;

    workerRef.current.onmessage = (e: MessageEvent) => {
        const { type, timeLeft: newTimeLeft } = e.data;
        if (type === 'tick') {
            setTimeLeft(newTimeLeft);
            if (isRunning) {
                setTotalTimeElapsed(prev => prev + 1);
            }
            if (newTimeLeft === 0) {
                 if (audioRef.current && activeIndex !== soundPlayedForIndex) {
                    audioRef.current.currentTime = 0;
                    audioRef.current.play().catch(err => console.error("Error playing sound:", err));
                    setSoundPlayedForIndex(activeIndex);
                }
            }
        }
    };
  }, [isRunning, activeIndex, soundPlayedForIndex]);

  const handleAddItem = (name: string, duration: number) => {
    const newItem: TimerItem = { id: Date.now(), name, duration };
    const updatedItems = [...items, newItem];
    setItems(updatedItems);
    
    if (!isRunning && activeIndex === null) {
      setActiveIndex(0);
      setTimeLeft(newItem.duration);
      workerRef.current?.postMessage({ command: 'reset', value: newItem.duration });
    }
  };
  
  const handleRemoveItem = (id: number) => {
    const updatedItems = items.filter(item => item.id !== id);
    setItems(updatedItems);
    if (!isRunning) {
      resetTimerState(updatedItems);
    }
  };

  const handleUpdateItem = (id: number, name: string, duration: number) => {
    const oldItem = items.find(item => item.id === id);
    if (!oldItem) return;

    const durationDifference = duration - oldItem.duration;

    const updatedItems = items.map(item =>
        item.id === id ? { ...item, name, duration } : item
    );
    setItems(updatedItems);

    if (activeIndex !== null && items[activeIndex]?.id === id) {
        const newTime = timeLeftRef.current + durationDifference;
        setTimeLeft(newTime);
        if (isRunning) {
            workerRef.current?.postMessage({ command: 'setTime', value: newTime });
        }
    }
          
    if (!isRunning) {
        resetTimerState(updatedItems);
    }
  };

  const handleReorderItems = (reorderedItems: TimerItem[]) => {
      setItems(reorderedItems);
      resetTimerState(reorderedItems);
  };
  
  const handleStart = () => {
    if (items.length === 0) return;

    if (isComplete) {
      const newItems = items.map(({ completedDuration, ...item }) => item);
      setItems(newItems);
      setActiveIndex(0);
      const newTime = newItems[0].duration;
      setTimeLeft(newTime);
      workerRef.current?.postMessage({ command: 'reset', value: newTime });
      setIsComplete(false);
      setSoundPlayedForIndex(null);
      setSessionStartTime(new Date());
      setTotalTimeElapsed(0);
    }
    
    if (activeIndex === null && items.length > 0) {
        setActiveIndex(0);
        setTimeLeft(items[0].duration);
        workerRef.current?.postMessage({ command: 'reset', value: items[0].duration });
    }
    if (sessionStartTime === null) {
      setSessionStartTime(new Date());
      setTotalTimeElapsed(0);
    }
    setIsRunning(true);
    workerRef.current?.postMessage({ command: 'start' });
  };

  const handlePause = () => {
    setIsRunning(false);
    workerRef.current?.postMessage({ command: 'pause' });
  };

  const handleReset = () => {
    const resetItems = items.map(({ completedDuration, ...item }) => item);
    setItems(resetItems);
    resetTimerState(resetItems);
    setSessionStartTime(null);
    setTotalTimeElapsed(0);
  };

  const formatTime = (seconds: number) => {
    const isNegative = seconds < 0;
    const absSeconds = Math.abs(seconds);
    const mins = Math.floor(absSeconds / 60);
    const secs = absSeconds % 60;
    return `${isNegative ? '-' : ''}${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const totalPlannedDuration = useMemo(() => {
    return items.reduce((acc, item) => acc + item.duration, 0);
  }, [items]);
  
  const handleToggleFullScreen = () => {
    const element = mainContainerRef.current;
    if (!element) return;

    if (!document.fullscreenElement) {
        element.requestFullscreen().catch(err => {
            console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
  };

  const handleExport = () => {
    let fileName = 'resumo_culto.txt';
    let fileTitle = 'Resumo do Culto';

    if (sessionStartTime) {
        const year = sessionStartTime.getFullYear();
        const month = String(sessionStartTime.getMonth() + 1).padStart(2, '0');
        const day = String(sessionStartTime.getDate()).padStart(2, '0');
        const hours = String(sessionStartTime.getHours()).padStart(2, '0');
        const minutes = String(sessionStartTime.getMinutes()).padStart(2, '0');
        fileName = `Culto_${day}_${month}_${year}.txt`;
        fileTitle = `Resumo do Culto - ${day}/${month}/${year} às ${hours}:${minutes}`;
    }

    let fileContent = `${fileTitle}\n=======================================\n\n`;
    fileContent += `Tempo Total Previsto: ${formatTime(totalPlannedDuration)}\n`;
    fileContent += `Tempo Total Realizado: ${formatTime(totalTimeElapsed)}\n\n---------------------------------------\n\n`;

    items.forEach(item => {
        fileContent += `Etapa: ${item.name}\n`;
        fileContent += `  - Previsto: ${formatTime(item.duration)}\n`;
        const completed = typeof item.completedDuration === 'number' ? formatTime(item.completedDuration) : 'N/A';
        fileContent += `  - Realizado: ${completed}\n\n`;
    });

    fileContent += '\n\n=======================================\n';
    fileContent += 'SE ESSE PROGRAMA TE AJUDOU, FOI UMA BÊNÇÃO, ABENÇOE QUEM TRABALHOU PRA CRIAR ELE -\nhttps://nubank.com.br/cobrar/1x2sm/68f7e037-6c94-4c9a-9dbc-4ca7e35582ee\n';

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const currentItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen flex flex-col items-center justify-center p-4 font-sans antialiased transition-colors duration-300">
      <main 
        ref={mainContainerRef} 
        className={`
            bg-[var(--bg-secondary)] 
            w-full flex transition-all duration-300
            ${isFullscreen 
                ? 'max-w-full h-screen rounded-none shadow-none border-none p-0' 
                : 'max-w-5xl rounded-2xl shadow-xl border border-[var(--border-color)] p-6 md:p-8 flex-col lg:flex-row gap-8'
            }
        `}
      >
        {/* Left Panel: Setup */}
        {!isFullscreen && (
            <div className="w-full lg:w-1/3 flex flex-col space-y-6">
              <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">CULTO DE HOJE 🙏🏼</h1>
                <ThemeSwitcher currentTheme={theme} onThemeChange={setTheme} />
              </div>
              
              <TimerSetup
                items={items}
                isRunning={isRunning}
                activeIndex={activeIndex}
                onAddItem={handleAddItem}
                onRemoveItem={handleRemoveItem}
                onUpdateItem={handleUpdateItem}
                onReorderItems={handleReorderItems}
                formatTime={formatTime}
              />
            </div>
        )}
        
        {/* Right Panel: Display & Controls */}
        <div className={`
            ${isFullscreen ? 'w-full h-full' : 'w-full lg:w-2/3'} 
            flex items-center justify-center`}
        >
          <TimerDisplayAndControls
              items={items}
              currentItem={currentItem}
              timeLeft={timeLeft}
              totalTimeElapsed={totalTimeElapsed}
              totalPlannedDuration={totalPlannedDuration}
              isRunning={isRunning}
              isComplete={isComplete}
              activeIndex={activeIndex}
              onStart={handleStart}
              onPause={handlePause}
              onNextStep={handleNextStep}
              onReset={handleReset}
              onExport={handleExport}
              formatTime={formatTime}
              isFullscreen={isFullscreen}
              onToggleFullScreen={handleToggleFullScreen}
          />
        </div>
      </main>
    </div>
  );
};

export default App;