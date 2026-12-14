import {
  Basketball,
  CircleDot,
  Feather,
  Football,
  Goal,
  TennisBall,
  Trophy,
  Waves,
} from "lucide-react";

import type { BookableSportId } from "@/data/units";

export const sportIcons: Record<BookableSportId, typeof Goal> = {
  futsal: Goal,
  football: Football,
  padel: TennisBall,
  badminton: Feather,
  basketball: Basketball,
  squash: CircleDot,
  swimming: Waves,
  cricket: Trophy,
};
