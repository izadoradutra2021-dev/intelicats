import React, { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, Calendar, Flame, Tag, Check, Filter } from 'lucide-react';
import { TaskItem } from '../../types';
import { playRetroClick } from '../../utils/audio';

interface TasksAppProps {
  tasks: TaskItem[];
  onSaveTasks: (tasks: TaskItem[]) => void;
}

export const TasksApp: React.FC<TasksAppProps> = ({ tasks, onSaveTasks }) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Biologia');
  const [newPriority, setNewPriority] = useState<'alta' | 'média' | 'baixa'>('alta');
  const [newPomoEst, setNewPomoEst] = useState(2);
  const [newDueDate, setNewDueDate] = useState('Hoje');

  const streakDays = 6;

  const subjects = ['all', ...Array.from(new Set(tasks.map((t) => t.subject)))];

  const handleToggleTask = (id: string) => {
    playRetroClick();
    const updated = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    onSaveTasks(updated);
  };

  const handleDeleteTask = (id: string) => {
    playRetroClick();
    const updated = tasks.filter((t) => t.id !== id);
    onSaveTasks(updated);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    playRetroClick();

    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title: newTitle.trim(),
      subject: newSubject,
      priority: newPriority,
      completed: false,
      pomoEstimate: Number(newPomoEst),
      dueDate: newDueDate,
    };

    onSaveTasks([newTask, ...tasks]);
    setNewTitle('');
    setShowAddForm(false);
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'pending' && t.completed) return false;
    if (filter === 'completed' && !t.completed) return false;
    if (selectedSubject !== 'all' && t.subject !== selectedSubject) return false;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="flex flex-col h-full gap-2 font-sans select-none overflow-hidden">
      {/* Top Banner & Streak */}
      <div className="flex items-center justify-between y2k-bevel-raised bg-gradient-to-r from-purple-100 to-purple-200 p-2 rounded-xs">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-300 flex items-center justify-center text-lg shadow-sm">
            ⭐
          </div>
          <div>
            <div className="text-xs font-bold text-purple-950 font-pixel">
              STREAK DE ESTUDOS: {streakDays} DIAS!
            </div>
            <div className="text-[10px] text-purple-700">
              {completedCount} de {tasks.length} metas concluídas
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            playRetroClick();
            setShowAddForm(!showAddForm);
          }}
          className="flex items-center gap-1 px-3 py-1.5 y2k-button text-xs font-bold bg-purple-300"
        >
          <Plus size={13} />
          <span>Nova Tarefa</span>
        </button>
      </div>

      {/* Filter Tabs & Subjects */}
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs pb-1 border-b border-purple-200">
        {/* Status Filter */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setFilter('all')}
            className={`px-2.5 py-0.5 rounded-xs text-[11px] font-semibold ${
              filter === 'all' ? 'y2k-bevel-sunken bg-purple-600 text-white' : 'y2k-button'
            }`}
          >
            Todas ({tasks.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-2.5 py-0.5 rounded-xs text-[11px] font-semibold ${
              filter === 'pending' ? 'y2k-bevel-sunken bg-purple-600 text-white' : 'y2k-button'
            }`}
          >
            Pendentes ({tasks.length - completedCount})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-2.5 py-0.5 rounded-xs text-[11px] font-semibold ${
              filter === 'completed' ? 'y2k-bevel-sunken bg-purple-600 text-white' : 'y2k-button'
            }`}
          >
            Concluídas ({completedCount})
          </button>
        </div>

        {/* Subject Filter */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-purple-700 font-pixel">MATÉRIA:</span>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="text-[11px] px-1.5 py-0.5 y2k-bevel-sunken bg-white text-purple-950 focus:outline-none"
          >
            <option value="all">Todas</option>
            {subjects
              .filter((s) => s !== 'all')
              .map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Add Task Dropdown Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddTask}
          className="y2k-bevel-raised bg-purple-100 p-2.5 rounded-xs flex flex-col gap-2 text-xs border border-purple-300 animate-in fade-in duration-100"
        >
          <div className="flex items-center justify-between font-pixel text-[11px] font-bold text-purple-950">
            <span>NOVA TAREFA DE ESTUDO</span>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-purple-600 hover:text-purple-950"
            >
              ✕
            </button>
          </div>

          <input
            type="text"
            required
            placeholder="Ex: Resolver 15 exercícios de Cinemática..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="px-2 py-1 y2k-bevel-sunken bg-white text-purple-950 focus:outline-none"
          />

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-purple-800 font-semibold block mb-0.5">Matéria:</label>
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full px-1.5 py-0.5 y2k-bevel-sunken bg-white text-purple-950 text-[11px]"
              />
            </div>
            <div>
              <label className="text-[10px] text-purple-800 font-semibold block mb-0.5">Prioridade:</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as 'alta' | 'média' | 'baixa')}
                className="w-full px-1.5 py-0.5 y2k-bevel-sunken bg-white text-purple-950 text-[11px]"
              >
                <option value="alta">Alta</option>
                <option value="média">Média</option>
                <option value="baixa">Baixa</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-purple-800 font-semibold block mb-0.5">Estimativa (🍅):</label>
              <input
                type="number"
                min="1"
                max="8"
                value={newPomoEst}
                onChange={(e) => setNewPomoEst(Number(e.target.value))}
                className="w-full px-1.5 py-0.5 y2k-bevel-sunken bg-white text-purple-950 text-[11px]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1 y2k-button text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-3 py-1 y2k-button font-bold text-xs bg-purple-300 text-purple-950"
            >
              Adicionar
            </button>
          </div>
        </form>
      )}

      {/* Tasks List */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-purple-400 text-xs">
            <span>Nenhuma tarefa encontrada neste filtro.</span>
          </div>
        ) : (
          filteredTasks.map((task) => {
            return (
              <div
                key={task.id}
                onClick={() => handleToggleTask(task.id)}
                className={`flex items-center justify-between p-2 rounded-xs cursor-pointer y2k-bevel-raised transition-all group ${
                  task.completed
                    ? 'bg-[#f0e8f7] opacity-75'
                    : 'bg-white hover:bg-purple-50/80'
                }`}
              >
                {/* Left: Checkbox & Title */}
                <div className="flex items-center gap-2.5 truncate flex-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleTask(task.id);
                    }}
                    className={`w-4 h-4 rounded-xs flex items-center justify-center shrink-0 border ${
                      task.completed
                        ? 'bg-purple-600 border-purple-700 text-white'
                        : 'bg-white border-purple-400 text-transparent hover:border-purple-600'
                    }`}
                  >
                    <Check size={11} strokeWidth={3} />
                  </button>

                  <div className="truncate">
                    <span
                      className={`text-xs block font-medium truncate ${
                        task.completed
                          ? 'line-through text-purple-400'
                          : 'text-purple-950'
                      }`}
                    >
                      {task.title}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] text-purple-500 font-mono mt-0.5">
                      <span>{task.subject}</span>
                      <span>·</span>
                      <span>Prazo: {task.dueDate}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Meta & Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Pomodoro count */}
                  <span
                    title={`${task.pomoEstimate} Pomodoros estimados`}
                    className="text-[10px] font-mono text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded border border-purple-200"
                  >
                    🍅 x{task.pomoEstimate}
                  </span>

                  {/* Priority Tag */}
                  <span
                    className={`text-[9px] font-pixel px-1.5 py-0.5 rounded uppercase ${
                      task.priority === 'alta'
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : task.priority === 'média'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-purple-100 text-purple-700 border border-purple-200'
                    }`}
                  >
                    {task.priority}
                  </span>

                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTask(task.id);
                    }}
                    title="Excluir Tarefa"
                    className="opacity-0 group-hover:opacity-100 p-1 text-purple-500 hover:text-rose-600 rounded transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
