import { cn } from '@/lib/cn';

export function Stepper({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-3" aria-label={`Langkah ${step} dari ${total}`}>
      <div className="flex flex-1 gap-1.5">
        {Array.from({ length: total }).map((_, index) => (
          <span
            key={index}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors duration-300',
              index < step ? 'bg-tosca-deep' : 'bg-brown/15',
            )}
          />
        ))}
      </div>
      <span className="text-xs font-bold text-brown-muted tabular-nums" aria-hidden="true">
        {step}/{total}
      </span>
    </div>
  );
}
