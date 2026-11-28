import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/App.jsx";
import { umProduto } from "../helpers/produtos.js";

// A camada HTTP é substituída: aqui testamos a tela, não a API.
vi.mock("../../src/services/produtos.js", () => ({
  listarProdutos: vi.fn(),
  criarProduto: vi.fn(),
  atualizarProduto: vi.fn(),
  excluirProduto: vi.fn(),
  listarMovimentacoes: vi.fn(),
  registrarMovimentacao: vi.fn(),
}));

const api = await import("../../src/services/produtos.js");

beforeEach(() => {
  vi.resetAllMocks();
  api.listarMovimentacoes.mockResolvedValue([]);
});

describe("App", () => {
  it("mostra carregando e depois o resumo e a tabela", async () => {
    api.listarProdutos.mockResolvedValue([
      umProduto({ nome: "Caneta", preco: "2.50", quantidade: 10, estoque_minimo: 2 }),
      umProduto({ nome: "Caderno", preco: "20.00", quantidade: 1, estoque_minimo: 5 }),
    ]);
    render(<App />);

    expect(screen.getByText("Carregando produtos...")).toBeInTheDocument();
    expect(await screen.findByText("Caneta")).toBeInTheDocument();

    const resumo = screen.getByRole("region", { name: "Resumo do estoque" });
    expect(within(resumo).getByText("Produtos").nextSibling).toHaveTextContent("2");
    expect(within(resumo).getByText("Estoque baixo").nextSibling).toHaveTextContent("1");
    expect(within(resumo).getByText(/45,00/)).toBeInTheDocument();
  });

  it("mostra o erro e permite tentar novamente", async () => {
    const usuario = userEvent.setup();
    api.listarProdutos
      .mockRejectedValueOnce(new Error("Não foi possível conectar à API."))
      .mockResolvedValueOnce([umProduto({ nome: "Caneta" })]);
    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível conectar");
    await usuario.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByText("Caneta")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("cadastra um produto e atualiza a lista", async () => {
    const usuario = userEvent.setup();
    api.listarProdutos
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([umProduto({ nome: "Caneta azul" })]);
    api.criarProduto.mockResolvedValue({});
    render(<App />);
    await screen.findByText("Nenhum produto cadastrado ainda.");

    await usuario.click(screen.getByRole("button", { name: "Novo produto" }));
    await usuario.type(screen.getByLabelText("SKU"), "CAN-001");
    await usuario.type(screen.getByLabelText("Nome"), "Caneta azul");
    await usuario.type(screen.getByLabelText("Categoria"), "Papelaria");
    await usuario.type(screen.getByLabelText("Preço (R$)"), "2,50");
    await usuario.click(screen.getByRole("button", { name: "Cadastrar produto" }));

    expect(await screen.findByText("Produto cadastrado.")).toBeInTheDocument();
    expect(screen.getByText("Caneta azul")).toBeInTheDocument();
    expect(screen.queryByRole("form", { name: "Novo produto" })).not.toBeInTheDocument();
    expect(api.criarProduto).toHaveBeenCalledOnce();
  });

  it("mostra o erro da API ao excluir produto com estoque", async () => {
    const usuario = userEvent.setup();
    api.listarProdutos.mockResolvedValue([umProduto({ nome: "Caneta", quantidade: 40 })]);
    api.excluirProduto.mockRejectedValue(
      new Error("O produto ainda tem 40 unidade(s) em estoque."),
    );
    render(<App />);

    await usuario.click(await screen.findByRole("button", { name: "Excluir Caneta" }));
    await usuario.click(screen.getByRole("button", { name: "Sim" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("40 unidade(s)");
    expect(screen.getByText("Caneta")).toBeInTheDocument();
  });

  it("registra uma saída, atualiza o saldo e mostra no histórico", async () => {
    const usuario = userEvent.setup();
    api.listarProdutos
      .mockResolvedValueOnce([umProduto({ id: 1, nome: "Caneta", quantidade: 10 })])
      .mockResolvedValueOnce([umProduto({ id: 1, nome: "Caneta", quantidade: 6 })]);
    api.registrarMovimentacao.mockResolvedValue({});
    api.listarMovimentacoes.mockResolvedValueOnce([]).mockResolvedValueOnce([
      {
        id: 1,
        produto_id: 1,
        tipo: "saida",
        quantidade: 4,
        observacao: "Venda",
        criado_em: "2026-11-27T15:00:00Z",
      },
    ]);
    render(<App />);

    await usuario.click(await screen.findByRole("button", { name: "Movimentar Caneta" }));
    const painel = screen.getByRole("region", { name: "Movimentações de Caneta" });
    expect(within(painel).getByTestId("saldo-atual")).toHaveTextContent("10");
    expect(await within(painel).findByText("Nenhuma movimentação registrada.")).toBeVisible();

    await usuario.click(within(painel).getByText("Saída"));
    await usuario.type(within(painel).getByLabelText("Quantidade"), "4");
    await usuario.type(within(painel).getByLabelText("Observação (opcional)"), "Venda");
    await usuario.click(within(painel).getByRole("button", { name: "Registrar" }));

    expect(await within(painel).findByText("Saída registrada.")).toBeInTheDocument();
    expect(api.registrarMovimentacao).toHaveBeenCalledWith(1, {
      tipo: "saida",
      quantidade: "4",
      observacao: "Venda",
    });
    expect(within(painel).getByTestId("saldo-atual")).toHaveTextContent("6");
    expect(within(painel).getByText("Venda")).toBeInTheDocument();
  });

  it("mostra o erro de estoque insuficiente no painel", async () => {
    const usuario = userEvent.setup();
    api.listarProdutos.mockResolvedValue([umProduto({ nome: "Caneta", quantidade: 3 })]);
    api.registrarMovimentacao.mockRejectedValue(
      new Error("Estoque insuficiente: há 3 unidade(s) disponível(is)."),
    );
    render(<App />);

    await usuario.click(await screen.findByRole("button", { name: "Movimentar Caneta" }));
    const painel = screen.getByRole("region", { name: "Movimentações de Caneta" });
    await usuario.click(within(painel).getByText("Saída"));
    await usuario.type(within(painel).getByLabelText("Quantidade"), "5");
    await usuario.click(within(painel).getByRole("button", { name: "Registrar" }));

    expect(await within(painel).findByRole("alert")).toHaveTextContent("Estoque insuficiente");
    expect(within(painel).getByTestId("saldo-atual")).toHaveTextContent("3");
  });
});
