import { Link, NavLink } from 'react-router-dom';
import { usePageTransition } from '@/context/TransitionContext';

function isModifiedEvent(event) {
  return (
    event.metaKey ||
    event.altKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.button !== 0
  );
}

export function TransitionLink({ to, onClick, target, children, ...props }) {
  const { navigateWithTransition } = usePageTransition();

  const handleClick = (event) => {
    if (onClick) onClick(event);
    if (
      event.defaultPrevented ||
      target === '_blank' ||
      isModifiedEvent(event)
    ) {
      return;
    }
    event.preventDefault();
    navigateWithTransition(to);
  };

  return (
    <Link to={to} target={target} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}

export function TransitionNavLink({ to, onClick, target, children, ...props }) {
  const { navigateWithTransition } = usePageTransition();

  const handleClick = (event) => {
    if (onClick) onClick(event);
    if (
      event.defaultPrevented ||
      target === '_blank' ||
      isModifiedEvent(event)
    ) {
      return;
    }
    event.preventDefault();
    navigateWithTransition(to);
  };

  return (
    <NavLink to={to} target={target} onClick={handleClick} {...props}>
      {children}
    </NavLink>
  );
}
