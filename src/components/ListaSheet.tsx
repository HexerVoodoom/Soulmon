import { useState } from 'react';
import { CheckRow, Field, sm2Button, sm2Hint } from './form/FormKit';
import { Capa } from './CadernoCapa';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';
import {
  addLista, clearLista, LISTA_MAX_ITEMS, LISTA_MAX_NAME, newListaId, removeLista, renameLista, toggleLista, type ListaItem,
} from '../utils/listaCompras';

/**
 * LISTA (D-134), no mesmo caderno da Agenda (capa de couro + papel, dono 14/12/2026): a lista de compras que a 3ª aba do widget mostra. Só NOME: sem categoria, horário nem opção extra. Adiciona, edita,
 * marca (risca), remove e limpa tudo (com confirmação), mesmo com itens já salvos. Quem grava é o pai.
 */
export function ListaSheet({ language, lista, onChange, onClose }: {
  language: Language;
  lista: ListaItem[];
  onChange: (f: (l: ListaItem[]) => ListaItem[]) => void;
  onClose: () => void;
}) {
  const [novo, setNovo] = useState('');
  const [editando, setEditando] = useState<{ id: string; name: string } | null>(null);
  const [limpando, setLimpando] = useState(false);
  const cheia = lista.length >= LISTA_MAX_ITEMS;
  const podeAdicionar = !cheia && novo.trim().length > 0;
  const adicionar = () => {
    if (!podeAdicionar) return;
    const nome = novo;
    onChange(l => addLista(l, nome, newListaId(Date.now(), l.length)));
    setNovo('');
  };
  const salvarEdicao = () => {
    if (!editando) return;
    const { id, name } = editando;
    if (name.trim()) onChange(l => renameLista(l, id, name));
    setEditando(null);
  };
  return (
    <Capa title={tx('Lista', 'List')} onClose={onClose} language={language} dismissOnBackdrop={false} zIndex={130}
      info={{ label: tx('Lista', 'List'), content: tx('Itens só com nome. Marque no jogo ou no widget (aba List): marcar risca o item, e dá para desmarcar.', 'Items with a name only. Check them in the game or in the widget (List tab): checking strikes the item through, and you can uncheck it.') }}
      footer={lista.length > 0 && (limpando ? (
        <div role="group" aria-label={tx('Limpar a lista', 'Clear the list')} style={{ display: 'grid', gap: 8, width: '100%' }}>
          <p style={{ margin: 0 }}>{tx('Limpar a lista inteira?', 'Clear the whole list?')}</p>
          <button type="button" data-lista-limpar-sim onClick={() => { onChange(clearLista); setLimpando(false); }} style={sm2Button('danger')}>{tx('Limpar tudo', 'Clear all')}</button>
          <button type="button" onClick={() => setLimpando(false)} style={sm2Button('outline')}>{tx('Manter', 'Keep')}</button>
        </div>
      ) : (
        <button type="button" data-lista-limpar onClick={() => setLimpando(true)} style={{ ...sm2Button('outline'), width: '100%' }}>{tx('Limpar lista', 'Clear list')}</button>
      ))}>
      <div data-lista className="sm2-capa-rola sm2-caderno-ficha" style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
        <form onSubmit={e => { e.preventDefault(); adicionar(); }} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Field data-lista-novo aria-label={tx('Novo item', 'New item')} value={novo} maxLength={LISTA_MAX_NAME} autoComplete="off"
            placeholder={tx('ex.: leite', 'e.g. milk')} onChange={e => setNovo(e.target.value)} />
          <button type="submit" data-lista-add disabled={!podeAdicionar} style={{ ...sm2Button('primary', !podeAdicionar), flex: 'none' }}>{tx('Adicionar', 'Add')}</button>
        </form>
        {cheia && <p style={{ ...sm2Hint, margin: 0 }}>{tx('Lista cheia.', 'List full.')}</p>}
        {lista.length === 0 && <p data-lista-vazia style={{ ...sm2Hint, margin: 0 }}>{tx('Nada na lista ainda.', 'Nothing on the list yet.')}</p>}
        {lista.map(i => (
          <div key={i.id} data-lista-item={i.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {editando?.id === i.id ? (
              <>
                <Field aria-label={tx('Nome do item', 'Item name')} value={editando.name} maxLength={LISTA_MAX_NAME} autoComplete="off" autoFocus
                  onChange={e => setEditando({ id: i.id, name: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') salvarEdicao(); }} />
                <button type="button" data-lista-salvar onClick={salvarEdicao} style={{ ...sm2Button('primary'), flex: 'none' }}>{tx('Salvar', 'Save')}</button>
              </>
            ) : (
              <>
                <div style={{ flex: 1, minWidth: 0, textDecoration: i.done ? 'line-through' : undefined }}>
                  <CheckRow checked={i.done} onChange={() => onChange(l => toggleLista(l, i.id))}>{i.name}</CheckRow>
                </div>
                <button type="button" data-lista-editar={i.id} onClick={() => setEditando({ id: i.id, name: i.name })} aria-label={`${tx('Editar', 'Edit')} ${i.name}`} style={{ ...sm2Button('quiet'), flex: 'none' }}>{tx('Editar', 'Edit')}</button>
                <button type="button" data-lista-remover={i.id} onClick={() => onChange(l => removeLista(l, i.id))} aria-label={`${tx('Remover', 'Remove')} ${i.name}`} style={{ ...sm2Button('quiet'), flex: 'none' }}>{tx('Remover', 'Remove')}</button>
              </>
            )}
          </div>
        ))}
      </div>
    </Capa>
  );
}
