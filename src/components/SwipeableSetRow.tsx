import { useAnimation, motion } from 'framer-motion';
import { useDrag } from '@use-gesture/react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { CheckCircle, Trash2 } from 'lucide-react';

export const SwipeableSetRow = ({ set, onValidate, onDelete, onUpdate }: any) => {
  const controls = useAnimation();

  const bind = useDrag(
    ({ down, movement: [mx], direction: [dx], velocity: [vx] }) => {
      if (down) {
        controls.start({ x: mx, transition: { duration: 0 } });
      } else if (mx > 100 || (vx > 0.5 && dx > 0)) {
        Haptics.impact({ style: ImpactStyle.Heavy });
        onValidate();
        controls.start({ x: 0 });
      } else if (mx < -100 || (vx > 0.5 && dx < 0)) {
        Haptics.impact({ style: ImpactStyle.Medium });
        onDelete();
        controls.start({ x: 0 });
      } else {
        controls.start({ x: 0, transition: { type: 'spring', bounce: 0.5 } });
      }
    },
    { axis: 'x', filterTaps: true }
  );

  return (
    <div className="relative w-full h-14 mb-2 bg-surfaceLight rounded-lg overflow-hidden">
      <div className="absolute inset-0 flex justify-between items-center px-4">
        <CheckCircle className="text-green-500" size={20} />
        <Trash2 className="text-red-500" size={20} />
      </div>
      <motion.div
        {...(bind() as any)}
        animate={controls}
        className={`absolute inset-0 w-full h-full flex items-center justify-between px-3 rounded-lg shadow-sm touch-pan-y ${
          set.completed ? 'bg-gray-800 opacity-60' : 'bg-surface border border-gray-700'
        }`}
      >
        <div className="flex items-center space-x-2">
          <input
            type="number"
            inputMode="decimal"
            disabled={set.completed}
            value={set.weight || ''}
            onChange={(e) => onUpdate({ weight: parseFloat(e.target.value) || 0 })}
            onPointerDown={(e) => e.stopPropagation()}
            className="w-16 bg-transparent font-mono text-gray-200 text-right outline-none border-b border-gray-700 focus:border-primary disabled:opacity-50"
          />
          <span className="text-xs text-gray-500">kg</span>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="number"
            inputMode="numeric"
            disabled={set.completed}
            value={set.reps || ''}
            onChange={(e) => onUpdate({ reps: parseInt(e.target.value, 10) || 0 })}
            onPointerDown={(e) => e.stopPropagation()}
            className="w-12 bg-transparent font-mono font-bold text-white text-right outline-none border-b border-gray-700 focus:border-primary disabled:opacity-50"
          />
          <span className="text-xs text-gray-500">reps</span>
        </div>
      </motion.div>
    </div>
  );
};
