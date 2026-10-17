import type { Exercise } from '../../features/routine/types';
import benchPress from '../../assets/exercise-bench-press.png';
import inclinePress from '../../assets/exercise-incline-press.png';
import chestFly from '../../assets/exercise-chest-fly.png';
import tricepsDips from '../../assets/exercise-triceps-dips.png';
import tricepsPushdown from '../../assets/exercise-triceps-pushdown.png';
import tricepsExtension from '../../assets/exercise-triceps-extension.png';
import legPress from '../../assets/leg-press.png';
import backMachine from '../../assets/back-machine.png';
import dumbbell from '../../assets/dumbbell.png';

export const mockExercises: Exercise[] = [
  { id: 'bench-press', name: 'Supino reto com barra', muscleGroups: ['Peito'], image: { src: benchPress, alt: 'Supino reto com barra em banco plano' } },
  { id: 'incline-press', name: 'Supino inclinado com halteres', muscleGroups: ['Peito'], image: { src: inclinePress, alt: 'Supino com halteres em banco inclinado' } },
  { id: 'chest-fly', name: 'Crucifixo na máquina', muscleGroups: ['Peito'], image: { src: chestFly, alt: 'Crucifixo sentado na máquina' } },
  { id: 'triceps-dips', name: 'Tríceps paralelas', muscleGroups: ['Tríceps'], image: { src: tricepsDips, alt: 'Exercício de tríceps nas barras paralelas' } },
  { id: 'triceps-pushdown', name: 'Tríceps na polia', muscleGroups: ['Tríceps'], image: { src: tricepsPushdown, alt: 'Extensão de tríceps na polia' } },
  { id: 'triceps-extension', name: 'Tríceps francês', muscleGroups: ['Tríceps'], image: { src: tricepsExtension, alt: 'Extensão de tríceps com barra no banco' } },
  { id: 'leg-press', name: 'Leg press', muscleGroups: ['Pernas'], image: { src: legPress, alt: 'Equipamento de leg press' } },
  { id: 'cable-row', name: 'Remada baixa', muscleGroups: ['Costas'], image: { src: backMachine, alt: 'Equipamento de remada baixa' } },
  { id: 'biceps-curl', name: 'Rosca direta', muscleGroups: ['Bíceps'], image: { src: dumbbell, alt: 'Halter para rosca de bíceps' } },
  { id: 'shoulder-press', name: 'Desenvolvimento com halteres', muscleGroups: ['Ombros'], image: { src: dumbbell, alt: 'Halter para desenvolvimento de ombros' } },
];

const mockInstructions: Record<string, string> = {
  'bench-press': 'Deite-se no banco, mantenha os pés firmes no chão, segure a barra com pegada um pouco mais aberta que a largura dos ombros e realize o movimento de forma controlada.',
  'incline-press': 'Apoie as costas no banco inclinado, mantenha os pés no chão e movimente os halteres de forma controlada.',
  'chest-fly': 'Ajuste o banco, apoie as costas e aproxime as mãos à frente do peito sem movimentos bruscos.',
  'triceps-dips': 'Apoie as mãos nas barras, mantenha o tronco estável e flexione os cotovelos de forma controlada.',
  'triceps-pushdown': 'Mantenha o tronco estável e os cotovelos próximos ao corpo ao estender os braços.',
  'triceps-extension': 'Apoie-se no banco e flexione os cotovelos de forma controlada, mantendo os braços estáveis.',
  'leg-press': 'Apoie as costas no banco e mantenha os pés firmes na plataforma durante o movimento.',
  'cable-row': 'Mantenha o tronco estável e puxe a alça em direção ao corpo sem balançar as costas.',
  'biceps-curl': 'Mantenha os cotovelos próximos ao corpo e flexione os braços sem balançar o tronco.',
  'shoulder-press': 'Mantenha o tronco apoiado e eleve os halteres de maneira controlada.',
};

for (const exercise of mockExercises) exercise.instructions = mockInstructions[exercise.id];
