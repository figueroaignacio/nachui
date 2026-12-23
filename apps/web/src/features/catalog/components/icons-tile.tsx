import { Link } from '@/i18n/navigation';
import { ArrowUpRightIcon } from '@nachui/ui/icons/arrow-up-right';
import { BellIcon } from '@nachui/ui/icons/bell';
import { BookmarkIcon } from '@nachui/ui/icons/bookmark';
import { CalendarIcon } from '@nachui/ui/icons/calendar';
import { CheckCircleIcon } from '@nachui/ui/icons/check-circle';
import { ClockIcon } from '@nachui/ui/icons/clock';
import { CloudUploadIcon } from '@nachui/ui/icons/cloud-upload';
import { CodeIcon } from '@nachui/ui/icons/code';
import { CopyIcon } from '@nachui/ui/icons/copy';
import { EyeIcon } from '@nachui/ui/icons/eye';
import { FilterIcon } from '@nachui/ui/icons/filter';
import { FolderIcon } from '@nachui/ui/icons/folder';
import { HeartIcon } from '@nachui/ui/icons/heart';
import { HomeIcon } from '@nachui/ui/icons/home';
import { SearchIcon } from '@nachui/ui/icons/search';
import { SparklesIcon } from '@nachui/ui/icons/sparkles';
import { cn } from '@nachui/ui/lib/cn';
import {
  TileArrow,
  tileClassName,
  tileFooterClassName,
  tileGroundClassName,
  tileStageClassName,
  type TileGround,
} from './tile-parts';

const SAMPLE = [
  SparklesIcon,
  SearchIcon,
  CodeIcon,
  CalendarIcon,
  BellIcon,
  HomeIcon,
  FolderIcon,
  ClockIcon,
  HeartIcon,
  CloudUploadIcon,
  CopyIcon,
  CheckCircleIcon,
  ArrowUpRightIcon,
  FilterIcon,
  EyeIcon,
  BookmarkIcon,
];

interface IconsTileProps {
  caption: string;
  limit?: number;
  ground?: TileGround;
  className?: string;
}

export function IconsTile({
  caption,
  limit = SAMPLE.length,
  ground = 'page',
  className,
}: IconsTileProps) {
  return (
    <Link
      href="/docs/elements/icons"
      className={cn(tileClassName, tileGroundClassName[ground], className)}
    >
      <div
        aria-hidden="true"
        className={cn(
          tileStageClassName,
          'text-muted-strong flex flex-wrap content-center items-center justify-center gap-2 p-5',
        )}
      >
        {SAMPLE.slice(0, limit).map((Icon, index) => (
          <span
            key={index}
            className="bg-card flex size-12 items-center justify-center rounded-sm shadow-sm"
          >
            <Icon size={20} />
          </span>
        ))}
      </div>
      <div className={tileFooterClassName}>
        <span className="truncate">{caption}</span>
        <TileArrow className="ms-auto" />
      </div>
    </Link>
  );
}
