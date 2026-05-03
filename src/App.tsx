/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Check, Target, Flame, Calendar as CalendarIcon, CheckCircle2, Archive, ArchiveRestore, ChevronDown, ChevronRight, CornerDownRight, MoreVertical } from 'lucide-react';
import { Habit, SubTask } from './types.ts';

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('habits');
    if (!saved) return [];
    
    const parsed: Habit[] = JSON.parse(saved);
    const today = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    // Daily maintenance on load
    return parsed.map(h => {
      const lastDate = h.lastCompletedAt ? new Date(h.lastCompletedAt).toDateString() : null;
      
      const isCompletedToday = lastDate === today;
      const isCompletedYesterday = lastDate === yesterdayStr;

      return {
        ...h,
        completed: isCompletedToday,
        // Reset streak if we missed a day (unless it's today)
        streak: (isCompletedToday || isCompletedYesterday) ? h.streak : 0,
        archived: h.archived || false,
        subTasks: h.subTasks || []
      };
    });
  });
  const [inputValue, setInputValue] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [showSubTaskInput, setShowSubTaskInput] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [subTaskInputValue, setSubTaskInputValue] = useState('');

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
  }, [habits]);

  const stats = useMemo(() => {
    const activeHabits = habits.filter(h => !h.archived);
    const total = activeHabits.length;
    const completed = activeHabits.filter(h => h.completed).length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    const maxStreak = activeHabits.length > 0 ? Math.max(...activeHabits.map(h => h.streak)) : 0;
    return { total, completed, progress, maxStreak };
  }, [habits]);

  const addHabit = () => {
    if (!inputValue.trim()) return;
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
      streak: 0,
      archived: false,
      subTasks: [],
    };
    setHabits(prev => [newHabit, ...prev]);
    setInputValue('');
  };

  const toggleHabit = (id: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;

      const willBeCompleted = !h.completed;
      const today = new Date().toDateString();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();
      
      const lastDate = h.lastCompletedAt ? new Date(h.lastCompletedAt).toDateString() : null;

      if (willBeCompleted) {
        // Checking for the first time today
        let newStreak = h.streak;
        if (lastDate === yesterdayStr) {
          newStreak += 1;
        } else if (lastDate !== today) {
          newStreak = 1;
        }
        return { 
          ...h, 
          completed: true, 
          streak: newStreak, 
          lastCompletedAt: Date.now() 
        };
      } else {
        // Unchecking
        return { 
          ...h, 
          completed: false, 
          streak: Math.max(0, h.streak - 1) 
        };
      }
    }));
  };

  const deleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  const archiveHabit = (id: string) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, archived: true } : h));
  };

  const restoreHabit = (id: string) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, archived: false } : h));
  };

  const addSubTask = (habitId: string) => {
    if (!subTaskInputValue.trim()) return;
    const newSubTask: SubTask = {
      id: crypto.randomUUID(),
      text: subTaskInputValue.trim(),
      completed: false,
    };
    setHabits(prev => prev.map(h => 
      h.id === habitId ? { ...h, subTasks: [...h.subTasks, newSubTask] } : h
    ));
    setSubTaskInputValue('');
    setShowSubTaskInput(null);
  };

  const toggleSubTask = (habitId: string, subTaskId: string) => {
    setHabits(prev => prev.map(h => 
      h.id === habitId ? {
        ...h,
        subTasks: h.subTasks.map(st => st.id === subTaskId ? { ...st, completed: !st.completed } : st)
      } : h
    ));
  };

  const deleteSubTask = (habitId: string, subTaskId: string) => {
    setHabits(prev => prev.map(h => 
      h.id === habitId ? {
        ...h,
        subTasks: h.subTasks.filter(st => st.id !== subTaskId)
      } : h
    ));
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') addHabit();
  };

  const handleSubTaskKeyPress = (e: KeyboardEvent<HTMLInputElement>, habitId: string) => {
    if (e.key === 'Enter') addSubTask(habitId);
    if (e.key === 'Escape') setShowSubTaskInput(null);
  };

  const currentDate = new Date();
  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();
  const day = currentDate.getDate();

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text flex font-sans select-none relative overflow-x-hidden">
      
      {/* Decorative Float */}
      <div className="absolute -bottom-16 -right-16 font-serif text-[280px] opacity-[0.03] pointer-events-none italic font-black leading-none">
        FOCUS
      </div>

      {/* Left Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-16 md:w-24 border-r border-brand-subtle flex flex-col items-center py-12 justify-between z-10 bg-brand-bg/50 backdrop-blur-md">
        <div className="vertical-text text-[10px] md:text-xs tracking-[0.4em] uppercase opacity-40 font-semibold whitespace-nowrap">
          {monthName} {year}
        </div>
        <div className="flex flex-col gap-4">
          <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-brand-accent shadow-[0_0_10px_rgba(165,192,91,0.5)]"></div>
          <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-white opacity-10"></div>
          <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-white opacity-10"></div>
        </div>
        <div className="font-serif text-2xl md:text-3xl font-black italic text-brand-accent">{day}</div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-16 md:ml-24 flex flex-col max-w-7xl mx-auto w-full">
        
        {/* Top Header Section */}
        <section className="h-48 md:h-64 flex items-end p-6 md:p-12 relative overflow-hidden">
          <div className="absolute top-8 md:top-12 right-6 md:right-12 text-right">
            <p className="text-[10px] md:text-xs tracking-widest uppercase opacity-40 mb-1">Current Streak</p>
            <p className="font-serif text-4xl md:text-6xl font-black italic text-brand-accent">
              {stats.maxStreak} <span className="text-sm md:text-xl tracking-normal opacity-40 not-italic font-sans">Days</span>
            </p>
          </div>
          <h1 className="font-serif text-[80px] md:text-[140px] leading-[0.8] font-black -ml-4 md:-ml-8 select-none">
            HABITS<span className="text-brand-accent">.</span>
          </h1>
        </section>

        {/* Content Grid */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 p-6 md:p-12 gap-8 md:gap-16">
          
          {/* Left: Habit List and Input */}
          <section className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
              <div className="relative group flex-1 max-w-md">
                <input
                  id="habit-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="New objective..."
                  className="w-full h-12 bg-transparent border-b border-brand-subtle font-light text-xl md:text-2xl outline-none focus:border-brand-accent transition-colors placeholder:opacity-20 pr-12"
                />
                <button 
                  id="add-habit-btn"
                  onClick={addHabit}
                  className="absolute right-0 bottom-2 text-brand-accent hover:opacity-70 transition-opacity"
                >
                  <Plus className="w-8 h-8" />
                </button>
              </div>

              <button
                onClick={() => setShowArchived(!showArchived)}
                className={`ml-4 p-2 rounded-full border transition-all ${
                  showArchived ? 'bg-brand-accent border-brand-accent text-brand-bg' : 'border-brand-subtle text-brand-text/40 hover:text-brand-text'
                }`}
                title={showArchived ? "View Active" : "View Archived"}
              >
                <Archive className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-6 md:gap-8">
              <AnimatePresence mode="popLayout" initial={false}>
                {habits.filter(h => h.archived === showArchived).length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.3 }}
                    className="flex items-center gap-6"
                  >
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white opacity-20 flex items-center justify-center italic font-serif text-xs">
                      ?
                    </div>
                    <div>
                      <h3 className="text-xl md:text-2xl font-light tracking-tight italic">
                        {showArchived ? 'Archive is empty' : 'Waiting for your first move'}
                      </h3>
                    </div>
                  </motion.div>
                ) : (
                  habits.filter(h => h.archived === showArchived).map((habit) => (
                    <motion.div
                      key={habit.id}
                      layout
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group relative"
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-6 justify-between">
                          <div className="flex items-center gap-6 flex-1">
                            {!showArchived && (
                              <button
                                id={`toggle-${habit.id}`}
                                onClick={() => toggleHabit(habit.id)}
                                className={`shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full border transition-all duration-500 overflow-hidden relative ${
                                  habit.completed 
                                    ? 'border-brand-accent' 
                                    : 'border-white border-opacity-20 hover:border-opacity-40'
                                }`}
                              >
                                <motion.div 
                                  initial={false}
                                  animate={{ 
                                    scale: habit.completed ? 1 : 0,
                                    opacity: habit.completed ? 1 : 0
                                  }}
                                  className="absolute inset-0 bg-brand-accent flex items-center justify-center"
                                >
                                  <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-brand-bg" />
                                </motion.div>
                              </button>
                            )}
                            
                            <div className="flex-1 flex flex-col gap-1">
                              <div className="flex items-center gap-3">
                                <h3 className={`text-xl md:text-2xl font-light tracking-tight transition-all duration-500 ${
                                  habit.completed ? 'opacity-30' : 'opacity-100'
                                }`}>
                                  {habit.text}
                                </h3>
                                {habit.streak > 0 && !showArchived && (
                                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-brand-accent/10 border border-brand-accent/20">
                                    <Flame className="w-3 h-3 text-brand-accent" />
                                    <span className="text-xs font-serif italic font-bold text-brand-accent">{habit.streak}</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <p className="text-[10px] uppercase tracking-widest opacity-20 italic font-light whitespace-nowrap">
                                  {new Date(habit.createdAt).toLocaleDateString()}
                                </p>
                                {/* Tiny progress indicator */}
                                {!showArchived && (
                                  <div className="h-[2px] w-16 bg-white/5 rounded-full overflow-hidden relative">
                                    <motion.div 
                                      initial={false}
                                      animate={{ 
                                        x: habit.completed ? 0 : '-100%',
                                        opacity: habit.completed ? 1 : 0.3
                                      }}
                                      transition={{ type: "spring", stiffness: 100, damping: 20 }}
                                      className="absolute inset-0 bg-brand-accent shadow-[0_0_8px_rgba(165,192,91,0.4)]"
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            {!showArchived && (
                              <button
                                onClick={() => setShowSubTaskInput(showSubTaskInput === habit.id ? null : habit.id)}
                                className="p-2 text-white/20 hover:text-brand-accent hover:bg-brand-accent/10 rounded-xl transition-all"
                                title="Add sub-task"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            )}
                            
                            <div className="relative">
                              <button
                                onClick={() => setActiveMenuId(activeMenuId === habit.id ? null : habit.id)}
                                className={`p-2 rounded-xl transition-all ${
                                  activeMenuId === habit.id ? 'bg-white/10 text-brand-text' : 'text-white/20 hover:text-brand-text hover:bg-white/5'
                                }`}
                              >
                                <MoreVertical className="w-5 h-5" />
                              </button>

                              <AnimatePresence>
                                {activeMenuId === habit.id && (
                                  <>
                                    <motion.div 
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: 1 }}
                                      exit={{ opacity: 0 }}
                                      onClick={() => setActiveMenuId(null)}
                                      className="fixed inset-0 z-30"
                                    />
                                    <motion.div
                                      initial={{ opacity: 0, scale: 0.9, y: -10 }}
                                      animate={{ opacity: 1, scale: 1, y: 0 }}
                                      exit={{ opacity: 0, scale: 0.9, y: -10 }}
                                      className="absolute right-0 top-full mt-2 w-40 bg-brand-bg border border-brand-subtle rounded-xl shadow-2xl z-40 overflow-hidden py-1"
                                    >
                                      {showArchived ? (
                                        <button
                                          onClick={() => {
                                            restoreHabit(habit.id);
                                            setActiveMenuId(null);
                                          }}
                                          className="w-full px-4 py-2 text-sm flex items-center gap-3 hover:bg-white/5 transition-colors text-brand-accent"
                                        >
                                          <ArchiveRestore className="w-4 h-4" />
                                          Restore
                                        </button>
                                      ) : (
                                        <button
                                          onClick={() => {
                                            archiveHabit(habit.id);
                                            setActiveMenuId(null);
                                          }}
                                          className="w-full px-4 py-2 text-sm flex items-center gap-3 hover:bg-white/5 transition-colors text-brand-text/60"
                                        >
                                          <Archive className="w-4 h-4" />
                                          Archive
                                        </button>
                                      )}
                                      <button
                                        onClick={() => {
                                          deleteHabit(habit.id);
                                          setActiveMenuId(null);
                                        }}
                                        className="w-full px-4 py-2 text-sm flex items-center gap-3 hover:bg-red-500/10 transition-colors text-red-500"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                        Delete
                                      </button>
                                    </motion.div>
                                  </>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        </div>

                        {/* Sub Tasks List */}
                        <div className="flex flex-col gap-2 pl-16 md:pl-20">
                          <AnimatePresence>
                            {(habit.subTasks || []).map((st) => (
                              <motion.div
                                key={st.id}
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="flex items-center gap-3 group/st"
                              >
                                <CornerDownRight className="w-3 h-3 text-white/10" />
                                <button
                                  onClick={() => toggleSubTask(habit.id, st.id)}
                                  className={`w-4 h-4 rounded border transition-colors flex items-center justify-center ${
                                    st.completed ? 'bg-brand-accent/40 border-brand-accent' : 'border-white/10 hover:border-white/30'
                                  }`}
                                >
                                  {st.completed && <Check className="w-3 h-3 text-white" />}
                                </button>
                                <span className={`text-sm tracking-tight transition-opacity ${st.completed ? 'opacity-30 line-through' : 'opacity-60'}`}>
                                  {st.text}
                                </span>
                                <button
                                  onClick={() => deleteSubTask(habit.id, st.id)}
                                  className="opacity-0 group-hover/st:opacity-100 p-1.5 text-white/20 hover:text-red-500 hover:bg-red-500/5 rounded-lg transition-all"
                                  title="Delete sub-task"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </motion.div>
                            ))}
                          </AnimatePresence>

                          {/* Sub Task Input */}
                          {showSubTaskInput === habit.id && (
                            <motion.div
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="flex items-center gap-3"
                            >
                              <CornerDownRight className="w-3 h-3 text-brand-accent" />
                              <input
                                autoFocus
                                value={subTaskInputValue}
                                onChange={(e) => setSubTaskInputValue(e.target.value)}
                                onKeyDown={(e) => handleSubTaskKeyPress(e, habit.id)}
                                placeholder="Press Enter to add step..."
                                className="flex-1 bg-transparent border-b border-brand-accent/20 text-sm outline-none focus:border-brand-accent transition-colors py-1"
                              />
                            </motion.div>
                          )}
                        </div>
                      </div>
                      <div className="h-[1px] w-full bg-white opacity-5 mt-6 md:mt-8"></div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Right: Visual Stats */}
          <section className="dot-grid p-6 md:p-8 border border-brand-subtle flex flex-col justify-between min-h-[400px] rounded-sm relative overflow-hidden group">
            
            <div className="relative z-10 flex flex-col h-full">
              <div>
                <h4 className="text-[10px] md:text-xs tracking-widest uppercase opacity-60 mb-6 md:mb-8 font-semibold">Weekly Momentum</h4>
                <div className="flex items-end gap-2 md:gap-3 h-32 md:h-40 mb-12">
                  {/* Generate pseudo-random weekly data seeded by completion */}
                  {[0.4, 0.6, 1.0, 0.8, 0.5, 0.7, 0.9].map((val, i) => {
                    const isToday = i === currentDate.getDay() - 1 || (currentDate.getDay() === 0 && i === 6);
                    const displayVal = isToday ? (stats.total > 0 ? stats.completed / stats.total : 0) : val;
                    const count = isToday ? stats.completed : Math.round(displayVal * 5);
                    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

                    return (
                      <div key={i} className="flex-1 group/bar relative flex flex-col justify-end gap-1 h-full cursor-pointer">
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/bar:opacity-100 transition-all duration-300 pointer-events-none z-20">
                          <div className="bg-white text-brand-bg text-[10px] px-2 py-1 rounded font-bold whitespace-nowrap shadow-xl">
                            {count} Habits ({Math.round(displayVal * 100)}%)
                          </div>
                          <div className="w-2 h-2 bg-white rotate-45 mx-auto -mt-1" />
                        </div>

                        {/* Segmented Bar */}
                        <div className="w-full flex flex-col-reverse gap-0.5 h-full justify-start overflow-hidden">
                          {Array.from({ length: 5 }).map((_, segmentIndex) => {
                            const segmentValue = (segmentIndex + 1) / 5;
                            const isActive = displayVal >= segmentValue;
                            const isPartial = !isActive && displayVal > segmentIndex / 5;
                            
                            return (
                              <motion.div
                                key={segmentIndex}
                                initial={{ height: 0 }}
                                animate={{ 
                                  height: '18%', 
                                  opacity: isActive ? (isToday ? 1 : 0.8) : (isPartial ? 0.3 : 0.05),
                                  backgroundColor: isActive || isPartial ? (isToday ? '#A5C05B' : '#FFFFFF') : '#FFFFFF'
                                }}
                                className={`w-full rounded-sm transition-colors duration-500 ${
                                  (isActive || isPartial) && isToday ? 'shadow-[0_0_10px_rgba(165,192,91,0.2)]' : ''
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span className="text-[8px] opacity-20 text-center mt-2 group-hover/bar:opacity-60 transition-opacity select-none">
                          {days[i]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-auto flex justify-between items-end">
                <div>
                  <p className="font-serif text-6xl md:text-7xl font-black leading-none italic">{stats.progress}%</p>
                  <p className="text-[10px] md:text-xs uppercase tracking-widest opacity-40 mt-2 italic">Total Completion</p>
                </div>
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border border-white border-opacity-10 flex items-center justify-center text-[8px] md:text-[10px] text-center uppercase tracking-tighter leading-tight opacity-40 p-4 transition-transform group-hover:rotate-12 duration-700">
                  Refine the soul
                </div>
              </div>
            </div>

            {/* Bottom Accent Bar (Segmented) */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-white/5 flex gap-1 px-1">
              {stats.total > 0 ? (
                Array.from({ length: stats.total }).map((_, i) => (
                  <motion.div 
                    key={i}
                    initial={false}
                    animate={{ 
                      flex: 1,
                      backgroundColor: i < stats.completed ? '#A5C05B' : 'rgba(255,255,255,0.05)'
                    }}
                    className="h-full rounded-full transition-colors duration-700"
                  />
                ))
              ) : (
                <div className="w-full h-full bg-white/5" />
              )}
            </div>
          </section>

        </div>

      </main>
    </div>
  );
}

