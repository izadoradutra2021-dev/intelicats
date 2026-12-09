import { NoteItem, DeckItem, TaskItem, ExamEvent } from '../types';

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Biologia - Mitose vs Meiose.txt',
    subject: 'Biologia',
    updatedAt: '2026-10-25 09:30',
    content: `# Mitose vs. Meiose (Resumo Y2K)

## 1. Mitose (Células Somáticas)
- **Função:** Regeneração de tecidos, crescimento e reprodução assexuada.
- **Resultado:** 1 célula-mãe (2n) forma 2 células-filhas idênticas (2n).
- **Fases:** Prófase -> Metáfase -> Anáfase -> Telófase (Macete: "Pro-Meta-Ana-Telefonar").
- **Ponto-chave:** Cromátides-irmãs se separam na Anáfase.

## 2. Meiose (Células Germinativas / Gametas)
- **Função:** Formação de gametas (óvulos/espermatozoides) e esporos.
- **Resultado:** 1 célula (2n) gera 4 células haploides (n) geneticamente diferentes.
- **Crossing-over (Permutação):** Ocorre na Prófase I (Paquíteno) e gera variabilidade genética!

> Dica de Prova: Mitose mantém o número de cromossomos; Meiose reduz pela metade!`,
  },
  {
    id: 'note-2',
    title: 'Física - Leis da Termodinâmica.txt',
    subject: 'Física',
    updatedAt: '2026-10-24 16:15',
    content: `# Resumo Rápido: Leis da Termodinâmica

### Lei Zero: Equilíbrio Térmico
- Se o corpo A está em equilíbrio térmico com B, e B com C, então A está em equilíbrio com C.

### 1ª Lei: Conservação de Energia
- ΔU = Q - W
  - ΔU = Variação de energia interna
  - Q = Calor trocado com o meio (+ se recebe, - se cede)
  - W = Trabalho realizado pelo gás (+ se expande, - se comprime)

### 2ª Lei: Entropia e Rendimento
- O calor não pode fluir espontaneamente de um corpo frio para um corpo quente.
- Nenhuma máquina térmica operando em ciclos pode ter 100% de rendimento (Teorema de Carnot).`,
  },
  {
    id: 'note-3',
    title: 'Literatura - Romantismo no Brasil.txt',
    subject: 'Literatura',
    updatedAt: '2026-10-23 11:20',
    content: `# Romantismo Brasileiro (Fases e Características)

1. **1ª Geração (Nacionalista / Indianista):**
   - Autores: Gonçalves Dias ("Canção do Exílio"), José de Alencar ("Iracema", "O Guarani").
   - Foco: O indígena como herói nacional, exaltação da natureza tropical.

2. **2ª Geração (Ultra-Romântica / Mal do Século / Byroniana):**
   - Autores: Álvares de Azevedo ("Noite na Taverna"), Casimiro de Abreu.
   - Foco: Melancolia profunda, pessimismo, escapismo na morte e no sonho.

3. **3ª Geração (Condoreira / Social / Abolicionista):**
   - Autor: Castro Alves ("O Navio Negreiro").
   - Foco: Luta social, liberdade, abolição da escravatura.`,
  },
];

export const INITIAL_DECKS: DeckItem[] = [
  {
    id: 'deck-bio',
    name: 'Biologia Celular & Genética',
    subject: 'Biologia',
    description: 'Conceitos fundamentais de organelas, DNA e divisão celular.',
    cards: [
      {
        id: 'c1',
        question: 'Qual organela celular é responsável pela respiração celular e produção de ATP?',
        answer: 'Mitocôndria.',
        level: 1,
      },
      {
        id: 'c2',
        question: 'Onde ocorre o crossing-over durante a divisão celular?',
        answer: 'Na Prófase I da Meiose (subfase paquíteno).',
        level: 2,
      },
      {
        id: 'c3',
        question: 'Qual a principal função do Retículo Endoplasmático Rugoso (Granular)?',
        answer: 'Síntese de proteínas associada aos ribossomos aderidos em sua membrana.',
        level: 0,
      },
      {
        id: 'c4',
        question: 'Qual a base nitrogenada exclusiva do RNA que substitui a Timina?',
        answer: 'Uracila (U).',
        level: 2,
      },
      {
        id: 'c5',
        question: 'Qual a diferença entre genótipo e fenótipo?',
        answer: 'Genótipo é a constituição genética (genes); Fenótipo são as características observáveis influenciadas pelo ambiente.',
        level: 1,
      },
    ],
  },
  {
    id: 'deck-eng',
    name: 'English Idioms & Academic Words',
    subject: 'Inglês',
    description: 'Expressões idiomáticas e vocabulário frequente em exames.',
    cards: [
      {
        id: 'ce1',
        question: 'What does the idiom "hit the books" mean?',
        answer: 'To begin studying intensely or prepare for an exam.',
        level: 2,
      },
      {
        id: 'ce2',
        question: 'Define the academic term "Substantiate".',
        answer: 'To provide evidence to support or prove the truth of something.',
        level: 1,
      },
      {
        id: 'ce3',
        question: 'What does "burn the midnight oil" mean?',
        answer: 'To stay up very late working or studying.',
        level: 2,
      },
      {
        id: 'ce4',
        question: 'What is the synonym of "Ubiquitous"?',
        answer: 'Omnipresent / present, appearing, or found everywhere.',
        level: 0,
      },
    ],
  },
  {
    id: 'deck-mat',
    name: 'Fórmulas Essenciais de Matemática',
    subject: 'Matemática',
    description: 'Trigonometria, geometria plana e progressões.',
    cards: [
      {
        id: 'cm1',
        question: 'Qual a fórmula da área do triângulo equilátero de lado L?',
        answer: 'Área = (L² · √3) / 4',
        level: 1,
      },
      {
        id: 'cm2',
        question: 'Qual a relação fundamental da trigonometria?',
        answer: 'sen²(x) + cos²(x) = 1',
        level: 2,
      },
      {
        id: 'cm3',
        question: 'Qual a fórmula da soma dos termos de uma P.A. finita?',
        answer: 'S_n = [(a₁ + a_n) · n] / 2',
        level: 1,
      },
    ],
  },
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 't-1',
    title: 'Resolver 20 questões de Genética (Mendel)',
    subject: 'Biologia',
    priority: 'alta',
    completed: false,
    pomoEstimate: 3,
    dueDate: 'Hoje',
  },
  {
    id: 't-2',
    title: 'Escrever introdução da redação tema Meio Ambiente',
    subject: 'Redação',
    priority: 'alta',
    completed: true,
    pomoEstimate: 2,
    dueDate: 'Hoje',
  },
  {
    id: 't-3',
    title: 'Revisar flashcards de Termodinâmica',
    subject: 'Física',
    priority: 'média',
    completed: false,
    pomoEstimate: 1,
    dueDate: 'Amanhã',
  },
  {
    id: 't-4',
    title: 'Ler capítulo 4 de Literatura (Romantismo)',
    subject: 'Literatura',
    priority: 'baixa',
    completed: false,
    pomoEstimate: 2,
    dueDate: 'Em 2 dias',
  },
];

export const INITIAL_EXAMS: ExamEvent[] = [
  {
    id: 'ex-1',
    title: 'Simulado Geral - Humanas & Natureza',
    subject: 'Simulado',
    targetDate: '2026-10-31T08:00:00',
    importance: 'urgente',
  },
  {
    id: 'ex-2',
    title: 'Prova de Redação Nota 1000',
    subject: 'Português',
    targetDate: '2026-11-08T13:00:00',
    importance: 'urgente',
  },
  {
    id: 'ex-3',
    title: 'Avaliação Trimestral de Física e Química',
    subject: 'Exatas',
    targetDate: '2026-11-15T09:00:00',
    importance: 'importante',
  },
];
