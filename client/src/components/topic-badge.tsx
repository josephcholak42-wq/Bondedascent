import type { ReactNode } from "react";
import { getSemanticTone, normalizeTopic } from "@/lib/semantic-tone";

interface TopicBadgeProps {
  category: string;
  children?: ReactNode;
  className?: string;
  context?: "safety-limit";
  "data-testid"?: string;
}

export default function TopicBadge({ category, children, className = "", context, "data-testid": testId }: TopicBadgeProps) {
  const tone = getSemanticTone(category, context);
  return (
    <span
      data-category={normalizeTopic(category)}
      data-tone={tone}
      data-topic-context={context}
      data-testid={testId}
      className={`semantic-topic-badge ${className}`.trim()}
    >
      {children ?? category}
    </span>
  );
}
