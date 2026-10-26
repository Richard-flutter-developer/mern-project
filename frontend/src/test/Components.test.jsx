import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/StatusBadge';
import { StatCard } from '../components/common/StatCard';
import { formatINR, formatDate, formatPhone } from '../utils/formatters';
import { Users2 } from 'lucide-react';

describe('Frontend Formatter Utilities', () => {
  it('formats Indian Rupee amounts correctly with symbol', () => {
    expect(formatINR(125000)).toContain('1,25,000');
    expect(formatINR(0)).toBe('₹0');
    expect(formatINR(null)).toBe('₹0');
  });

  it('formats dates consistently', () => {
    const formatted = formatDate('2026-10-26T10:00:00Z');
    expect(formatted).toMatch(/26/);
    expect(formatted).toMatch(/2026/);
  });

  it('formats 10-digit Indian phone numbers', () => {
    expect(formatPhone('9876543210')).toBe('+91 98765 43210');
  });
});

describe('Common UI Components', () => {
  it('renders Button component with label and triggers onClick', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Save Project</Button>);

    const button = screen.getByRole('button', { name: /save project/i });
    expect(button).toBeInTheDocument();
    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders Button in loading state and disables clicks', () => {
    const handleClick = vi.fn();
    render(<Button isLoading onClick={handleClick}>Submit</Button>);

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('renders StatusBadge with capitalized text', () => {
    render(<StatusBadge status="In Progress" />);
    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });

  it('renders StatCard with title, value, and subtitle', () => {
    render(
      <StatCard
        title="Active Projects"
        value={8}
        subtitle="3 running in Thillai Nagar"
        icon={Users2}
        variant="emerald"
      />
    );

    expect(screen.getByText('Active Projects')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('3 running in Thillai Nagar')).toBeInTheDocument();
  });
});
