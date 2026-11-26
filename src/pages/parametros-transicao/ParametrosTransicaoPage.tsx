import { useMemo, useState } from "react";
import { AlertTriangle, CalendarClock, CheckCircle2, ChevronRight, History, Search, X, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  PIS_COFINS, USUARIO_MOCK, diasAteCorte, formatarDataCorte, formatarDataHora,
} from "./definicoes";
import { EMPRESAS_MOCK, HISTORICO_MOCK } from "./mocks";
import { FluxoConfirmacao } from "./FluxoConfirmacao";
import { HistoricoSheet } from "./HistoricoSheet";
import type {
  AcaoFluxo, EmpresaTransicao, EstadoParametros, EventoHistorico, MudancaParametro,
} from "./tipos";

const TH = "text-[11px] font-semibold uppercase tracking-wide text-muted-foreground";

type FiltroStatus = "todas" | "pendentes" | "desabilitado";

function ParamBadge({ habilitado, semEfeito }: { habilitado: boolean; semEfeito?: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs font-medium",
        habilitado
          ? "border-success/50 text-success bg-success/10"
          : "border-destructive/50 text-destructive bg-destructive/10",
        semEfeito && "opacity-50"
      )}
    >
      {habilitado ? "Habilitado" : "Desabilitado"}
    </Badge>
  );
}

// Esta página é específica de PIS/COFINS. Para outro tributo, parametrize `tributo`
// e registre um novo submenu/rota.
export default function ParametrosTransicaoPage() {
  const tributo = PIS_COFINS;
  const [empresas, setEmpresas] = useState<EmpresaTransicao[]>(EMPRESAS_MOCK);
  const [historico, setHistorico] = useState<EventoHistorico[]>(HISTORICO_MOCK);
  const [search, setSearch] = useState("");
  const [filtro, setFiltro] = useState<FiltroStatus>("todas");
  const [selected, setSelected] = useState<number[]>([]);
  const [acao, setAcao] = useState<AcaoFluxo | null>(null);
  const [fluxoEmpresas, setFluxoEmpresas] = useState<EmpresaTransicao[]>([]);
  const [historicoDe, setHistoricoDe] = useState<EmpresaTransicao | null>(null);

  const dias = diasAteCorte(tributo.dataCorte);
  const prazoVencido = dias <= 0;
  // Prazo vencido só é erro enquanto houver empresa pendente (ainda com cálculo ou retenção habilitados).
  const temPendentes = empresas.some((e) => tributo.pendente(e.parametros));

  const filtered = useMemo(
    () =>
      empresas.filter((e) => {
        const q = search.toLowerCase();
        const okBusca =
          q === "" ||
          e.nomeFantasia.toLowerCase().includes(q) ||
          e.cnpj.includes(search) ||
          String(e.codEmpresa).includes(search);
        const okFiltro =
          filtro === "todas" ||
          (filtro === "pendentes" && tributo.pendente(e.parametros)) ||
          (filtro === "desabilitado" && Object.values(e.parametros).some((v) => !v));
        return okBusca && okFiltro;
      }),
    [empresas, search, filtro, tributo]
  );

  const selectableCods = filtered.map((e) => e.codEmpresa);
  const allSelected = selectableCods.length > 0 && selectableCods.every((c) => selected.includes(c));
  const headerCheck: boolean | "indeterminate" = allSelected
    ? true
    : selectableCods.some((c) => selected.includes(c))
    ? "indeterminate"
    : false;

  function toggleAll() {
    setSelected(allSelected ? [] : selectableCods);
  }
  function toggleOne(cod: number) {
    setSelected((s) => (s.includes(cod) ? s.filter((x) => x !== cod) : [...s, cod]));
  }

  function abrirFluxo(a: AcaoFluxo) {
    setFluxoEmpresas(empresas.filter((e) => selected.includes(e.codEmpresa)));
    setAcao(a);
  }
  function fecharFluxo() {
    setAcao(null);
    setFluxoEmpresas([]);
  }
  function concluirFluxo() {
    setSelected([]);
    fecharFluxo();
  }

  function aplicar(mudancas: MudancaParametro[], estados: Record<number, EstadoParametros>) {
    const agora = new Date().toISOString();
    setEmpresas((prev) =>
      prev.map((e) =>
        estados[e.codEmpresa]
          ? {
              ...e,
              parametros: estados[e.codEmpresa],
              ultimaAlteracao: mudancas.some((m) => m.codEmpresa === e.codEmpresa)
                ? { usuario: USUARIO_MOCK, dataHora: agora }
                : e.ultimaAlteracao,
            }
          : e
      )
    );
    setHistorico((prev) => [
      ...prev,
      ...mudancas.map((m, i) => ({
        id: `n-${Date.now()}-${i}`,
        ...m,
        usuario: USUARIO_MOCK,
        dataHora: agora,
      })),
    ]);
  }

  // ── Fluxo de confirmação ───────────────────────────────────────
  if (acao) {
    return (
      <FluxoConfirmacao
        tributo={tributo}
        acao={acao}
        empresas={fluxoEmpresas}
        onCancel={fecharFluxo}
        onApply={aplicar}
        onDone={concluirFluxo}
      />
    );
  }

  // ── Lista ──────────────────────────────────────────────────────
  return (
    <div>
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground mb-1">
            <span>Configurações</span><ChevronRight className="h-3 w-3" />
            <span>Parâmetros de transição</span><ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">{tributo.nome}</span>
          </div>
          <h1 className="text-[20px] font-semibold text-foreground leading-tight">
            Parâmetros de transição: {tributo.nome}
          </h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Defina, por empresa, como o ERP trata {tributo.nome.replace("/", " e ")} nas operações emitidas após a data de corte
          </p>
        </div>

        {selected.length > 0 && (
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[12px] text-muted-foreground">
              {selected.length} selecionada{selected.length > 1 ? "s" : ""}
            </span>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-success/50 text-success hover:bg-success/10"
              onClick={() => abrirFluxo("habilitar")}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Habilitar
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-destructive/50 text-destructive hover:bg-destructive/10"
              onClick={() => abrirFluxo("desabilitar")}
            >
              <X className="h-3.5 w-3.5" />
              Desabilitar
            </Button>
          </div>
        )}
      </div>

      {/* Data de corte + prazo */}
      <div className="mb-3 rounded-lg border bg-muted/40 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CalendarClock className="h-4 w-4 text-primary" />
            Data de corte: {formatarDataCorte(tributo.dataCorte)}
            <span className="text-xs font-normal text-muted-foreground">(somente leitura)</span>
          </div>

          {/* Prazo. Sem pendentes: estado neutro (✓), antes e depois da data de corte.
              Com pendentes: alerta (⚠, fundo âmbar a partir de 30 dias) e, vencido, erro (vermelho). */}
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs",
              !temPendentes && "text-muted-foreground",
              temPendentes && !prazoVencido && dias > 30 && "text-muted-foreground",
              temPendentes && !prazoVencido && dias <= 30 && "bg-warning/15 text-foreground",
              temPendentes && prazoVencido && "bg-destructive/10 text-destructive font-medium"
            )}
          >
            {!temPendentes && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
            {temPendentes && !prazoVencido && <AlertTriangle className="h-3.5 w-3.5 text-warning" />}
            {temPendentes && prazoVencido && <XCircle className="h-3.5 w-3.5" />}
            {prazoVencido
              ? "A data de corte já passou"
              : `Faltam ${dias} ${dias === 1 ? "dia" : "dias"} para a data de corte`}
            {!temPendentes && " · sem empresas pendentes"}
          </span>
        </div>
        <div className="mt-1.5 space-y-1 text-[13px] text-muted-foreground">
          {tributo.textoApoio.map((paragrafo) => (
            <p key={paragrafo}>{paragrafo}</p>
          ))}
        </div>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-3 mb-4 px-3 py-2.5 bg-muted/40 rounded-lg border">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Código, nome ou CNPJ"
            className="h-8 pl-8 text-sm"
          />
        </div>

        <Select value={filtro} onValueChange={(v) => setFiltro(v as FiltroStatus)}>
          <SelectTrigger className="h-8 w-64 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas</SelectItem>
            <SelectItem value="pendentes">Pendentes</SelectItem>
            <SelectItem value="desabilitado">Com algum parâmetro desabilitado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabela */}
      <div className="bg-card rounded-lg card-shadow border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="w-10">
                <Checkbox checked={headerCheck} onCheckedChange={toggleAll} />
              </TableHead>
              <TableHead className={TH}>Cód.</TableHead>
              <TableHead className={TH}>Nome fantasia</TableHead>
              <TableHead className={TH}>CNPJ</TableHead>
              <TableHead className={TH}>Matriz/Filial</TableHead>
              {tributo.parametros.map((p) => (
                <TableHead key={p.key} className="text-center">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className={cn(TH, "cursor-help")}>{p.coluna}</span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">{p.tooltip}</TooltipContent>
                  </Tooltip>
                </TableHead>
              ))}
              <TableHead className={TH}>Última alteração</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((e) => (
              <TableRow
                key={e.codEmpresa}
                className={cn("hover:bg-muted/30 transition-colors", selected.includes(e.codEmpresa) && "bg-primary/5")}
              >
                <TableCell>
                  <Checkbox checked={selected.includes(e.codEmpresa)} onCheckedChange={() => toggleOne(e.codEmpresa)} />
                </TableCell>
                <TableCell className="font-mono text-sm font-semibold">{e.codEmpresa}</TableCell>
                <TableCell className="text-sm font-medium">
                  <div className="flex items-center gap-1.5">
                    {e.nomeFantasia}
                    {e.simplesNacional && (
                      <Badge variant="outline" className="text-[10px] border-blue-400/50 text-blue-600 bg-blue-50">
                        Simples
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-mono text-sm text-muted-foreground whitespace-nowrap">{e.cnpj}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-[10px] border-border text-muted-foreground">
                    {e.empresaMatriz === e.codEmpresa ? "Matriz" : "Filial"}
                  </Badge>
                </TableCell>
                {tributo.parametros.map((p) => {
                  const inativo =
                    !!p.semEfeitoQuando && e.parametros[p.semEfeitoQuando.key] === p.semEfeitoQuando.valor;
                  return (
                    <TableCell key={p.key} className="text-center">
                      <ParamBadge habilitado={e.parametros[p.key]} semEfeito={inativo} />
                    </TableCell>
                  );
                })}
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                  <p className="text-foreground">{e.ultimaAlteracao.usuario}</p>
                  <p>{formatarDataHora(e.ultimaAlteracao.dataHora)}</p>
                </TableCell>
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Histórico de ${e.nomeFantasia}`}
                        onClick={() => setHistoricoDe(e)}
                      >
                        <History className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Histórico de alterações</TooltipContent>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8 text-sm text-muted-foreground">
                  Nenhuma empresa encontrada
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="flex items-center justify-between px-4 py-2.5 border-t text-[11px] text-muted-foreground bg-muted/20">
          <span>
            {selected.length > 0 && (
              <>
                <strong>{selected.length}</strong> selecionada{selected.length > 1 ? "s" : ""} ·{" "}
              </>
            )}
            Exibindo <strong className="text-foreground">{filtered.length}</strong> de{" "}
            <strong className="text-foreground">{empresas.length}</strong> empresas
          </span>
        </div>
      </div>

      <HistoricoSheet
        tributo={tributo}
        empresa={historicoDe}
        eventos={historico}
        onClose={() => setHistoricoDe(null)}
      />
    </div>
  );
}
