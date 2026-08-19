import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../button';

describe('Button', () => {
  it('renderiza o texto do children', () => {
    render(<Button>Fazer meu SOH Assessment™</Button>);
    expect(screen.getByRole('button', { name: /SOH Assessment/i })).toBeInTheDocument();
  });

  it('dispara onClick quando clicado', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Entrar</Button>);
    fireEvent.click(screen.getByRole('button', { name: /entrar/i }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('fica desabilitado e com aria-busy quando loading=true', () => {
    render(<Button loading>Enviando</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('não dispara onClick quando disabled', () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Indisponível
      </Button>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });
});
