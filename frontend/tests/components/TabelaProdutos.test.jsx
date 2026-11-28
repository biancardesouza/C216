import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TabelaProdutos from "../../src/components/TabelaProdutos.jsx";
import { umProduto } from "../helpers/produtos.js";

function renderizar(produtos, handlers = {}) {
  const props = { onMovimentar: vi.fn(), onEditar: vi.fn(), onExcluir: vi.fn(), ...handlers };
  render(<TabelaProdutos produtos={produtos} {...props} />);
  return props;
}

describe("TabelaProdutos", () => {
  it("mostra aviso quando não há produtos", () => {
    renderizar([]);

    expect(screen.getByText("Nenhum produto cadastrado ainda.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("lista os produtos com preço formatado e situação do estoque", () => {
    renderizar([
      umProduto({ nome: "Caneta", preco: "2.50", quantidade: 40, estoque_minimo: 10 }),
      umProduto({ nome: "Caderno", quantidade: 3, estoque_minimo: 5 }),
    ]);

    const [, linhaCaneta, linhaCaderno] = screen.getAllByRole("row");
    expect(within(linhaCaneta).getByText(/2,50/)).toBeInTheDocument();
    expect(within(linhaCaneta).getByText("OK")).toBeInTheDocument();
    expect(within(linhaCaderno).getByText("Estoque baixo")).toBeInTheDocument();
  });

  it("chama onMovimentar e onEditar com o produto da linha", async () => {
    const usuario = userEvent.setup();
    const produto = umProduto({ nome: "Caneta" });
    const { onMovimentar, onEditar } = renderizar([produto]);

    await usuario.click(screen.getByRole("button", { name: "Movimentar Caneta" }));
    await usuario.click(screen.getByRole("button", { name: "Editar Caneta" }));

    expect(onMovimentar).toHaveBeenCalledWith(produto);
    expect(onEditar).toHaveBeenCalledWith(produto);
  });

  it("só exclui depois da confirmação na própria linha", async () => {
    const usuario = userEvent.setup();
    const produto = umProduto({ nome: "Caneta" });
    const { onExcluir } = renderizar([produto]);

    await usuario.click(screen.getByRole("button", { name: "Excluir Caneta" }));
    expect(onExcluir).not.toHaveBeenCalled();
    expect(screen.getByText("Excluir?")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Sim" }));
    expect(onExcluir).toHaveBeenCalledWith(produto);
  });

  it("cancela a exclusão ao clicar em Não", async () => {
    const usuario = userEvent.setup();
    const { onExcluir } = renderizar([umProduto({ nome: "Caneta" })]);

    await usuario.click(screen.getByRole("button", { name: "Excluir Caneta" }));
    await usuario.click(screen.getByRole("button", { name: "Não" }));

    expect(onExcluir).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Excluir Caneta" })).toBeInTheDocument();
  });
});
