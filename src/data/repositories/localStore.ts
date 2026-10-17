export interface LocalStorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void }
export const localKeys = {
  routines: 'treino-pessoal:v1:routines',
  realSessions: 'treino-pessoal:v1:sessions:real',
  simulatedSessions: 'treino-pessoal:v1:sessions:simulation',
  clock: 'treino-pessoal:v1:dev-clock',
} as const;

/** Acesso adiado: falhas de acesso são mostradas pela interface, sem fallback para mocks. */
export const browserStorage: LocalStorageLike = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

export function localDocument<T>(storage: LocalStorageLike, key: string, validate: (value: unknown) => asserts value is T, initial: T) {
  function read(): T {
    let raw: string | null;
    try { raw = storage.getItem(key); }
    catch { throw new Error('Não foi possível acessar o armazenamento deste navegador. Verifique as permissões.'); }
    if (raw === null) { const seed = structuredClone(initial); write(seed); return seed; }
    try {
      const envelope: unknown = JSON.parse(raw);
      if (!envelope || typeof envelope !== 'object' || !('version' in envelope) || envelope.version !== 1 || !('data' in envelope)) throw new Error();
      validate(envelope.data);
      return structuredClone(envelope.data);
    } catch { throw new Error(`Dados locais inválidos ou incompatíveis (${key}). Os dados foram preservados; não serão substituídos automaticamente.`); }
  }
  function write(data: T) {
    validate(data);
    try { storage.setItem(key, JSON.stringify({ version: 1, data })); }
    catch { throw new Error('Não foi possível salvar no navegador. Verifique espaço disponível e permissões; os dados anteriores foram preservados.'); }
  }
  return { read, write };
}
