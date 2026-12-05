import type { ReactNode } from 'react';

export interface ButtonProps {
  label?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'danger' | 'outline-primary';
  disabled?: boolean;
  isLoading?: boolean;
  children?: ReactNode;
  className?: string;
}

const Button = ({
  label,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  isLoading = false,
  children,
  className = '',
}: ButtonProps) => {
  const classes = ['app-btn', `app-btn-${variant}`];
  if (className !== '') classes.push(className);
  if (isLoading) classes.push('app-btn-loading');

  return (
    <button
      type={type}
      className={classes.join(' ')}
      onClick={onClick}
      disabled={disabled || isLoading}
    >
      {isLoading && <span className="app-btn-spinner" aria-hidden="true" />}
      {children ?? label}
    </button>
  );
};

export default Button;
