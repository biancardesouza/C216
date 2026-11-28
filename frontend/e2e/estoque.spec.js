import { expect, test } from "@playwright/test";

// SKU e nome únicos a cada execução, para o teste não depender do que já está no banco.
const sufixo = Date.now();
const sku = `E2E-${sufixo}`;
const nome = `Produto E2E ${sufixo}`;

test("cadastra um produto, movimenta o estoque e respeita as regras", async ({ page }) => {
  await page.goto("/");

  // Cadastro
  await page.getByRole("button", { name: "Novo produto" }).click();
  const formulario = page.getByRole("form", { name: "Novo produto" });
  await formulario.getByLabel("SKU").fill(sku);
  await formulario.getByLabel("Nome").fill(nome);
  await formulario.getByLabel("Categoria").fill("Testes");
  await formulario.getByLabel("Preço (R$)").fill("2,50");
  await formulario.getByLabel("Estoque mínimo").fill("5");
  await formulario.getByRole("button", { name: "Cadastrar produto" }).click();

  await expect(page.getByText("Produto cadastrado.")).toBeVisible();
  await expect(page.getByRole("cell", { name: nome, exact: true })).toBeVisible();

  // Entrada de 10 unidades
  await page.getByRole("button", { name: `Movimentar ${nome}` }).click();
  const painel = page.getByRole("region", { name: `Movimentações de ${nome}` });
  await painel.getByText("Entrada", { exact: true }).click();
  await painel.getByLabel("Quantidade").fill("10");
  await painel.getByLabel("Observação (opcional)").fill("Compra inicial");
  await painel.getByRole("button", { name: "Registrar" }).click();
  await expect(painel.getByText("Entrada registrada.")).toBeVisible();
  await expect(painel.getByTestId("saldo-atual")).toHaveText("10");

  // Saída de 4 unidades
  await painel.getByText("Saída", { exact: true }).click();
  await painel.getByLabel("Quantidade").fill("4");
  await painel.getByRole("button", { name: "Registrar" }).click();
  await expect(painel.getByText("Saída registrada.")).toBeVisible();
  await expect(painel.getByTestId("saldo-atual")).toHaveText("6");

  // Saída maior que o saldo é recusada pela API (409)
  await painel.getByText("Saída", { exact: true }).click();
  await painel.getByLabel("Quantidade").fill("100");
  await painel.getByRole("button", { name: "Registrar" }).click();
  await expect(painel.getByRole("alert")).toContainText("Estoque insuficiente");
  await expect(painel.getByTestId("saldo-atual")).toHaveText("6");

  // O histórico mostra as duas movimentações válidas
  const historico = painel.getByRole("list", { name: "Histórico de movimentações" });
  await expect(historico.getByRole("listitem")).toHaveCount(2);

  // Produto com saldo não pode ser excluído (409)
  await page.getByRole("button", { name: `Excluir ${nome}` }).click();
  await page.getByRole("button", { name: "Sim" }).click();
  await expect(page.getByRole("alert").first()).toContainText("em estoque");
  await expect(page.getByRole("cell", { name: nome, exact: true })).toBeVisible();
});
