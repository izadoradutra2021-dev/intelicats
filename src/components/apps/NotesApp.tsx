import React, { useState } from 'react';
import { Plus, Trash2, Download, Copy, Eye, Edit3, Columns, FileText, Check, Tag } from 'lucide-react';
import { NoteItem } from '../../types';
import { playRetroClick } from '../../utils/audio';

interface NotesAppProps {
  notes: NoteItem[];
  onSaveNotes: (notes: NoteItem[]) => void;
}

export const NotesApp: React.FC<NotesAppProps> = ({ notes, onSaveNotes }) => {
  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || '');
  const [viewMode, setViewMode] = useState<'edit' | 'preview' | 'split'>('split');
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const handleContentChange = (newContent: string) => {
    if (!activeNote) return;
    const updated = notes.map((n) =>
      n.id === activeNote.id
        ? {
            ...n,
            content: newContent,
            updatedAt: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
          }
        : n
    );
    onSaveNotes(updated);
  };

  const handleTitleChange = (newTitle: string) => {
    if (!activeNote) return;
    const updated = notes.map((n) =>
      n.id === activeNote.id
        ? {
            ...n,
            title: newTitle,
            updatedAt: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
          }
        : n
    );
    onSaveNotes(updated);
  };

  const handleCreateNote = () => {
    playRetroClick();
    const newNote: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'Novo_Resumo.txt',
      subject: 'Geral',
      updatedAt: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
      content: `# Novo Resumo de Estudos

Escreva aqui suas anotações, fórmulas ou resumos importantes!
- Ponto importante 1
- Ponto importante 2
`,
    };
    const updated = [newNote, ...notes];
    onSaveNotes(updated);
    setActiveNoteId(newNote.id);
  };

  const handleDeleteNote = (id: string) => {
    playRetroClick();
    if (notes.length <= 1) return;
    const filtered = notes.filter((n) => n.id !== id);
    onSaveNotes(filtered);
    if (activeNoteId === id) {
      setActiveNoteId(filtered[0]?.id || '');
    }
  };

  const handleCopy = () => {
    playRetroClick();
    if (activeNote) {
      navigator.clipboard.writeText(activeNote.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    playRetroClick();
    if (!activeNote) return;
    const blob = new Blob([activeNote.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeNote.title.endsWith('.txt') || activeNote.title.endsWith('.md')
      ? activeNote.title
      : `${activeNote.title}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const insertTemplate = (templateType: 'cornell' | 'formula') => {
    playRetroClick();
    if (!activeNote) return;
    let template = '';
    if (templateType === 'cornell') {
      template = `\n\n### Método Cornell
| Tópicos / Palavras-chave | Notas de Aula / Explicações |
| :--- | :--- |
| Conceito Central | Explicação detalhada com suas próprias palavras |
| Fórmula / Exceção | Quando aplicar e exemplo prático |

**Resumo Final:** Síntese em 2 frases do que foi aprendido.
`;
    } else {
      template = `\n\n### Quadro de Fórmulas
> **Fórmula:** [Variável] = [Equação]
- Onde:
  - *x*: descrição e unidade (SI)
  - *y*: descrição e unidade (SI)
`;
    }
    handleContentChange(activeNote.content + template);
  };

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const wordCount = activeNote?.content.trim() ? activeNote.content.trim().split(/\s+/).length : 0;
  const lineCount = activeNote?.content ? activeNote.content.split('\n').length : 0;

  return (
    <div className="flex h-full gap-2 font-sans select-none overflow-hidden">
      {/* Sidebar: Notes List */}
      <div className="w-56 flex flex-col y2k-bevel-raised bg-[#ebdffc] p-2 rounded-xs shrink-0">
        <div className="flex items-center justify-between pb-1.5 border-b border-purple-300">
          <span className="text-xs font-bold text-purple-950 font-pixel">ARQUIVOS</span>
          <button
            onClick={handleCreateNote}
            className="flex items-center gap-1 px-2 py-0.5 y2k-button text-[11px] font-bold"
            title="Nova Nota"
          >
            <Plus size={12} />
            <span>Novo</span>
          </button>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Buscar notas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="mt-1.5 px-2 py-1 y2k-bevel-sunken bg-white text-xs text-purple-950 placeholder-purple-400 focus:outline-none"
        />

        {/* Note List */}
        <div className="flex-1 overflow-y-auto mt-2 space-y-1 pr-0.5">
          {filteredNotes.map((note) => {
            const isSelected = note.id === activeNote?.id;
            return (
              <div
                key={note.id}
                onClick={() => {
                  playRetroClick();
                  setActiveNoteId(note.id);
                }}
                className={`flex items-start justify-between p-1.5 rounded-xs cursor-pointer text-xs group ${
                  isSelected
                    ? 'y2k-bevel-sunken bg-purple-600 text-white font-medium'
                    : 'hover:bg-purple-200/80 text-purple-950'
                }`}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <FileText size={13} className={isSelected ? 'text-purple-200' : 'text-purple-600'} />
                  <div className="truncate">
                    <div className="truncate font-mono text-[11px]">{note.title}</div>
                    <div className={`text-[10px] ${isSelected ? 'text-purple-200' : 'text-purple-500'}`}>
                      {note.subject} · {note.updatedAt.split(' ')[0]}
                    </div>
                  </div>
                </div>

                {notes.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNote(note.id);
                    }}
                    title="Excluir"
                    className={`opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-rose-500 hover:text-white ${
                      isSelected ? 'text-purple-200' : 'text-purple-700'
                    }`}
                  >
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Editor & Preview Area */}
      <div className="flex-1 flex flex-col y2k-bevel-sunken bg-white p-2 rounded-xs overflow-hidden">
        {activeNote ? (
          <>
            {/* Top Editor Toolbar */}
            <div className="flex flex-wrap items-center justify-between pb-2 border-b border-purple-200 gap-2">
              {/* Editable Title */}
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <FileText size={14} className="text-purple-600" />
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="font-mono font-bold text-xs text-purple-950 border-b border-transparent hover:border-purple-300 focus:border-purple-600 focus:outline-none px-1 py-0.5 bg-transparent w-full"
                />
              </div>

              {/* View Modes & Action Buttons */}
              <div className="flex items-center gap-1">
                {/* Templates Dropdown Buttons */}
                <button
                  onClick={() => insertTemplate('cornell')}
                  className="px-2 py-0.5 y2k-button text-[10px]"
                  title="Inserir Modelo Cornell"
                >
                  + Cornell
                </button>
                <button
                  onClick={() => insertTemplate('formula')}
                  className="px-2 py-0.5 y2k-button text-[10px]"
                  title="Inserir Box de Fórmulas"
                >
                  + Fórmulas
                </button>

                <div className="h-4 w-[1px] bg-purple-300 mx-1" />

                {/* Split / Edit / Preview */}
                <div className="flex items-center y2k-bevel-raised bg-purple-100 p-0.5 rounded-xs">
                  <button
                    onClick={() => setViewMode('edit')}
                    title="Somente Edição"
                    className={`p-1 rounded-xs ${viewMode === 'edit' ? 'bg-purple-600 text-white' : 'text-purple-800'}`}
                  >
                    <Edit3 size={12} />
                  </button>
                  <button
                    onClick={() => setViewMode('split')}
                    title="Visão Dividida"
                    className={`p-1 rounded-xs ${viewMode === 'split' ? 'bg-purple-600 text-white' : 'text-purple-800'}`}
                  >
                    <Columns size={12} />
                  </button>
                  <button
                    onClick={() => setViewMode('preview')}
                    title="Somente Visualização"
                    className={`p-1 rounded-xs ${viewMode === 'preview' ? 'bg-purple-600 text-white' : 'text-purple-800'}`}
                  >
                    <Eye size={12} />
                  </button>
                </div>

                <button
                  onClick={handleCopy}
                  title="Copiar Texto"
                  className="p-1 y2k-button rounded-xs text-purple-900"
                >
                  {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                </button>

                <button
                  onClick={handleDownload}
                  title="Baixar Arquivo .txt / .md"
                  className="p-1 y2k-button rounded-xs text-purple-900"
                >
                  <Download size={12} />
                </button>
              </div>
            </div>

            {/* Editor & Preview Panes */}
            <div className="flex-1 flex overflow-hidden gap-2 pt-2">
              {/* Textarea Editor */}
              {(viewMode === 'edit' || viewMode === 'split') && (
                <div className="flex-1 flex flex-col h-full overflow-hidden">
                  <textarea
                    value={activeNote.content}
                    onChange={(e) => handleContentChange(e.target.value)}
                    placeholder="Digite suas anotações aqui..."
                    className="flex-1 w-full p-2.5 font-mono text-xs text-purple-950 bg-[#faf7ff] y2k-bevel-sunken focus:outline-none resize-none leading-relaxed select-text"
                  />
                </div>
              )}

              {/* Preview Pane */}
              {(viewMode === 'preview' || viewMode === 'split') && (
                <div className="flex-1 h-full overflow-y-auto p-3 y2k-bevel-sunken bg-white text-xs text-purple-950 prose prose-purple max-w-none leading-relaxed select-text">
                  <div className="font-pixel text-[10px] text-purple-500 uppercase tracking-widest pb-1 border-b border-purple-100 mb-2">
                    Visualização Formatada
                  </div>
                  {/* Clean Markdown styled rendering */}
                  <div className="space-y-2">
                    {activeNote.content.split('\n\n').map((block, i) => {
                      if (block.startsWith('# ')) {
                        return (
                          <h1 key={i} className="text-base font-bold text-purple-950 border-b border-purple-200 pb-1 mt-2">
                            {block.replace('# ', '')}
                          </h1>
                        );
                      }
                      if (block.startsWith('## ')) {
                        return (
                          <h2 key={i} className="text-sm font-bold text-purple-900 mt-2">
                            {block.replace('## ', '')}
                          </h2>
                        );
                      }
                      if (block.startsWith('### ')) {
                        return (
                          <h3 key={i} className="text-xs font-bold text-purple-800 mt-1">
                            {block.replace('### ', '')}
                          </h3>
                        );
                      }
                      if (block.startsWith('> ')) {
                        return (
                          <blockquote key={i} className="pl-2 border-l-2 border-purple-400 bg-purple-50 py-1 px-2 italic text-purple-900 rounded-r text-[11px]">
                            {block.replace('> ', '')}
                          </blockquote>
                        );
                      }
                      if (block.includes('\n- ') || block.startsWith('- ')) {
                        const items = block.split('\n').filter((l) => l.trim().startsWith('- '));
                        return (
                          <ul key={i} className="list-disc list-inside space-y-0.5 text-xs text-purple-900">
                            {items.map((it, idx) => (
                              <li key={idx}>{it.replace('- ', '')}</li>
                            ))}
                          </ul>
                        );
                      }
                      return (
                        <p key={i} className="text-xs text-purple-950 whitespace-pre-wrap">
                          {block}
                        </p>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Meta Stats */}
            <div className="flex items-center justify-between pt-1.5 text-[10px] text-purple-700 font-mono border-t border-purple-200 mt-1">
              <div className="flex items-center gap-3">
                <span>Linhas: {lineCount}</span>
                <span>Palavras: {wordCount}</span>
                <span>Caracteres: {activeNote.content.length}</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Salvo localmente</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-purple-400">
            <FileText size={32} />
            <span className="mt-2 text-xs">Nenhuma nota selecionada</span>
          </div>
        )}
      </div>
    </div>
  );
};
