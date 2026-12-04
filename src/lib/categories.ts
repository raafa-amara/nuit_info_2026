import { Cpu, HeartPulse, Leaf, Users, type LucideIcon } from 'lucide-react'
import type { MessageKey } from '@/src/lib/i18n'
import type { Category } from '@/src/types/museum'

export interface CategoryMeta {
  labelKey: MessageKey
  icon: LucideIcon
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  ecology: { labelKey: 'catEcology', icon: Leaf },
  health: { labelKey: 'catHealth', icon: HeartPulse },
  tech: { labelKey: 'catTech', icon: Cpu },
  society: { labelKey: 'catSociety', icon: Users },
}

export const CATEGORY_IDS: Category[] = ['ecology', 'health', 'tech', 'society']
