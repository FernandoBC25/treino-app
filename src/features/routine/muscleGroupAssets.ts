import type { MuscleGroup } from './types.ts';

const generic = { src: new URL('../../assets/dumbbell.png', import.meta.url).href, alt: 'Equipamento de musculação' };
const assets: Record<MuscleGroup, { src: string; alt: string }> = {
  chest: { src: new URL('../../assets/exercise-bench-press.png', import.meta.url).href, alt: 'Exercício de peito' },
  triceps: { src: new URL('../../assets/exercise-triceps-pushdown.png', import.meta.url).href, alt: 'Exercício de tríceps' },
  back: { src: new URL('../../assets/back-machine.png', import.meta.url).href, alt: 'Equipamento para costas' },
  biceps: { ...generic, alt: 'Halter para bíceps' },
  legs: { src: new URL('../../assets/leg-press.png', import.meta.url).href, alt: 'Equipamento para pernas' },
  shoulders: { ...generic, alt: 'Halter para ombros' },
  other: generic,
};

/** Assets provisórios reutilizados; trocar este mapa não exige editar componentes. */
export function getMuscleGroupAsset(group: MuscleGroup) {
  return { ...(assets[group] ?? generic) };
}

