import { useState } from "react";
import { formatarMoeda } from "../utils/estoque.js";

function SituacaoEstoque({ produto }) {
  if (produto.estoque_baixo) {
    return (
      <span className="whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
        Estoque baixo
      </span>
    );
  }
  return (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
      OK
    </span>
  );
}

// No celular os botões ficam empilhados e maiores, mais fáceis de tocar.
const BOTAO = "rounded-md px-3 py-1.5 text-xs font-medium sm:px-2 sm:py-1";

// Colunas escondidas em telas pequenas; o essencial continua sempre visível.
const SO_SM = "hidden sm:table-cell";
const SO_LG = "hidden lg:table-cell";

function Acoes({ produto, onMovimentar, onEditar, onExcluir }) {
  // A exclusão pede confirmação na própria linha, sem janelas do navegador.
  const [confirmando, setConfirmando] = useState(false);

  if (confirmando) {
    return (
      <div className="flex flex-wrap items-center justify-end gap-1">
        <span className="self-center text-xs text-slate-600">Excluir?</span>
        <button
          type="button"
          onClick={() => {
            setConfirmando(false);
            onExcluir(produto);
          }}
          className={`${BOTAO} bg-red-600 text-white hover:bg-red-700`}
        >
          Sim
        </button>
        <button
          type="button"
          onClick={() => setConfirmando(false)}
          className={`${BOTAO} border border-slate-300 hover:bg-slate-50`}
        >
          Não
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-stretch gap-1 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={() => onMovimentar(produto)}
        aria-label={`Movimentar ${produto.nome}`}
        className={`${BOTAO} bg-slate-800 text-white hover:bg-slate-700`}
      >
        Movimentar
      </button>
      <button
        type="button"
        onClick={() => onEditar(produto)}
        aria-label={`Editar ${produto.nome}`}
        className={`${BOTAO} border border-slate-300 hover:bg-slate-50`}
      >
        Editar
      </button>
      <button
        type="button"
        onClick={() => setConfirmando(true)}
        aria-label={`Excluir ${produto.nome}`}
        className={`${BOTAO} border border-red-200 text-red-700 hover:bg-red-50`}
      >
        Excluir
      </button>
    </div>
  );
}

export default function TabelaProdutos({ produtos, onMovimentar, onEditar, onExcluir }) {
  if (produtos.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        Nenhum produto cadastrado ainda.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className={`px-4 py-3 ${SO_LG}`}>SKU</th>
            <th className="px-3 py-3 sm:px-4">Produto</th>
            <th className={`px-4 py-3 ${SO_LG}`}>Categoria</th>
            <th className={`px-4 py-3 text-right ${SO_SM}`}>Preço</th>
            <th className="px-3 py-3 text-right sm:px-4">Qtd.</th>
            <th className={`px-4 py-3 text-right ${SO_SM}`}>Mín.</th>
            <th className={`px-4 py-3 ${SO_SM}`}>Situação</th>
            <th className="px-3 py-3 text-right sm:px-4">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {produtos.map((produto) => (
            <tr key={produto.id} className={produto.estoque_baixo ? "bg-amber-50/60" : undefined}>
              <td className={`px-4 py-3 font-mono text-xs ${SO_LG}`}>{produto.sku}</td>
              <td className="px-3 py-3 sm:px-4">
                <span className="font-medium break-words">{produto.nome}</span>
                {/* Em telas pequenas, SKU e categoria aparecem abaixo do nome. */}
                <span className="block text-xs text-slate-500 lg:hidden">
                  <span className="font-mono">{produto.sku}</span>
                  <span className="block">{produto.categoria}</span>
                </span>
              </td>
              <td className={`px-4 py-3 text-slate-600 ${SO_LG}`}>{produto.categoria}</td>
              <td className={`px-4 py-3 text-right whitespace-nowrap ${SO_SM}`}>
                {formatarMoeda(produto.preco)}
              </td>
              <td className="px-3 py-3 text-right font-semibold sm:px-4">
                {produto.quantidade}
                {/* Sem a coluna Situação no celular, o alerta aparece junto da quantidade. */}
                {produto.estoque_baixo && (
                  <span className="block text-xs font-medium text-amber-700 sm:hidden">baixo</span>
                )}
              </td>
              <td className={`px-4 py-3 text-right text-slate-500 ${SO_SM}`}>
                {produto.estoque_minimo}
              </td>
              <td className={`px-4 py-3 ${SO_SM}`}>
                <SituacaoEstoque produto={produto} />
              </td>
              <td className="px-3 py-3 sm:px-4">
                <Acoes
                  produto={produto}
                  onMovimentar={onMovimentar}
                  onEditar={onEditar}
                  onExcluir={onExcluir}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
