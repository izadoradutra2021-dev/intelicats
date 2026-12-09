import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, Plus, AlertCircle, Trash2 } from 'lucide-react';
import { ExamEvent } from '../../types';
import { playRetroClick } from '../../utils/audio';

interface CalendarAppProps {
  exams: ExamEvent[];
  onSaveExams: (exams: ExamEvent[]) => void;
}

export const CalendarApp: React.FC<CalendarAppProps> = ({ exams, onSaveExams }) => {
  const [now, setNow] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Geral');
  const [newDate, setNewDate] = useState('2026-11-20T09:00');
  const [newImportance, setNewImportance] = useState<'urgente' | 'importante' | 'normal'>('urgente');

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const calculateCountdown = (targetDateStr: string) => {
    const target = new Date(targetDateStr).getTime();
    const diff = target - now.getTime();

    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { days, hours, minutes, seconds, passed: false };
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    playRetroClick();

    const newExam: ExamEvent = {
      id: `exam-${Date.now()}`,
      title: newTitle.trim(),
      subject: newSubject,
      targetDate: newDate,
      importance: newImportance,
    };

    onSaveExams([...exams, newExam]);
    setNewTitle('');
    setShowAddModal(false);
  };

  const handleDeleteExam = (id: string) => {
    playRetroClick();
    onSaveExams(exams.filter((e) => e.id !== id));
  };

  // Mini calendar generator for current month
  const currentMonthName = now.toLocaleString('pt-BR', { month: 'long', year: 'numeric' });
  const daysInMonth = 31; // simplified October/November
  const todayDate = now.getDate();

  return (
    <div className="flex flex-col h-full gap-2.5 font-sans select-none overflow-hidden">
      {/* Top Banner */}
      <div className="flex items-center justify-between pb-1.5 border-b border-purple-200">
        <div className="flex items-center gap-2">
          <CalendarIcon size={14} className="text-purple-600" />
          <span className="font-pixel text-xs font-bold text-purple-950 uppercase">
            CONTAGEM REGRESSIVA DE PROVAS & EXAMES
          </span>
        </div>

        <button
          onClick={() => {
            playRetroClick();
            setShowAddModal(true);
          }}
          className="flex items-center gap-1 px-2.5 py-1 y2k-button text-xs font-bold"
        >
          <Plus size={12} />
          <span>+ Prova</span>
        </button>
      </div>

      <div className="flex-1 flex gap-2.5 overflow-hidden">
        {/* Left: Big Countdown Cards */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
          {exams.map((exam) => {
            const cd = calculateCountdown(exam.targetDate);
            const dateObj = new Date(exam.targetDate);
            const dateStr = dateObj.toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={exam.id}
                className="y2k-bevel-raised bg-gradient-to-br from-white to-[#fbf7ff] p-3 rounded-xs border border-purple-200 relative group"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-1 mb-2 border-b border-purple-100">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-pixel px-1.5 py-0.5 rounded uppercase ${
                        exam.importance === 'urgente'
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : 'bg-purple-100 text-purple-800 border border-purple-300'
                      }`}
                    >
                      {exam.importance}
                    </span>
                    <span className="font-bold text-xs text-purple-950">{exam.title}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-purple-600 font-mono">{dateStr}</span>
                    <button
                      onClick={() => handleDeleteExam(exam.id)}
                      title="Excluir"
                      className="opacity-0 group-hover:opacity-100 text-purple-400 hover:text-rose-600 p-0.5"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                {/* Live Countdown Display Box */}
                {cd.passed ? (
                  <div className="p-2 y2k-bevel-sunken bg-rose-50 text-rose-800 text-center font-pixel text-xs font-bold">
                    PROVA REALIZADA OU EM ANDAMENTO!
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="y2k-bevel-sunken bg-[#180b26] p-1.5 rounded-xs text-[#d8b4fe]">
                      <span className="font-retro text-2xl font-bold block leading-none">
                        {String(cd.days).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] font-mono text-purple-300 uppercase">Dias</span>
                    </div>

                    <div className="y2k-bevel-sunken bg-[#180b26] p-1.5 rounded-xs text-[#d8b4fe]">
                      <span className="font-retro text-2xl font-bold block leading-none">
                        {String(cd.hours).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] font-mono text-purple-300 uppercase">Horas</span>
                    </div>

                    <div className="y2k-bevel-sunken bg-[#180b26] p-1.5 rounded-xs text-[#d8b4fe]">
                      <span className="font-retro text-2xl font-bold block leading-none">
                        {String(cd.minutes).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] font-mono text-purple-300 uppercase">Min</span>
                    </div>

                    <div className="y2k-bevel-sunken bg-[#180b26] p-1.5 rounded-xs text-[#d8b4fe]">
                      <span className="font-retro text-2xl font-bold block leading-none text-fuchsia-300 animate-pulse">
                        {String(cd.seconds).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] font-mono text-purple-300 uppercase">Seg</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Retro Calendar Widget */}
        <div className="w-52 y2k-bevel-sunken bg-white p-2 rounded-xs flex flex-col justify-between shrink-0">
          <div>
            <div className="font-pixel text-[11px] font-bold text-center text-purple-900 capitalize pb-1.5 border-b border-purple-200">
              {currentMonthName}
            </div>

            {/* Days header */}
            <div className="grid grid-cols-7 gap-1 text-[10px] text-center font-mono font-bold text-purple-500 mt-1.5">
              <span>D</span>
              <span>S</span>
              <span>T</span>
              <span>Q</span>
              <span>Q</span>
              <span>S</span>
              <span>S</span>
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1 text-[10px] text-center font-mono mt-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={`empty-${i}`} className="text-purple-200">
                  ·
                </span>
              ))}
              {Array.from({ length: 28 }).map((_, i) => {
                const dayNum = i + 1;
                const isToday = dayNum === todayDate;
                const hasExam = dayNum === 31 || dayNum === 8 || dayNum === 15;
                return (
                  <div
                    key={dayNum}
                    className={`p-0.5 rounded-xs ${
                      isToday
                        ? 'bg-purple-600 text-white font-bold'
                        : hasExam
                        ? 'bg-purple-200 text-purple-950 font-bold border border-purple-400'
                        : 'text-purple-900 hover:bg-purple-50'
                    }`}
                  >
                    {dayNum}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-2 y2k-bevel-raised bg-purple-50 rounded-xs text-[10px] text-purple-800 leading-tight">
            <span className="font-bold block mb-0.5 font-pixel text-purple-900">💡 DICA Y2K:</span>
            Revise 1 bloco por dia até a prova para fixação no hipocampo.
          </div>
        </div>
      </div>

      {/* Add Exam Modal */}
      {showAddModal && (
        <div className="absolute inset-0 bg-purple-950/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
          <div className="y2k-window-box p-3 rounded-xs max-w-sm w-full shadow-2xl bg-[#ebdffc]">
            <div className="flex items-center justify-between pb-2 border-b border-purple-300">
              <span className="text-xs font-bold text-purple-950 font-pixel">ADICIONAR PROVA / EXAME</span>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-5 h-5 y2k-button flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddExam} className="flex flex-col gap-2 mt-2 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-0.5">Nome do Exame:</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: ENEM - 1º Dia / Prova de Cálculo"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-2 py-1 y2k-bevel-sunken bg-white text-purple-950 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-purple-900 mb-0.5">Matéria:</label>
                  <input
                    type="text"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full px-2 py-1 y2k-bevel-sunken bg-white text-purple-950"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-purple-900 mb-0.5">Prioridade:</label>
                  <select
                    value={newImportance}
                    onChange={(e) => setNewImportance(e.target.value as 'urgente' | 'importante' | 'normal')}
                    className="w-full px-2 py-1 y2k-bevel-sunken bg-white text-purple-950"
                  >
                    <option value="urgente">Urgente</option>
                    <option value="importante">Importante</option>
                    <option value="normal">Normal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-0.5">Data e Horário:</label>
                <input
                  type="datetime-local"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-2 py-1 y2k-bevel-sunken bg-white text-purple-950"
                />
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1 y2k-button text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 y2k-button font-bold text-xs bg-purple-300 text-purple-950"
                >
                  Salvar Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
