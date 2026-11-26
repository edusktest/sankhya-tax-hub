import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronRight } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { formatarDataCorte } from "./definicoes";
import type {
  AcaoFluxo, EmpresaTransicao, EstadoParametros, MudancaParametro,
  ParametroDef, TributoTransicao,
} from "./tipos";

const TH = "text-[11px] font-semibold uppercase tracking-wide text-muted-foreground";

type Passo = "selecao" | "resumo" | "sucesso";

interface Props {
  tributo: TributoTransicao;
  acao: AcaoFluxo;
  empresas: EmpresaTransicao[];
  onCancel: () => void;
  onApply: (mudancas: MudancaParametro[], estados: Record<number, EstadoParametros>) => void;
  onDone: () => void;
}

function semEfeito(def: ParametroDef, estado: EstadoParametros): boolean {
  return !!def.semEfeitoQuando && estado[def.semEfeitoQuando.key] === def.semEfeitoQuando.valor;
}

function plural(n: number, s: string, p: string) {
  return n === 1 ? s : p;
}

export function FluxoConfirmacao({ tributo, acao, empresas, onCancel, onApply, onDone }: Props) {
  const [passo, setPasso] = useState<Passo>("selecao");
  const [estados, setEstados] = useState<Record<number, EstadoParametros>>(() =>
    Object.fromEntries(empresas.map((e) => [e.codEmpresa, { ...e.parametros }]))
  );
  const [ciente, setCiente] = useState(false);
  const isHabilitar = acao === "habilitar";
  const dataCorte = formatarDataCorte(tributo.dataCorte);

  const incoerentes = useMemo(
    () => empresas.filter((e) => tributo.incoerente(estados[e.codEmpresa])),
    [empresas, estados, tributo]
  );
  const chaveIncoerentes = incoerentes.map((e) => e.codEmpresa).join(",");
  useEffect(() => setCiente(false), [chaveIncoerentes]);

  const mudancas = useMemo<MudancaParametro[]>(
    () =>
      empresas.flatMap((e) =>
        tributo.parametros
          .filter((p) => estados[e.codEmpresa][p.key] !== e.parametros[p.key])
          .map((p) => ({
            codEmpresa: e.codEmpresa,
            parametro: p.key,
            de: e.parametros[p.key],
            para: estados[e.codEmpresa][p.key],
          }))
      ),
    [empresas, estados, tributo]
  );

  const podeConfirmar = incoerentes.length === 0 || ciente;

  function setParam(cod: number, def: ParametroDef, v: boolean) {
    setEstados((prev) => ({ ...prev, [cod]: { ...prev[cod], [def.key]: v } }));
  }
  function linhasAfetadas(def: ParametroDef) {
    return empresas.filter((e) => !semEfeito(def, estados[e.codEmpresa]));
  }
  function setTodos(def: ParametroDef, v: boolean) {
    const cods = new Set(linhasAfetadas(def).map((e) => e.codEmpresa));
    setEstados((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([cod, est]) => [
          cod,
          cods.has(Number(cod)) ? { ...est, [def.key]: v } : est,
        ])
      )
    );
  }
  function estadoTodos(def: ParametroDef): boolean | "indeterminate" {
    const vals = linhasAfetadas(def).map((e) => estados[e.codEmpresa][def.key]);
    if (vals.length === 0) return false;
    if (vals.every(Boolean)) return true;
    return vals.some(Boolean) ? "indeterminate" : false;
  }

  const desabilitadas = new Set(mudancas.filter((m) => m.de && !m.para).map((m) => m.codEmpresa));
  const reabilitadas = new Set(mudancas.filter((m) => !m.de && m.para).map((m) => m.codEmpresa));
  const nomeEmpresa = (cod: number) => empresas.find((e) => e.codEmpresa === cod)?.nomeFantasia;
  const rotulo = (k: string) => tributo.parametros.find((p) => p.key === k)?.rotulo;

  // ── Sucesso ───────────────────────────────────────────────────
  if (passo === "sucesso") {
    return (
      <div className="flex flex-col items-center py-16 gap-4">
        <div className="h-14 w-14 rounded-full bg-success/10 border border-success/30 flex items-center justify-center">
          <CheckCircle2 className="h-7 w-7 text-success" />
        </div>
        <div className="text-center">
          <p className="text-base font-semibold text-foreground">Configurações aplicadas com sucesso!</p>
          <p className="text-sm text-muted-foreground mt-1">
            {empresas.length} {plural(empresas.length, "empresa atualizada", "empresas atualizadas")}.
          </p>
        </div>
        <Button onClick={onDone}>Voltar à lista</Button>
      </div>
    );
  }

  const cabecalho = (
    <div className="sticky top-0 z-10 bg-background border-b px-6 py-3 flex items-center justify-between gap-4 -mx-6 -mt-6 mb-6">
      <div className="min-w-0">
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground mb-0.5 flex-wrap">
          <span>Configurações</span><ChevronRight className="h-3 w-3" />
          <span>Parâmetros de transição</span><ChevronRight className="h-3 w-3" />
          <span>{tributo.nome}</span><ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">{isHabilitar ? "Habilitar" : "Desabilitar"}</span>
        </div>
        <div className="flex items-center gap-2">
          <h1 className="text-[16px] font-semibold text-foreground leading-tight">
            {passo === "resumo" ? "Resumo da alteração" : `${isHabilitar ? "Habilitar" : "Desabilitar"} parâmetros`}
          </h1>
          <Badge
            variant="outline"
            className={cn(
              "text-xs font-medium",
              isHabilitar
                ? "border-success/50 text-success bg-success/10"
                : "border-destructive/50 text-destructive bg-destructive/10"
            )}
          >
            {empresas.length} {plural(empresas.length, "empresa", "empresas")}
          </Badge>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {passo === "selecao" ? (
          <>
            <Button variant="ghost" size="sm" onClick={onCancel} className="text-muted-foreground">Cancelar</Button>
            <Button size="sm" disabled={!podeConfirmar} onClick={() => setPasso("resumo")}>Confirmar</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={() => setPasso("selecao")} className="text-muted-foreground">Voltar</Button>
            <Button
              size="sm"
              disabled={mudancas.length === 0}
              onClick={() => {
                onApply(mudancas, estados);
                setPasso("sucesso");
              }}
            >
              Aplicar
            </Button>
          </>
        )}
      </div>
    </div>
  );

  // ── Resumo ────────────────────────────────────────────────────
  if (passo === "resumo") {
    return (
      <div>
        {cabecalho}
        <div className="space-y-2 mb-5 text-sm text-foreground">
          {mudancas.length === 0 && (
            <p className="text-muted-foreground">Nenhuma alteração em relação à configuração atual.</p>
          )}
          {desabilitadas.size > 0 && (
            <p>
              PIS e COFINS serão desabilitados em 2027 para{" "}
              <strong>{desabilitadas.size} {plural(desabilitadas.size, "empresa", "empresas")}</strong>, em operações
              emitidas a partir de {dataCorte}. Documentos já emitidos e retenções já feitas não serão recalculados.
            </p>
          )}
          {reabilitadas.size > 0 && (
            <p>
              Parâmetros serão reabilitados para{" "}
              <strong>{reabilitadas.size} {plural(reabilitadas.size, "empresa", "empresas")}</strong>. A reabilitação vale
              somente para operações emitidas depois da alteração; documentos e retenções já feitos não serão recalculados.
            </p>
          )}
        </div>

        {mudancas.length > 0 && (
          <div className="bg-card rounded-lg border card-shadow overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className={TH}>Empresa</TableHead>
                  <TableHead className={TH}>Parâmetro</TableHead>
                  <TableHead className={TH}>De</TableHead>
                  <TableHead className={TH}>Para</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mudancas.map((m) => (
                  <TableRow key={`${m.codEmpresa}-${m.parametro}`}>
                    <TableCell className="text-sm">{m.codEmpresa} · {nomeEmpresa(m.codEmpresa)}</TableCell>
                    <TableCell className="text-sm">{rotulo(m.parametro)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{m.de ? "Habilitado" : "Desabilitado"}</TableCell>
                    <TableCell className="text-sm font-medium">{m.para ? "Habilitado" : "Desabilitado"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    );
  }

  // ── Seleção ───────────────────────────────────────────────────
  return (
    <div>
      {cabecalho}
      <p className="text-sm text-muted-foreground mb-5">
        {isHabilitar
          ? "Marque os parâmetros que deseja habilitar para cada empresa selecionada."
          : "Desmarque os parâmetros que deseja desabilitar para cada empresa selecionada."}
      </p>

      {incoerentes.length > 0 && (
        <Alert variant="destructive" className="mb-5">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Risco de rejeição na SEFAZ</AlertTitle>
          <AlertDescription>
            <p>{tributo.textoIncoerencia}</p>
            <p className="mt-2 font-medium">
              Empresas afetadas: {incoerentes.map((e) => `${e.codEmpresa} · ${e.nomeFantasia}`).join("; ")}
            </p>
            <label className="flex items-center gap-2 mt-3 cursor-pointer">
              <Checkbox checked={ciente} onCheckedChange={(v) => setCiente(!!v)} />
              <span className="font-medium">Estou ciente</span>
            </label>
          </AlertDescription>
        </Alert>
      )}

      <div className="bg-card rounded-lg border card-shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className={TH}>Empresa</TableHead>
              {tributo.parametros.map((p) => (
                <TableHead key={p.key} className="text-center w-48">
                  <div className="flex flex-col items-center gap-1.5 py-1">
                    <Tooltip>
                      <TooltipTrigger asChild><span className={cn(TH, "cursor-help")}>{p.coluna}</span></TooltipTrigger>
                      <TooltipContent className="max-w-xs">{p.tooltip}</TooltipContent>
                    </Tooltip>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <Checkbox
                        checked={estadoTodos(p)}
                        disabled={linhasAfetadas(p).length === 0}
                        onCheckedChange={(v) => setTodos(p, !!v)}
                      />
                      <span className="text-[10px] text-muted-foreground font-normal normal-case tracking-normal">Todos</span>
                    </label>
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {empresas.map((e) => (
              <TableRow key={e.codEmpresa} className="hover:bg-muted/20 transition-colors">
                <TableCell>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs text-muted-foreground w-7 shrink-0">{e.codEmpresa}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{e.nomeFantasia}</p>
                      <p className="text-[11px] text-muted-foreground font-mono">{e.cnpj}</p>
                    </div>
                    {e.empresaMatriz !== e.codEmpresa && (
                      <Badge variant="outline" className="text-[10px] border-border text-muted-foreground shrink-0">Filial</Badge>
                    )}
                  </div>
                </TableCell>
                {tributo.parametros.map((p) => {
                  const inativo = semEfeito(p, estados[e.codEmpresa]);
                  const cb = (
                    <Checkbox
                      checked={estados[e.codEmpresa][p.key]}
                      disabled={inativo}
                      onCheckedChange={(v) => setParam(e.codEmpresa, p, !!v)}
                    />
                  );
                  return (
                    <TableCell key={p.key} className={cn("text-center", inativo && "bg-muted/40")}>
                      {inativo ? (
                        <Tooltip>
                          <TooltipTrigger asChild><span className="inline-flex">{cb}</span></TooltipTrigger>
                          <TooltipContent>{p.semEfeitoQuando?.motivo}</TooltipContent>
                        </Tooltip>
                      ) : cb}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
