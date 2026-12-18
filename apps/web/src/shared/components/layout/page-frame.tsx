import { cn } from '@nachui/ui/lib/cn';

type PageFrameProps = {
  children: React.ReactNode;
  className?: string;
};

export function PageFrame({ children, className }: PageFrameProps) {
  return (
    <div className="page-frame-outer">
      <div className={cn('page-frame relative', className)}>{children}</div>
    </div>
  );
}
