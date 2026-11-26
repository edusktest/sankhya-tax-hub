// Tipos e definições da área "Parâmetros de transição".
// Para incluir outro tributo (ex.: ICMS), basta criar uma nova TributoTransicao
// em definicoes.ts e um novo submenu. Para remover a área ao fim da transição,
// apague esta pasta e os registros de menu/rota.

export type ParamKey = "calculo" | "retencao" | "grupoPadrao";

export type EstadoParametros = Record<ParamKey, boolean>;

export interface ParametroDef {
  key: ParamKey;
  /** Rótulo completo do parâmetro (resumo, histórico). */
  rotulo: string;
  /** Título curto da coluna. */
  coluna: string;
  tooltip: string;
  /** Parâmetro fica sem efeito (desabilitado na edição) quando outro tem o valor indicado. */
  semEfeitoQuando?: { key: ParamKey; valor: boolean; motivo: string };
}

export interface TributoTransicao {
  id: string;
  nome: string;
  /** Data de corte (ISO yyyy-mm-dd), definida pela Sankhya. */
  dataCorte: string;
  /** Parágrafos do texto de apoio exibido junto à data de corte. */
  textoApoio: string[];
  parametros: ParametroDef[];
  /** Combinação de parâmetros que exige ciência explícita do usuário. */
  incoerente: (estado: EstadoParametros) => boolean;
  textoIncoerencia: string;
  /** Empresa ainda sujeita ao tributo após a data de corte. */
  pendente: (estado: EstadoParametros) => boolean;
}

export interface EmpresaTransicao {
  codEmpresa: number;
  nomeFantasia: string;
  cnpj: string;
  simplesNacional: boolean;
  empresaMatriz: number;
  parametros: EstadoParametros;
  ultimaAlteracao: { usuario: string; dataHora: string };
}

export interface EventoHistorico {
  id: string;
  codEmpresa: number;
  usuario: string;
  dataHora: string;
  parametro: ParamKey;
  de: boolean;
  para: boolean;
}

export interface MudancaParametro {
  codEmpresa: number;
  parametro: ParamKey;
  de: boolean;
  para: boolean;
}

export type AcaoFluxo = "habilitar" | "desabilitar";
