import type { EmpresaTransicao, EventoHistorico } from "./tipos";

const U = "Avelino Pires";
const todos = { calculo: true, retencao: true, grupoPadrao: true };
const base = { usuario: "Sistema", dataHora: "2026-10-01T09:00:00" };

// Dados fictícios.
export const EMPRESAS_MOCK: EmpresaTransicao[] = [
  { codEmpresa: 1, nomeFantasia: "Financeira Alpha S.A.", cnpj: "12.345.678/0001-99", simplesNacional: false, empresaMatriz: 1, parametros: { ...todos }, ultimaAlteracao: base },
  { codEmpresa: 2, nomeFantasia: "Alpha Filial SP", cnpj: "12.345.678/0002-80", simplesNacional: false, empresaMatriz: 1, parametros: { ...todos }, ultimaAlteracao: base },
  { codEmpresa: 3, nomeFantasia: "Alpha Filial RJ", cnpj: "12.345.678/0003-60", simplesNacional: false, empresaMatriz: 1, parametros: { ...todos }, ultimaAlteracao: base },
  { codEmpresa: 4, nomeFantasia: "Beta Factoring Ltda.", cnpj: "98.765.432/0001-01", simplesNacional: false, empresaMatriz: 4, parametros: { calculo: false, retencao: true, grupoPadrao: true }, ultimaAlteracao: { usuario: U, dataHora: "2026-11-10T14:32:00" } },
  { codEmpresa: 5, nomeFantasia: "Gamma Seguros S.A.", cnpj: "55.444.333/0001-55", simplesNacional: false, empresaMatriz: 5, parametros: { calculo: true, retencao: false, grupoPadrao: true }, ultimaAlteracao: { usuario: "Maria Souza", dataHora: "2026-11-18T10:05:00" } },
  { codEmpresa: 6, nomeFantasia: "Delta Comércio ME", cnpj: "11.222.333/0001-44", simplesNacional: true, empresaMatriz: 6, parametros: { ...todos }, ultimaAlteracao: base },
  { codEmpresa: 7, nomeFantasia: "Épsilon Logística Ltda.", cnpj: "22.333.444/0001-12", simplesNacional: false, empresaMatriz: 7, parametros: { calculo: false, retencao: false, grupoPadrao: true }, ultimaAlteracao: { usuario: U, dataHora: "2026-11-20T16:48:00" } },
  { codEmpresa: 8, nomeFantasia: "Épsilon Filial MG", cnpj: "22.333.444/0002-01", simplesNacional: false, empresaMatriz: 7, parametros: { ...todos }, ultimaAlteracao: base },
  { codEmpresa: 9, nomeFantasia: "Zeta Indústria S.A.", cnpj: "33.444.555/0001-23", simplesNacional: false, empresaMatriz: 9, parametros: { ...todos }, ultimaAlteracao: base },
];

export const HISTORICO_MOCK: EventoHistorico[] = [
  { id: "h1", codEmpresa: 4, usuario: U, dataHora: "2026-11-10T14:32:00", parametro: "calculo", de: true, para: false },
  { id: "h2", codEmpresa: 5, usuario: "Maria Souza", dataHora: "2026-11-18T10:05:00", parametro: "retencao", de: true, para: false },
  { id: "h3", codEmpresa: 7, usuario: U, dataHora: "2026-11-19T09:12:00", parametro: "calculo", de: true, para: false },
  { id: "h4", codEmpresa: 7, usuario: U, dataHora: "2026-11-20T16:48:00", parametro: "retencao", de: true, para: false },
  { id: "h5", codEmpresa: 7, usuario: "Maria Souza", dataHora: "2026-11-12T11:20:00", parametro: "calculo", de: false, para: true },
];
