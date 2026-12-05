export interface LoadingProps {
  message?: string;
  size?: 'small' | 'medium' | 'large';
  fullScreen?: boolean;
}

const Loading = ({ message, size = 'medium', fullScreen = false }: LoadingProps) => {
  const classes = ['loading', `loading-${size}`];
  if (fullScreen) classes.push('loading-fullscreen');

  return (
    <div className={classes.join(' ')} role="status" aria-live="polite">
      <span className="loading-spinner" aria-hidden="true" />
      {message !== undefined && <span className="loading-text">{message}</span>}
    </div>
  );
};

export default Loading;
