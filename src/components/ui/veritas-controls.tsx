"use client";

import React from "react";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type VeritasButtonVariant = "primary" | "secondary" | "ghost" | "icon";
export type VeritasButtonSize = "sm" | "md" | "lg";

export interface VeritasButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: VeritasButtonVariant;
  size?: VeritasButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const SIZE_CLASSES: Record<VeritasButtonSize, string> = {
  sm: "min-h-[40px] px-3.5 py-2 text-xs gap-1.5",
  md: "min-h-[44px] px-5 py-2.5 text-sm gap-2",
  lg: "min-h-[48px] px-6 py-3 text-sm gap-2",
};

const ICON_SIZE_CLASSES: Record<VeritasButtonSize, string> = {
  sm: "h-10 w-10 p-0",
  md: "h-11 w-11 p-0",
  lg: "h-12 w-12 p-0",
};

/**
 * Botão reutilizável do Veritas (WCAG 2.2 AA).
 * Garante aparência inequivocamente clicável, área de toque de 44–48px,
 * foco visível e estados de hover, pressionado, desabilitado e carregamento.
 */
export function VeritasButton({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: VeritasButtonProps) {
  const isDisabled = disabled || loading;

  const variantClass =
    variant === "primary"
      ? "veritas-btn-primary"
      : variant === "secondary"
        ? "veritas-btn-secondary"
        : variant === "icon"
          ? "veritas-btn-secondary"
          : "veritas-btn-ghost";

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center font-medium select-none",
        variant === "icon" ? ICON_SIZE_CLASSES[size] : SIZE_CLASSES[size],
        variantClass,
        fullWidth && "w-full",
        className
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}

export interface VeritasOptionButtonProps {
  title: string;
  description?: string;
  meta?: string;
  badge?: string;
  icon?: React.ReactNode;
  selected?: boolean;
  disabled?: boolean;
  role?: "radio" | "button";
  indicator?: "check" | "chevron";
  onClick: () => void;
  className?: string;
}

/**
 * Botão de seleção / alternativa clicável (WCAG 2.2 AA).
 * Não depende apenas de cor: combina borda litúrgica, preenchimento suave
 * e marcador visual de confirmação (Check) ou seta direcional.
 */
export function VeritasOptionButton({
  title,
  description,
  meta,
  badge,
  icon,
  selected = false,
  disabled = false,
  role = "button",
  indicator = "check",
  onClick,
  className,
}: VeritasOptionButtonProps) {
  const ariaProps =
    role === "radio"
      ? { role: "radio" as const, "aria-checked": selected }
      : { "aria-pressed": selected };

  return (
    <button
      type="button"
      disabled={disabled}
      data-selected={selected ? "true" : "false"}
      onClick={onClick}
      {...ariaProps}
      className={cn(
        "veritas-option-btn group flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left sm:px-5 sm:py-4",
        disabled && "opacity-45 cursor-not-allowed",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        {icon && (
          <span
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors"
            style={{
              borderColor: selected
                ? "var(--color-liturgical)"
                : "var(--color-hairline)",
              backgroundColor: selected
                ? "var(--color-liturgical)"
                : "var(--color-surface-elevated)",
              color: selected
                ? "var(--color-liturgical-on)"
                : "var(--color-liturgical)",
            }}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "text-[15px] leading-snug transition-colors",
                selected ? "font-semibold" : "font-medium"
              )}
              style={{
                color: selected
                  ? "var(--color-liturgical)"
                  : "var(--color-text)",
              }}
            >
              {title}
            </span>
            {badge && (
              <span className="veritas-liturgical-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                {badge}
              </span>
            )}
          </div>

          {description && (
            <p
              className="text-xs leading-relaxed sm:text-[13px]"
              style={{ color: "var(--color-text-muted)" }}
            >
              {description}
            </p>
          )}

          {meta && (
            <p
              className="text-[11px] leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              {meta}
            </p>
          )}
        </div>
      </div>

      {/* Indicador de seleção acessível (não depende apenas de cor) */}
      {indicator === "check" ? (
        <span
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors"
          style={{
            borderColor: selected
              ? "var(--color-liturgical)"
              : "var(--color-border)",
            backgroundColor: selected
              ? "var(--color-liturgical)"
              : "transparent",
            color: "var(--color-liturgical-on)",
          }}
          aria-hidden="true"
        >
          {selected && <Check className="h-3 w-3" strokeWidth={2.75} />}
        </span>
      ) : (
        <span className="flex shrink-0 items-center gap-2">
          {selected && (
            <span
              className="flex h-5 w-5 items-center justify-center rounded-full"
              style={{
                backgroundColor: "var(--color-liturgical)",
                color: "var(--color-liturgical-on)",
              }}
              aria-hidden="true"
            >
              <Check className="h-3 w-3" strokeWidth={2.75} />
            </span>
          )}
          <ChevronRight
            className="h-4 w-4 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
            style={{ color: "var(--color-liturgical)" }}
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </span>
      )}
    </button>
  );
}

export interface VeritasTabItem<T extends string> {
  id: T;
  label: string;
  shortLabel?: string;
  count?: number;
  disabled?: boolean;
}

export interface VeritasTabsProps<T extends string> {
  tabs: VeritasTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Abas acessíveis (WCAG 2.2 AA) com navegação por setas do teclado (← / →).
 */
export function VeritasTabs<T extends string>({
  tabs,
  activeId,
  onChange,
  ariaLabel,
  className,
}: VeritasTabsProps<T>) {
  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const enabled = tabs
      .map((t, i) => ({ t, i }))
      .filter(({ t }) => !t.disabled);
    const pos = enabled.findIndex((x) => x.i === idx);
    if (pos === -1) return;

    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = enabled[(pos + 1) % enabled.length];
      onChange(next.t.id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = enabled[(pos - 1 + enabled.length) % enabled.length];
      onChange(prev.t.id);
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full items-center gap-1.5 rounded-xl border p-1.5",
        className
      )}
      style={{
        backgroundColor: "var(--color-surface-elevated)",
        borderColor: "var(--color-hairline)",
      }}
    >
      {tabs.map((tab, idx) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={tab.disabled}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              "flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all sm:text-sm",
              tab.disabled && "opacity-45 cursor-not-allowed"
            )}
            style={
              isActive
                ? {
                    backgroundColor: "var(--color-surface)",
                    color: "var(--color-liturgical)",
                    boxShadow: "0 1px 3px rgba(31, 28, 25, 0.08)",
                    border: "1px solid var(--color-liturgical-border)",
                  }
                : {
                    backgroundColor: "transparent",
                    color: "var(--color-text-muted)",
                    border: "1px solid transparent",
                  }
            }
          >
            <span className="truncate">{tab.label}</span>
            {typeof tab.count === "number" && (
              <span className="text-[11px] opacity-70">({tab.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
