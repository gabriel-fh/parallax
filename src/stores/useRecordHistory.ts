import { useEffect, useRef } from 'react';
import { useHistory } from './history';
import type { MediaSnapshot } from './library';
import type { MediaKind } from '@/src/data/api/types';

/**
 * Registra a mídia no histórico de visualização assim que os dados do
 * detalhe carregam (uma vez por abertura da tela).
 */
export function useRecordHistory(
  id: number,
  kind: MediaKind,
  snapshot: MediaSnapshot | undefined,
): void {
  const record = useHistory((s) => s.record);
  const recorded = useRef<string | null>(null);

  // Ref evita reexecutar o efeito quando o objeto snapshot é recriado por render
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  const ready = !!snapshot;
  useEffect(() => {
    if (!ready || !snapshotRef.current) return;
    const key = `${kind}-${id}`;
    if (recorded.current === key) return;
    recorded.current = key;
    record(id, kind, snapshotRef.current);
  }, [id, kind, ready, record]);
}
