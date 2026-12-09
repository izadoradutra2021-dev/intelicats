import React, { useState } from 'react';
import { Layers, RotateCcw, Plus, CheckCircle, Award, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { DeckItem, Flashcard } from '../../types';
import { playRetroClick, playTimerCompleteFanfare } from '../../utils/audio';

interface FlashcardsAppProps {
  decks: DeckItem[];
  onSaveDecks: (decks: DeckItem[]) => void;
}

export const FlashcardsApp: React.FC<FlashcardsAppProps> = ({ decks, onSaveDecks }) => {
  const [activeDeckId, setActiveDeckId] = useState<string>(decks[0]?.id || '');
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0];
  const cards = activeDeck?.cards || [];
  const currentCard = cards[currentCardIndex];

  const handleFlip = () => {
    playRetroClick();
    setIsFlipped(!isFlipped);
  };

  const handleRateCard = (level: number) => {
    playRetroClick();
    if (!currentCard) return;

    // Update card level in state
    const updatedCards = cards.map((c, idx) =>
      idx === currentCardIndex ? { ...c, level } : c
    );
    const updatedDecks = decks.map((d) =>
      d.id === activeDeck.id ? { ...d, cards: updatedCards } : d
    );
    onSaveDecks(updatedDecks);

    // Advance to next card or finish
    if (currentCardIndex + 1 < cards.length) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    } else {
      setSessionCompleted(true);
      playTimerCompleteFanfare();
    }
  };

  const handleRestartDeck = () => {
    playRetroClick();
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setSessionCompleted(false);
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    playRetroClick();

    const newCard: Flashcard = {
      id: `card-${Date.now()}`,
      question: newQuestion.trim(),
      answer: newAnswer.trim(),
      level: 0,
    };

    const updatedDecks = decks.map((d) =>
      d.id === activeDeck.id ? { ...d, cards: [...d.cards, newCard] } : d
    );
    onSaveDecks(updatedDecks);
    setNewQuestion('');
    setNewAnswer('');
    setShowAddCardModal(false);
  };

  const masteredCount = cards.filter((c) => c.level === 2).length;
  const learningCount = cards.filter((c) => c.level === 1).length;
  const progressPercent = cards.length ? Math.round(((currentCardIndex) / cards.length) * 100) : 0;

  return (
    <div className="flex flex-col h-full gap-2 font-sans select-none overflow-hidden">
      {/* Top Deck Navigation Bar */}
      <div className="flex items-center justify-between pb-1.5 border-b border-purple-200">
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-[calc(100%-120px)]">
          {decks.map((deck) => {
            const isSelected = deck.id === activeDeck?.id;
            return (
              <button
                key={deck.id}
                onClick={() => {
                  playRetroClick();
                  setActiveDeckId(deck.id);
                  setCurrentCardIndex(0);
                  setIsFlipped(false);
                  setSessionCompleted(false);
                }}
                className={`px-2.5 py-1 text-xs rounded-xs font-semibold whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'y2k-bevel-sunken bg-purple-600 text-white font-bold'
                    : 'y2k-bevel-raised bg-purple-100 text-purple-900 hover:bg-purple-200'
                }`}
              >
                {deck.name}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => {
            playRetroClick();
            setShowAddCardModal(true);
          }}
          className="flex items-center gap-1 px-2.5 py-1 y2k-button text-xs font-bold shrink-0"
        >
          <Plus size={12} />
          <span>+ Carta</span>
        </button>
      </div>

      {/* Progress & Deck Status */}
      <div className="flex items-center justify-between text-xs px-1 text-purple-800">
        <div className="flex items-center gap-2">
          <span className="font-pixel text-[11px] font-bold text-purple-900">
            {activeDeck?.subject.toUpperCase()}
          </span>
          <span>·</span>
          <span>
            Carta {cards.length > 0 ? currentCardIndex + 1 : 0} de {cards.length}
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="text-emerald-700">★ Dominados: {masteredCount}</span>
          <span className="text-amber-700">● Em estudo: {learningCount}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 y2k-bevel-sunken bg-purple-100 rounded-xs overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-xs transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Interactive Card Stage */}
      <div className="flex-1 flex flex-col items-center justify-center p-2 relative">
        {sessionCompleted ? (
          /* Victory / Completed Screen */
          <div className="y2k-bevel-raised bg-[#f4ecfd] p-6 rounded-xs flex flex-col items-center text-center max-w-sm w-full shadow-lg">
            <div className="w-12 h-12 rounded-full bg-purple-200 flex items-center justify-center text-2xl mb-2">
              🎉
            </div>
            <h3 className="font-pixel text-sm font-bold text-purple-950">
              REVISÃO CONCLUÍDA!
            </h3>
            <p className="text-xs text-purple-800 mt-1">
              Você revisou todos os {cards.length} flashcards deste baralho com sucesso!
            </p>
            <div className="flex items-center gap-4 my-3 text-xs font-mono">
              <div className="p-2 bg-white rounded y2k-bevel-sunken">
                <span className="text-purple-600 block text-[10px]">Aproveitamento</span>
                <span className="font-bold text-base text-purple-950">
                  {Math.round((masteredCount / Math.max(1, cards.length)) * 100)}%
                </span>
              </div>
              <div className="p-2 bg-white rounded y2k-bevel-sunken">
                <span className="text-purple-600 block text-[10px]">Cartas Dominadas</span>
                <span className="font-bold text-base text-purple-950">{masteredCount}</span>
              </div>
            </div>
            <button
              onClick={handleRestartDeck}
              className="px-4 py-2 y2k-button font-bold text-xs flex items-center gap-1.5 mt-1"
            >
              <RotateCcw size={13} />
              <span>Estudar Novamente</span>
            </button>
          </div>
        ) : currentCard ? (
          /* Flashcard View */
          <div
            onClick={handleFlip}
            className={`w-full max-w-md h-60 y2k-bevel-raised p-6 rounded-xs flex flex-col justify-between cursor-pointer transition-all duration-200 shadow-md ${
              isFlipped
                ? 'bg-gradient-to-b from-[#fbf8ff] to-[#f0e6fc] border-purple-500'
                : 'bg-gradient-to-b from-[#ffffff] to-[#f4edfd]'
            }`}
          >
            {/* Card Header */}
            <div className="flex items-center justify-between text-[11px] text-purple-500 font-pixel">
              <span className="tracking-widest">
                {isFlipped ? 'RESPOSTA / CONCEITO' : 'PERGUNTA / PROBLEMA'}
              </span>
              <span className="text-[10px] text-purple-400 font-sans flex items-center gap-1">
                <Eye size={12} /> Clique para virar
              </span>
            </div>

            {/* Card Content */}
            <div className="flex-1 flex items-center justify-center text-center my-2 select-text">
              <p
                className={`leading-relaxed text-purple-950 font-medium ${
                  isFlipped ? 'text-sm font-sans' : 'text-base font-semibold font-sans'
                }`}
              >
                {isFlipped ? currentCard.answer : currentCard.question}
              </p>
            </div>

            {/* Card Footer Level Indicator */}
            <div className="flex items-center justify-between text-[10px] text-purple-600 font-mono pt-2 border-t border-purple-100">
              <span>Status: {currentCard.level === 2 ? 'Dominado' : currentCard.level === 1 ? 'Em Estudo' : 'Novo'}</span>
              <span>Baralho: {activeDeck.name}</span>
            </div>
          </div>
        ) : (
          <div className="text-xs text-purple-600">Nenhuma carta neste baralho.</div>
        )}
      </div>

      {/* Answer Evaluation Controls (When Flipped) */}
      {isFlipped && !sessionCompleted && (
        <div className="flex items-center justify-center gap-2 p-2 y2k-bevel-sunken bg-purple-50 rounded-xs">
          <span className="text-xs font-bold text-purple-900 font-pixel mr-2">AVALIAÇÃO:</span>
          <button
            onClick={() => handleRateCard(0)}
            className="px-3 py-1.5 y2k-button text-xs font-semibold hover:bg-rose-100 text-rose-900"
          >
            🔴 Difícil (Revisar)
          </button>
          <button
            onClick={() => handleRateCard(1)}
            className="px-3 py-1.5 y2k-button text-xs font-semibold hover:bg-amber-100 text-amber-900"
          >
            🟡 Bom (Ok)
          </button>
          <button
            onClick={() => handleRateCard(2)}
            className="px-3 py-1.5 y2k-button text-xs font-semibold hover:bg-emerald-100 text-emerald-900"
          >
            🟢 Fácil (Dominado)
          </button>
        </div>
      )}

      {/* Add New Card Modal Dialog */}
      {showAddCardModal && (
        <div className="absolute inset-0 bg-purple-950/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
          <div className="y2k-window-box p-3 rounded-xs max-w-sm w-full shadow-2xl bg-[#ebdffc]">
            <div className="flex items-center justify-between pb-2 border-b border-purple-300">
              <span className="text-xs font-bold text-purple-950 font-pixel">ADICIONAR CARTA</span>
              <button
                onClick={() => setShowAddCardModal(false)}
                className="w-5 h-5 y2k-button flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCard} className="flex flex-col gap-2 mt-2 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-0.5">
                  Pergunta / Termo:
                </label>
                <textarea
                  rows={2}
                  required
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Ex: O que é a Lei de Hooke?"
                  className="w-full p-1.5 y2k-bevel-sunken bg-white text-purple-950 focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-0.5">
                  Resposta / Explicação:
                </label>
                <textarea
                  rows={3}
                  required
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  placeholder="Ex: A força elástica é proporcional à deformação: F = k · Δx"
                  className="w-full p-1.5 y2k-bevel-sunken bg-white text-purple-950 focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCardModal(false)}
                  className="px-3 py-1 y2k-button text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 y2k-button font-bold text-xs bg-purple-300 text-purple-950"
                >
                  Salvar Carta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
