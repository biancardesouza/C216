import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ProdutoForm from "../../src/components/ProdutoForm.jsx";
import { umProduto } from "../helpers/produtos.js";

async function preencher(usuario, campos) {
  for (const [rotulo, valor] of Object.entries(campos)) {
    const campo = screen.getByLabelText(rotulo);
    await usuario.clear(campo);
    await usuario.type(campo, valor);
  }
}

const VALIDO = { SKU: "can-001", Nome: "Caneta", Categoria: "Papelaria", "Preço (R$)": "2,50" };

describe("ProdutoForm", () => {
  it("envia os valores digitados quando tudo é válido", async () => {
    const usuario = userEvent.setup();
    const onSalvar = vi.fn().mockResolvedValue();
    render(<ProdutoForm onSalvar={onSalvar} onCancelar={() => {}} />);

    await preencher(usuario, VALIDO);
    await usuario.click(screen.getByRole("button", { name: "Cadastrar produto" }));

    expect(onSalvar).toHaveBeenCalledWith({
      sku: "can-001",
      nome: "Caneta",
      categoria: "Papelaria",
      preco: "2,50",
      estoque_minimo: "0",
    });
  });

  it("mostra os erros e não envia quando há campos inválidos", async () => {
    const usuario = userEvent.setup();
    const onSalvar = vi.fn();
    render(<ProdutoForm onSalvar={onSalvar} onCancelar={() => {}} />);

    await usuario.click(screen.getByRole("button", { name: "Cadastrar produto" }));

    expect(onSalvar).not.toHaveBeenCalled();
    expect(screen.getByLabelText("SKU")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/de 3 a 30 letras/)).toBeInTheDocument();
    expect(screen.getByText(/preço maior que zero/)).toBeInTheDocument();
  });

  it("limpa o erro do campo assim que o usuário volta a digitar", async () => {
    const usuario = userEvent.setup();
    render(<ProdutoForm onSalvar={vi.fn()} onCancelar={() => {}} />);

    await usuario.click(screen.getByRole("button", { name: "Cadastrar produto" }));
    await usuario.type(screen.getByLabelText("SKU"), "A");

    expect(screen.getByLabelText("SKU")).not.toHaveAttribute("aria-invalid");
  });

  it("exibe a mensagem da API quando o salvamento falha", async () => {
    const usuario = userEvent.setup();
    const onSalvar = vi
      .fn()
      .mockRejectedValue(new Error("Já existe um produto com o SKU CAN-001."));
    render(<ProdutoForm onSalvar={onSalvar} onCancelar={() => {}} />);

    await preencher(usuario, VALIDO);
    await usuario.click(screen.getByRole("button", { name: "Cadastrar produto" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Já existe um produto");
    expect(screen.getByRole("button", { name: "Cadastrar produto" })).toBeEnabled();
  });

  it("vem preenchido no modo edição, com preço em vírgula", () => {
    const produto = umProduto({ nome: "Mouse", preco: "59.90", estoque_minimo: 3 });
    render(<ProdutoForm produto={produto} onSalvar={vi.fn()} onCancelar={() => {}} />);

    expect(screen.getByRole("heading", { name: "Editar Mouse" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toHaveValue("Mouse");
    expect(screen.getByLabelText("Preço (R$)")).toHaveValue("59,90");
    expect(screen.getByLabelText("Estoque mínimo")).toHaveValue("3");
    expect(screen.getByRole("button", { name: "Salvar alterações" })).toBeInTheDocument();
  });

  it("chama onCancelar ao clicar em Cancelar", async () => {
    const usuario = userEvent.setup();
    const onCancelar = vi.fn();
    render(<ProdutoForm onSalvar={vi.fn()} onCancelar={onCancelar} />);

    await usuario.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(onCancelar).toHaveBeenCalledOnce();
  });
});
