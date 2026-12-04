import { afterEach, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import Prototype from './Prototype';

afterEach(cleanup);

test('signup preview reaches verification and role selection without claiming email delivery', () => {
  render(<Prototype />);
  expect(screen.getByLabelText('Prototype notice').textContent).toContain('simulated');
  fireEvent.change(screen.getByLabelText(/^University email/), { target: { value: 'sample@csun.edu' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'sample-only' } });
  fireEvent.click(screen.getByRole('button', { name: 'Verify university email' }));
  expect(screen.getByText(/No email has been sent/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Continue demo to role selection' }));
  expect(screen.getByRole('heading', { name: 'How will you use Mentor & Me?' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Continue as student' })).toBeTruthy();
});

test('sign-in preview can return to signup', () => {
  render(<Prototype />);
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(screen.getByRole('heading', { name: 'Sign in to Mentor & Me' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
  expect(screen.getByRole('heading', { name: 'Create your account' })).toBeTruthy();
});
