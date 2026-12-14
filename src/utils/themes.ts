import { ThemeId } from '../types/sudoku';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  isDark: boolean;
  swatchBg: string;
  swatchAccent: string;
  pageBg: string;
  surfaceBg: string;
  surfaceMutedBg: string;
  borderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentBg: string;
  accentHoverBg: string;
  accentText: string;
  accentSoftBg: string;
  accentRing: string;
  // Board specific
  boardFrameBorder: string;
  cellDefaultBg: string;
  cellPeerBg: string;
  cellSameDigitBg: string;
  cellSelectedBg: string;
  cellHintTargetBg: string;
  cellHintRelatedBg: string;
  cellErrorBg: string;
  cellCompletedFlashBg: string;
  digitGivenText: string;
  digitUserText: string;
  digitErrorText: string;
  noteText: string;
  noteHighlightText: string;
  gridThinBorder: string;
  gridThickBorder: string;
}

export const THEMES: Record<ThemeId, ThemeTokens> = {
  editorial: {
    id: 'editorial',
    name: 'Papel Editorial',
    isDark: false,
    swatchBg: '#FAF9F6',
    swatchAccent: '#1D4ED8',
    pageBg: 'bg-[#FAF9F6]',
    surfaceBg: 'bg-white',
    surfaceMutedBg: 'bg-[#F2F0EB]',
    borderSubtle: 'border-[#E5E1D8]',
    textPrimary: 'text-[#18181B]',
    textSecondary: 'text-[#3F3F46]',
    textMuted: 'text-[#71717A]',
    accentBg: 'bg-[#1D4ED8]',
    accentHoverBg: 'hover:bg-[#1E40AF]',
    accentText: 'text-[#1D4ED8]',
    accentSoftBg: 'bg-[#EFF6FF]',
    accentRing: 'ring-[#1D4ED8]',
    boardFrameBorder: 'border-[#18181B]',
    cellDefaultBg: 'bg-white',
    cellPeerBg: 'bg-[#F3F2EE]',
    cellSameDigitBg: 'bg-[#DBEAFE]',
    cellSelectedBg: 'bg-[#BFDBFE]',
    cellHintTargetBg: 'bg-[#FEF3C7]',
    cellHintRelatedBg: 'bg-[#FEF9C3]/70',
    cellErrorBg: 'bg-[#FEE2E2]',
    cellCompletedFlashBg: 'bg-[#D1FAE5]',
    digitGivenText: 'text-[#18181B]',
    digitUserText: 'text-[#1D4ED8]',
    digitErrorText: 'text-[#DC2626]',
    noteText: 'text-[#71717A]',
    noteHighlightText: 'text-[#1D4ED8] font-bold',
    gridThinBorder: 'border-[#DDD8CE]',
    gridThickBorder: 'border-[#27272A]',
  },
  studio: {
    id: 'studio',
    name: 'Estúdio Claro',
    isDark: false,
    swatchBg: '#F8FAFC',
    swatchAccent: '#0F766E',
    pageBg: 'bg-[#F8FAFC]',
    surfaceBg: 'bg-white',
    surfaceMutedBg: 'bg-[#F1F5F9]',
    borderSubtle: 'border-[#E2E8F0]',
    textPrimary: 'text-[#0F172A]',
    textSecondary: 'text-[#334155]',
    textMuted: 'text-[#64748B]',
    accentBg: 'bg-[#0F766E]',
    accentHoverBg: 'hover:bg-[#115E59]',
    accentText: 'text-[#0F766E]',
    accentSoftBg: 'bg-[#CCFBF1]/70',
    accentRing: 'ring-[#0F766E]',
    boardFrameBorder: 'border-[#0F172A]',
    cellDefaultBg: 'bg-white',
    cellPeerBg: 'bg-[#F1F5F9]',
    cellSameDigitBg: 'bg-[#CCFBF1]',
    cellSelectedBg: 'bg-[#99F6E4]',
    cellHintTargetBg: 'bg-[#FEF3C7]',
    cellHintRelatedBg: 'bg-[#FEF9C3]/75',
    cellErrorBg: 'bg-[#FEE2E2]',
    cellCompletedFlashBg: 'bg-[#D1FAE5]',
    digitGivenText: 'text-[#0F172A]',
    digitUserText: 'text-[#0F766E]',
    digitErrorText: 'text-[#DC2626]',
    noteText: 'text-[#64748B]',
    noteHighlightText: 'text-[#0F766E] font-bold',
    gridThinBorder: 'border-[#CBD5E1]',
    gridThickBorder: 'border-[#1E293B]',
  },
  midnight: {
    id: 'midnight',
    name: 'Meia-Noite',
    isDark: true,
    swatchBg: '#0B1120',
    swatchAccent: '#38BDF8',
    pageBg: 'bg-[#0B1120]',
    surfaceBg: 'bg-[#111827]',
    surfaceMutedBg: 'bg-[#1E293B]',
    borderSubtle: 'border-[#1E293B]',
    textPrimary: 'text-[#F8FAFC]',
    textSecondary: 'text-[#CBD5E1]',
    textMuted: 'text-[#94A3B8]',
    accentBg: 'bg-[#0284C7]',
    accentHoverBg: 'hover:bg-[#0369A1]',
    accentText: 'text-[#38BDF8]',
    accentSoftBg: 'bg-[#0C4A6E]/55',
    accentRing: 'ring-[#38BDF8]',
    boardFrameBorder: 'border-[#475569]',
    cellDefaultBg: 'bg-[#111827]',
    cellPeerBg: 'bg-[#1A2436]',
    cellSameDigitBg: 'bg-[#0C4A6E]/80',
    cellSelectedBg: 'bg-[#0369A1]/75',
    cellHintTargetBg: 'bg-[#78350F]/80',
    cellHintRelatedBg: 'bg-[#78350F]/35',
    cellErrorBg: 'bg-[#7F1D1D]/75',
    cellCompletedFlashBg: 'bg-[#064E3B]/75',
    digitGivenText: 'text-[#F8FAFC]',
    digitUserText: 'text-[#38BDF8]',
    digitErrorText: 'text-[#FCA5A5]',
    noteText: 'text-[#94A3B8]',
    noteHighlightText: 'text-[#38BDF8] font-bold',
    gridThinBorder: 'border-[#283548]',
    gridThickBorder: 'border-[#64748B]',
  },
  sepia: {
    id: 'sepia',
    name: 'Sépia Noturno',
    isDark: true,
    swatchBg: '#1C1917',
    swatchAccent: '#F59E0B',
    pageBg: 'bg-[#1C1917]',
    surfaceBg: 'bg-[#262220]',
    surfaceMutedBg: 'bg-[#332E2B]',
    borderSubtle: 'border-[#3B3531]',
    textPrimary: 'text-[#F5F5F4]',
    textSecondary: 'text-[#D6D3D1]',
    textMuted: 'text-[#A8A29E]',
    accentBg: 'bg-[#D97706]',
    accentHoverBg: 'hover:bg-[#B45309]',
    accentText: 'text-[#FBBF24]',
    accentSoftBg: 'bg-[#78350F]/50',
    accentRing: 'ring-[#FBBF24]',
    boardFrameBorder: 'border-[#78716C]',
    cellDefaultBg: 'bg-[#262220]',
    cellPeerBg: 'bg-[#312C29]',
    cellSameDigitBg: 'bg-[#78350F]/70',
    cellSelectedBg: 'bg-[#92400E]/80',
    cellHintTargetBg: 'bg-[#065F46]/70',
    cellHintRelatedBg: 'bg-[#065F46]/35',
    cellErrorBg: 'bg-[#7F1D1D]/75',
    cellCompletedFlashBg: 'bg-[#064E3B]/75',
    digitGivenText: 'text-[#F5F5F4]',
    digitUserText: 'text-[#FBBF24]',
    digitErrorText: 'text-[#FCA5A5]',
    noteText: 'text-[#A8A29E]',
    noteHighlightText: 'text-[#FBBF24] font-bold',
    gridThinBorder: 'border-[#3F3935]',
    gridThickBorder: 'border-[#78716C]',
  },
};
