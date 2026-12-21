import { Link, useLocation } from "wouter";
import { Home, Flame } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getSideForPath, type AppSide } from "@/lib/app-side";

export function PageBreadcrumb({ current, side }: { current: string; side?: AppSide }) {
  const [location] = useLocation();
  const resolvedSide = side ?? getSideForPath(location);
  const isPlayroom = resolvedSide === "playroom";

  return (
    <Breadcrumb className="mb-6" data-testid="breadcrumb-nav">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link
              href={isPlayroom ? "/playroom" : "/"}
              className={`flex items-center gap-1.5 cursor-pointer transition-colors text-xs no-underline ${
                isPlayroom ? "text-rose-400/80 hover:text-rose-200" : "text-slate-400 hover:text-white"
              }`}
              data-testid={isPlayroom ? "breadcrumb-playroom" : "breadcrumb-dashboard"}
            >
              {isPlayroom ? <Flame data-icon-tone="ember" size={13} className="text-red-500" /> : <Home data-icon-tone="neutral" size={13} />}
              {isPlayroom ? "Playroom" : "Dynamic"}
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator className="text-slate-600" />
        <BreadcrumbItem>
          <BreadcrumbPage className="text-xs text-slate-200 font-semibold" data-testid="breadcrumb-current">
            {current}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
