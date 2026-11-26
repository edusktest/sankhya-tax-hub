import type { TributoTransicao } from "./tipos";

export const PIS_COFINS: TributoTransicao = {
  id: "pis-cofins",
  nome: "PIS/COFINS",
  dataCorte: "2027-01-01",
  textoApoio: [
    "A partir da data de corte, operações emitidas não calculam e não retêm PIS e COFINS nas empresas em que o parâmetro estiver desabilitado.",
    "Operações de 2026, e devoluções e retornos de notas de 2026, continuam como hoje. A CSLL não é afetada.",
  ],
  parametros: [
    {
      key: "calculo",
      rotulo: "PIS e COFINS: cálculo em 2027",
      coluna: "Cálculo em 2027",
      tooltip:
        "Desmarcado: a partir da data de corte, operações emitidas não calculam PIS e COFINS.",
    },
    {
      key: "retencao",
      rotulo: "PIS e COFINS: retenção em 2027",
      coluna: "Retenção em 2027",
      tooltip:
        "Desmarcado: a partir da data de corte, não retém PIS e COFINS. Títulos de 2026 mantêm a retenção.",
    },
    {
      key: "grupoPadrao",
      rotulo: "Enviar grupo padrão no DFe",
      coluna: "Grupo padrão no DFe",
      tooltip:
        "Envia o grupo padrão no DFe (CST 49 na saída e 98 na entrada, valores zerados). Só tem efeito com o cálculo desabilitado.",
      semEfeitoQuando: {
        key: "calculo",
        valor: true,
        motivo: "Sem efeito enquanto o cálculo estiver habilitado",
      },
    },
  ],
  incoerente: (e) => !e.calculo && !e.grupoPadrao,
  textoIncoerencia:
    "Enquanto as rejeições 745 e 748 estiverem ativas na SEFAZ, as notas destas empresas serão rejeitadas se o grupo padrão não for enviado. Esta decisão é da empresa.",
  pendente: (e) => e.calculo || e.retencao,
};

export const USUARIO_MOCK = "Avelino Pires";

export function formatarDataCorte(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

export function diasAteCorte(iso: string, hoje = new Date()): number {
  const [a, m, d] = iso.split("-").map(Number);
  const corte = new Date(a, m - 1, d);
  const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((corte.getTime() - base.getTime()) / 86_400_000);
}

export function formatarDataHora(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
