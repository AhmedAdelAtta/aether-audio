import type { ComponentProps, ComponentPropsWithoutRef } from 'react'

import { Link } from 'react-router'

import styles from './Button.module.css'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

type ButtonSize = 'small' | 'medium' | 'large'

interface SharedButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
}

type ButtonProps = ComponentPropsWithoutRef<'button'> & SharedButtonProps

type ButtonLinkProps = ComponentProps<typeof Link> & SharedButtonProps

function getButtonClassName(variant: ButtonVariant, size: ButtonSize, className = '') {
  return [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ')
}

export function Button({
  variant = 'primary',
  size = 'medium',
  className,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button {...props} type={type} className={getButtonClassName(variant, size, className)}>
      {children}
    </button>
  )
}

export function ButtonLink({
  variant = 'primary',
  size = 'medium',
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link {...props} data-button="" className={getButtonClassName(variant, size, className)}>
      {children}
    </Link>
  )
}
