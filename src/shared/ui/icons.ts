import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Inbox,
  Info,
  Menu,
  Minus,
  Moon,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  Settings,
  Sun,
  Trash2,
  TriangleAlert,
  X,
} from '@lucide/vue';
import type { Component } from 'vue';

/**
 * The icon set of the library (Lucide, ISC licence) under short names. Add an icon here before using it;
 * components never import @lucide/vue themselves, so the set stays one list.
 */
export const ICONS: Record<string, Component> = {
  back: ArrowLeft,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-right': ChevronRight,
  circle: Circle,
  close: X,
  delete: Trash2,
  edit: Pencil,
  inbox: Inbox,
  info: Info,
  menu: Menu,
  minus: Minus,
  moon: Moon,
  pause: Pause,
  play: Play,
  plus: Plus,
  search: Search,
  settings: Settings,
  sun: Sun,
  warning: TriangleAlert,
};
