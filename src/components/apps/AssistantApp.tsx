import React, { useState } from 'react';
import { Sparkles, HelpCircle, BookOpen, Brain, Zap, RefreshCw, MessageSquare } from 'lucide-react';
import { playRetroClick } from '../../utils/audio';

interface StudyTip {
  title: string;
  technique: string;
  description: string;
  howToApply: string;
}

const STUDY_TIPS: StudyTip[] = [
  {
    title: 'Técnica de Feynman',
    technique: 'Explicação Simples',
    description: 'A melhor forma de testar se você realmente aprendeu um conteúdo é ensiná-lo a uma criança de 10 anos.',
    howToApply: 'Pegue um tópico difícil, abra o LilacNotes e explique o conceito em palavras simples sem usar jargões técnicos.',
  },
  {
    title: 'Active Recall (Evocação Ativa)',
    technique: 'Recuperação de Memória',
    description: 'Apenas reler ou grifar gera uma "ilusão de competência". O cérebro só fortalece sinapses quando é forçado a lembrar.',
    howToApply: 'Use o aplicativo FlashDeck Y2K: leia a pergunta, tente responder em voz alta antes de virar a carta.',
  },
  {
    title: 'Pomodoro + Pausa Difusa',
    technique: 'Alternância de Modos Mentais',
    description: 'Após 25 minutos em modo focado intenso, seu cérebro precisa de 5 minutos no modo difuso para consolidar a informação.',
    howToApply: 'Durante os 5 minutos de pausa do PomoTime, levante, beba água e não mexa em redes sociais!',
  },
  {
    title: 'Prática Intercalada (Interleaving)',
    technique: 'Variabilidade de Tópicos',
    description: 'Estudar matérias diferentes em blocos de 50 minutos melhora a retenção em 40% em relação a passar 4 horas na mesma matéria.',
    howToApply: 'Alterne entre um bloco de Exatas (Física/Matemática) e um bloco de Humanas (História/Biologia).',
  },
  {
    title: 'Regra dos 5 Minutos contra Procrastinação',
    technique: 'Superando a Inércia',
    description: 'A parte mais difícil do estudo é sempre o primeiro passo. Depois de 5 minutos, a inércia joga a seu favor.',
    howToApply: 'Diga a si mesmo: "Vou sentar e estudar apenas 5 minutos no PomoTime". Se quiser parar depois, pode. (Quase nunca paramos!).',
  },
];

export const AssistantApp: React.FC = () => {
  const [activeTipIndex, setActiveTipIndex] = useState(0);
  const [userQuestion, setUserQuestion] = useState('');
  const [assistantReply, setAssistantReply] = useState<string | null>(null);

  const currentTip = STUDY_TIPS[activeTipIndex];

  const handleNextTip = () => {
    playRetroClick();
    setActiveTipIndex((prev) => (prev + 1) % STUDY_TIPS.length);
  };

  const handleAskQuick = (topic: string) => {
    playRetroClick();
    if (topic === 'foco') {
      setAssistantReply(
        'Para manter o foco total: feche abas desnecessárias, coloque o Lo-Fi Player em "Rain on Y2K Glass" e ative um Pomodoro de 25 minutos. Se um pensamento aleatório surgir, anote-o no LilacNotes como "distração para ver depois".'
      );
    } else if (topic === 'ansiedade') {
      setAssistantReply(
        'Ansiedade de prova é normal! Faça 4 respirações profundas (inspire 4s, segure 4s, expire 6s). Lembre-se: sua rotina diária nos flashcards e blocos de estudo é o que constrói a sua nota.'
      );
    } else if (topic === 'memorizacao') {
      setAssistantReply(
        'Para memorizar termos difíceis: crie mnemônicos engraçados ou imagens mentais absurdas no FlashDeck. O cérebro retém com mais facilidade imagens que causam emoção ou humor!'
      );
    }
  };

  return (
    <div className="flex flex-col h-full gap-2.5 font-sans select-none overflow-y-auto pr-1">
      {/* Clippy / Retro Mascot Banner */}
      <div className="y2k-bevel-raised bg-gradient-to-r from-purple-100 via-purple-200 to-fuchsia-100 p-3 rounded-xs flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-purple-300 flex items-center justify-center text-3xl shadow-sm border border-purple-400 shrink-0">
          👾
        </div>
        <div>
          <span className="font-pixel text-xs font-bold text-purple-950 block">
            LILAC STUDY BUDDY Y2K
          </span>
          <span className="text-[11px] text-purple-800">
            Seu assistente virtual retrô para técnicas de neurociência e alta produtividade!
          </span>
        </div>
      </div>

      {/* Featured Study Technique Card */}
      <div className="y2k-bevel-raised bg-white p-3 rounded-xs border border-purple-200 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-1.5 border-b border-purple-100">
          <div className="flex items-center gap-2">
            <Brain size={14} className="text-purple-600" />
            <span className="font-pixel text-xs font-bold text-purple-950">
              {currentTip.title.toUpperCase()}
            </span>
          </div>
          <span className="text-[10px] font-mono text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
            {currentTip.technique}
          </span>
        </div>

        <p className="text-xs text-purple-900 mt-2 leading-relaxed">
          {currentTip.description}
        </p>

        <div className="mt-2.5 p-2 y2k-bevel-sunken bg-[#faf7ff] rounded-xs border border-purple-100">
          <span className="text-[10px] font-pixel font-bold text-purple-700 block mb-0.5">
            COMO APLICAR NO LILACOS:
          </span>
          <p className="text-[11px] text-purple-950 leading-snug">
            {currentTip.howToApply}
          </p>
        </div>

        <div className="flex justify-between items-center mt-3 pt-1 border-t border-purple-100">
          <span className="text-[10px] text-purple-500 font-mono">
            Dica {activeTipIndex + 1} de {STUDY_TIPS.length}
          </span>
          <button
            onClick={handleNextTip}
            className="flex items-center gap-1.5 px-3 py-1 y2k-button text-xs font-bold"
          >
            <RefreshCw size={11} />
            <span>Próxima Técnica</span>
          </button>
        </div>
      </div>

      {/* Quick Questions & Advice */}
      <div className="y2k-bevel-raised bg-[#ebdffc] p-3 rounded-xs flex flex-col gap-2">
        <div className="flex items-center gap-1.5 font-pixel text-xs font-bold text-purple-950 pb-1 border-b border-purple-300">
          <MessageSquare size={13} className="text-purple-700" />
          <span>PERGUNTAS FREQUENTES DE ESTUDO</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => handleAskQuick('foco')}
            className="px-2.5 py-1 y2k-button text-xs font-semibold"
          >
            Como combater distrações?
          </button>
          <button
            onClick={() => handleAskQuick('memorizacao')}
            className="px-2.5 py-1 y2k-button text-xs font-semibold"
          >
            Como memorizar fórmulas?
          </button>
          <button
            onClick={() => handleAskQuick('ansiedade')}
            className="px-2.5 py-1 y2k-button text-xs font-semibold"
          >
            Lidando com ansiedade pré-prova
          </button>
        </div>

        {assistantReply && (
          <div className="p-2.5 y2k-bevel-sunken bg-white rounded-xs text-xs text-purple-950 leading-relaxed border border-purple-200 mt-1">
            <span className="font-pixel text-[10px] font-bold text-purple-700 block mb-1">
              RESPOSTA DO LILAC BUDDY:
            </span>
            <p>{assistantReply}</p>
          </div>
        )}
      </div>
    </div>
  );
};
