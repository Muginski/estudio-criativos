/** Valor canônico para UI, SEO e Pix; configuração inválida mantém a oferta padrão. */
export function getPrecoPro(value = import.meta.env?.VITE_PRECO_PRO) {
  const price = String(value ?? '').trim().replace(',', '.');
  return /^\d+(\.\d{1,2})?$/.test(price) && Number(price) > 0 && Number.isFinite(Number(price))
    ? Number(price).toFixed(2) : '29.99';
}

export const fmtPreco = (price = getPrecoPro()) => `R$ ${price.replace('.', ',')}`;

// Número oficial com DDI, somente dígitos; sem configuração não há promessa de WhatsApp.
const support = import.meta.env?.VITE_SUPORTE_WHATS?.trim() || '';
export const SUPPORT_WA = /^\d{10,15}$/.test(support) ? `https://wa.me/${support}` : null;
