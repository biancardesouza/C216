let proximoId = 1;

// Monta um produto no mesmo formato que a API devolve.
export function umProduto(campos = {}) {
  const id = campos.id ?? proximoId++;
  const quantidade = campos.quantidade ?? 10;
  const estoque_minimo = campos.estoque_minimo ?? 2;
  return {
    id,
    sku: `SKU-${id}`,
    nome: `Produto ${id}`,
    categoria: "Geral",
    preco: "10.00",
    quantidade,
    estoque_minimo,
    estoque_baixo: quantidade <= estoque_minimo,
    criado_em: "2026-11-27T10:00:00Z",
    atualizado_em: "2026-11-27T10:00:00Z",
    ...campos,
  };
}
