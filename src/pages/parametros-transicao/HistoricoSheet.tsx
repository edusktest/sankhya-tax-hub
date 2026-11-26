import { Badge } from "@/components/ui/badge";
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { formatarDataHora } from "./definicoes";
import type { EmpresaTransicao, EventoHistorico, TributoTransicao } from "./tipos";

interface Props {
  tributo: TributoTransicao;
  empresa: EmpresaTransicao | null;
  eventos: EventoHistorico[];
  onClose: () => void;
}

function EstadoBadge({ habilitado }: { habilitado: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[10px] font-medium",
        habilitado
          ? "border-success/50 text-success bg-success/10"
          : "border-destructive/50 text-destructive bg-destructive/10"
      )}
    >
      {habilitado ? "Habilitado" : "Desabilitado"}
    </Badge>
  );
}

export function HistoricoSheet({ tributo, empresa, eventos, onClose }: Props) {
  const lista = empresa
    ? eventos
        .filter((e) => e.codEmpresa === empresa.codEmpresa)
        .sort((a, b) => b.dataHora.localeCompare(a.dataHora))
    : [];

  return (
    <Sheet open={!!empresa} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-[420px] sm:max-w-[420px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Histórico de alterações</SheetTitle>
          <SheetDescription>
            {empresa ? `${empresa.codEmpresa} · ${empresa.nomeFantasia}` : ""} · {tributo.nome}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-3">
          {lista.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma alteração registrada.</p>
          )}
          {lista.map((ev) => {
            const def = tributo.parametros.find((p) => p.key === ev.parametro);
            return (
              <div key={ev.id} className="rounded-lg border bg-card p-3">
                <p className="text-sm font-medium text-foreground">{def?.rotulo}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <EstadoBadge habilitado={ev.de} />
                  <span className="text-xs text-muted-foreground">→</span>
                  <EstadoBadge habilitado={ev.para} />
                </div>
                <p className="text-[11px] text-muted-foreground mt-2">
                  {ev.usuario} · {formatarDataHora(ev.dataHora)}
                </p>
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
