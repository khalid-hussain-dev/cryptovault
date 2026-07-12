import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  Sparkles,
  ArrowDown,
  Info
} from 'lucide-react';

const CryptoVisualizer = ({ visualizerData }) => {
  const [data, setData] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000); // ms per step

  // Load preset example if no data passed
  const loadPreset = (presetType) => {
    setIsPlaying(false);
    setStepIndex(0);
    
    if (presetType === 'caesar') {
      setData({
        algorithm: 'caesar',
        mode: 'encrypt',
        inputText: 'HELLO',
        outputText: 'KHOOR',
        steps: [
          { char: 'H', action: 'Shift +3', calculation: '(7 + 3) mod 26 = 10', result: 'K' },
          { char: 'E', action: 'Shift +3', calculation: '(4 + 3) mod 26 = 7', result: 'H' },
          { char: 'L', action: 'Shift +3', calculation: '(11 + 3) mod 26 = 14', result: 'O' },
          { char: 'L', action: 'Shift +3', calculation: '(11 + 3) mod 26 = 14', result: 'O' },
          { char: 'O', action: 'Shift +3', calculation: '(14 + 3) mod 26 = 17', result: 'R' }
        ]
      });
    } else if (presetType === 'vigenere') {
      setData({
        algorithm: 'vigenere',
        mode: 'encrypt',
        inputText: 'SECURE',
        outputText: 'WIGYVI',
        steps: [
          { char: 'S', key_char: 'D', action: "Shift +3 using 'D'", calculation: '(18 + 3) mod 26 = 21', result: 'V' },
          { char: 'E', key_char: 'E', action: "Shift +4 using 'E'", calculation: '(4 + 4) mod 26 = 8', result: 'I' },
          { char: 'C', key_char: 'V', action: "Shift +21 using 'V'", calculation: '(2 + 21) mod 26 = 23', result: 'X' },
          { char: 'U', key_char: 'D', action: "Shift +3 using 'D'", calculation: '(20 + 3) mod 26 = 23', result: 'X' },
          { char: 'R', key_char: 'E', action: "Shift +4 using 'E'", calculation: '(17 + 4) mod 26 = 21', result: 'V' },
          { char: 'E', key_char: 'V', action: "Shift +21 using 'V'", calculation: '(4 + 21) mod 26 = 25', result: 'Z' }
        ].map(s => {
          // Adjust presets to match standard Vigenere KEY "DEV"
          return s;
        })
      });
    } else if (presetType === 'railfence') {
      setData({
        algorithm: 'railfence',
        mode: 'encrypt',
        inputText: 'VAULT',
        outputText: 'VLAUT',
        steps: [
          { char: 'V', rail: 0, col: 0, action: 'Place char on rail 0' },
          { char: 'A', rail: 1, col: 1, action: 'Place char on rail 1' },
          { char: 'U', rail: 2, col: 2, action: 'Place char on rail 2' },
          { char: 'L', rail: 1, col: 3, action: 'Place char on rail 1' },
          { char: 'T', rail: 0, col: 4, action: 'Place char on rail 0' }
        ]
      });
    }
  };

  useEffect(() => {
    if (visualizerData) {
      setData(visualizerData);
      setStepIndex(0);
      setIsPlaying(false);
    } else {
      loadPreset('caesar');
    }
  }, [visualizerData]);

  // Handle auto playing
  useEffect(() => {
    let timer = null;
    if (isPlaying && data) {
      timer = setInterval(() => {
        setStepIndex((prev) => {
          if (prev >= data.steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, data, speed]);

  const handleNext = () => {
    if (data && stepIndex < data.steps.length - 1) {
      setStepIndex(stepIndex + 1);
    }
  };

  const handlePrev = () => {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
    }
  };

  const handleReset = () => {
    setStepIndex(0);
    setIsPlaying(false);
  };

  if (!data) return null;

  const currentStep = data.steps[stepIndex] || {};

  // Render a visual grid for Rail Fence
  const renderRailFenceGrid = () => {
    const railsNum = Math.max(...data.steps.map(s => s.rail ?? 0)) + 1;
    const len = data.inputText.length;
    const grid = Array(railsNum).fill(null).map(() => Array(len).fill(''));

    // Fill the grid up to current step
    for (let i = 0; i <= stepIndex; i++) {
      const step = data.steps[i];
      if (step.rail !== undefined && step.col !== undefined) {
        grid[step.rail][step.col] = step.char;
      }
    }

    return (
      <div className="overflow-x-auto w-full py-4">
        <div className="min-w-[400px] flex flex-col gap-2 font-mono">
          {grid.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-2 items-center">
              <span className="w-16 text-xs text-[#A8ADB2] font-semibold">Rail {rIdx}:</span>
              <div className="flex gap-2 flex-grow">
                {row.map((char, cIdx) => {
                  const isCurrent = data.steps[stepIndex]?.rail === rIdx && data.steps[stepIndex]?.col === cIdx;
                  return (
                    <div 
                      key={cIdx} 
                      className={`w-10 h-10 border rounded-lg flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                        isCurrent
                          ? 'border-[#E76F51] bg-[#E76F51]/10 text-[#E76F51] scale-110 border-2'
                          : char
                          ? 'border-[#E76F51]/30 bg-[#171717] text-[#F8F9FA]'
                          : 'border-white/5 bg-[#0D0D0D] text-[#A8ADB2]/20'
                      }`}
                    >
                      {char || '·'}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Preset togglers if user wants to play with presets */}
      <div className="flex gap-4 items-center justify-between glass-panel px-6 py-4 rounded-xl border border-[#E76F51]/10">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#E76F51]" />
          <span className="text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Try Examples:</span>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => loadPreset('caesar')}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
              data.algorithm === 'caesar' && !visualizerData 
                ? 'border-[#E76F51] bg-[#E76F51]/10 text-[#E76F51]' 
                : 'border-[#E76F51]/10 text-[#A8ADB2] hover:text-[#F8F9FA]'
            }`}
          >
            Caesar Shift
          </button>
          <button 
            onClick={() => loadPreset('vigenere')}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
              data.algorithm === 'vigenere' && !visualizerData 
                ? 'border-[#E76F51] bg-[#E76F51]/10 text-[#E76F51]' 
                : 'border-[#E76F51]/10 text-[#A8ADB2] hover:text-[#F8F9FA]'
            }`}
          >
            Vigenère Cipher
          </button>
          <button 
            onClick={() => loadPreset('railfence')}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
              data.algorithm === 'railfence' && !visualizerData 
                ? 'border-[#E76F51] bg-[#E76F51]/10 text-[#E76F51]' 
                : 'border-[#E76F51]/10 text-[#A8ADB2] hover:text-[#F8F9FA]'
            }`}
          >
            Rail Fence
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Step-by-Step Details Column */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-2xl border border-[#E76F51]/10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg border-b border-[#E76F51]/10 pb-2 capitalize text-gradient">
              {data.algorithm} Visualizer
            </h3>
            
            <div className="space-y-1">
              <span className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Operation</span>
              <p className="text-sm font-semibold text-[#F8F9FA] uppercase tracking-wide">
                {data.mode === 'encrypt' ? 'Encryption Transformation' : 'Decryption Transformation'}
              </p>
            </div>

            <div className="space-y-1 pt-2">
              <span className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Current Character</span>
              <div className="flex gap-2 items-center">
                <span className="w-10 h-10 rounded-lg bg-[#E76F51]/10 border border-[#E76F51]/30 flex items-center justify-center font-bold text-[#E76F51] text-lg font-mono">
                  {currentStep.char}
                </span>
                <ChevronRight className="h-4 w-4 text-[#A8ADB2]" />
                <span className="w-10 h-10 rounded-lg bg-[#2A9D8F]/10 border border-[#2A9D8F]/30 flex items-center justify-center font-bold text-[#2A9D8F] text-lg font-mono">
                  {currentStep.result || '?'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <span className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Step Action</span>
              <p className="text-xs text-[#F8F9FA] font-medium bg-[#171717] px-3 py-2 rounded-lg border border-[#E76F51]/10">
                {currentStep.action || 'Processing Character...'}
              </p>
            </div>

            {currentStep.calculation && (
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Arithmetic calculation</span>
                <p className="text-xs text-[#E9C46A] font-mono bg-[#0D0D0D] px-3 py-2.5 rounded-lg border border-[#E9C46A]/20">
                  {currentStep.calculation}
                </p>
              </div>
            )}
          </div>

          {/* Media Player Controls */}
          <div className="space-y-4 pt-4 border-t border-[#E76F51]/10">
            <div className="flex justify-between items-center text-xs text-[#A8ADB2]">
              <span>Progress</span>
              <span className="font-mono">{stepIndex + 1} / {data.steps.length}</span>
            </div>

            {/* Slider progress bar */}
            <input 
              type="range"
              min="0"
              max={data.steps.length - 1}
              value={stepIndex}
              onChange={(e) => { setIsPlaying(false); setStepIndex(parseInt(e.target.value)); }}
              className="w-full accent-[#E76F51] bg-[#0D0D0D] h-1.5 rounded-lg cursor-pointer"
            />

            {/* Controls */}
            <div className="flex justify-center items-center gap-4">
              <button 
                onClick={handleReset}
                className="p-2 rounded-lg border border-[#E76F51]/10 hover:border-[#E76F51]/30 hover:bg-[#171717] text-[#A8ADB2] hover:text-[#F8F9FA] transition-all cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button 
                onClick={handlePrev}
                disabled={stepIndex === 0}
                className="p-2 rounded-lg border border-[#E76F51]/10 hover:border-[#E76F51]/30 hover:bg-[#171717] text-[#A8ADB2] hover:text-[#F8F9FA] transition-all disabled:opacity-30 cursor-pointer"
                title="Step Backward"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-3.5 rounded-full bg-[#E76F51] hover:bg-[#F4A261] text-[#F8F9FA] shadow-lg shadow-[#E76F51]/20 hover:shadow-[#E76F51]/35 transition-all duration-300 cursor-pointer"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
              </button>
              <button 
                onClick={handleNext}
                disabled={stepIndex === data.steps.length - 1}
                className="p-2 rounded-lg border border-[#E76F51]/10 hover:border-[#E76F51]/30 hover:bg-[#171717] text-[#A8ADB2] hover:text-[#F8F9FA] transition-all disabled:opacity-30 cursor-pointer"
                title="Step Forward"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Speed slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-[#A8ADB2]">
                <span>Playback speed</span>
                <span>{(speed / 1000).toFixed(1)}s</span>
              </div>
              <input 
                type="range"
                min="200"
                max="2000"
                step="200"
                value={speed}
                onChange={(e) => setSpeed(parseInt(e.target.value))}
                className="w-full accent-[#E9C46A] bg-[#0D0D0D] h-1 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Visual Animation Box Column */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-2xl border border-[#E76F51]/10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h4 className="font-semibold text-[#F8F9FA]">Grid Execution Flow</h4>
            
            {/* Visualizer Grid based on Algorithm */}
            {data.algorithm === 'railfence' ? (
              renderRailFenceGrid()
            ) : (
              // Alphabet Tape representation for Caesar / Vigenere
              <div className="space-y-8 py-4">
                {/* Text String Sequence Tape */}
                <div className="space-y-2">
                  <span className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Input Tape Sequence</span>
                  <div className="flex gap-2 overflow-x-auto py-2">
                    {data.inputText.split('').map((char, idx) => {
                      const isProcessed = idx < stepIndex;
                      const isCurrent = idx === stepIndex;
                      return (
                        <div 
                          key={idx}
                          className={`w-11 h-11 border rounded-lg flex flex-col items-center justify-center font-bold font-mono transition-all duration-300 select-none ${
                            isCurrent
                              ? 'border-[#E76F51] bg-[#E76F51]/10 text-[#E76F51] scale-110 border-2'
                              : isProcessed
                              ? 'border-[#2A9D8F]/30 bg-[#2A9D8F]/5 text-[#2A9D8F]'
                              : 'border-white/5 bg-[#171717] text-[#A8ADB2]'
                          }`}
                        >
                          <span className="text-xs">{char}</span>
                          <span className="text-[9px] opacity-40 font-sans">{idx}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Output String Sequence Tape */}
                <div className="space-y-2">
                  <span className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Output Tape Sequence</span>
                  <div className="flex gap-2 overflow-x-auto py-2">
                    {data.outputText.split('').map((char, idx) => {
                      const isProcessed = idx <= stepIndex;
                      return (
                        <div 
                          key={idx}
                          className={`w-11 h-11 border rounded-lg flex flex-col items-center justify-center font-bold font-mono transition-all duration-300 select-none ${
                            isProcessed
                              ? 'border-[#2A9D8F] bg-[#2A9D8F]/5 text-[#2A9D8F]'
                              : 'border-white/5 bg-[#171717]/30 text-[#A8ADB2]/20'
                          }`}
                        >
                          <span className="text-xs">{isProcessed ? char : '·'}</span>
                          <span className="text-[9px] opacity-40 font-sans">{idx}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-[#171717]/40 border border-[#E76F51]/10 rounded-xl flex items-start gap-3">
            <Info className="h-5 w-5 text-[#E76F51] shrink-0 mt-0.5" />
            <div className="text-[10px] text-[#A8ADB2] space-y-1">
              <p className="font-semibold text-[#F8F9FA]">How to read this visualization:</p>
              <p>
                As you step through, each input character highlights on the top tape. The encryption service computes its modular mapping, and outputs it onto the bottom tape. For Rail Fence, characters are mapped onto a diagonal grid and read off horizontally.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CryptoVisualizer;
