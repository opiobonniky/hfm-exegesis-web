import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PrologueCard } from './PrologueCard';

vi.mock('@/components/languages/hardcodedTranslate', () => ({ tt: (text: string) => text }));

describe('admin prologue card', () => {
  it('shows compact content with creation and update audit details', () => {
    render(
      <PrologueCard
        item={{
          bookName: 'Genesis',
          title: 'Beginnings and Covenant',
          summary: 'God creates the heavens and the earth.',
          author: 'Moses',
          keyTheme: 'Creation and covenant',
          chapters: 50,
          createdOn: '2026-01-01T00:00:00.000Z',
          updatedOn: '2026-02-01T00:00:00.000Z',
          createdByName: 'Ada Lovelace',
          updatedByName: 'Boni Brief',
        }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onView={vi.fn()}
      />,
    );

    expect(screen.getByText('Beginnings and Covenant')).toBeInTheDocument();
    expect(screen.getByText('God creates the heavens and the earth.')).toBeInTheDocument();
    expect(screen.getByText(/Created By/).textContent).toContain('Ada Lovelace');
    expect(screen.getByText(/Updated/).textContent).toContain('Boni Brief');
    expect(screen.getByText(/Created By/).textContent).toContain('2026');
    expect(screen.getByText(/Updated/).textContent).toContain('2026');
  });
});
