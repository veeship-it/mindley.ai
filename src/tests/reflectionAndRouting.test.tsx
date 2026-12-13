import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute } from '../layouts/ProtectedRoute';
import { ReflectionSpacePage } from '../pages/app/ReflectionSpacePage';

describe('ProtectedRoute and ReflectionSpacePage safety flow', () => {
  it('redirects unauthenticated users away from protected routes to /auth', async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Private Dashboard</div>
                </ProtectedRoute>
              }
            />
            <Route path="/auth" element={<div>Auth Gate</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(await screen.findByText('Auth Gate')).toBeInTheDocument();
  });

  it('requires explicit AI consent and triggers safety intervention on high-risk text', async () => {
    localStorage.setItem('mindely_demo_session_active', 'true');

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/reflection']}>
          <Routes>
            <Route path="/reflection" element={<ReflectionSpacePage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );

    const textarea = await screen.findByLabelText('Your reflection');
    fireEvent.change(textarea, {
      target: { value: 'I feel overwhelmed by everything today and want to pause.' },
    });

    // Without consent checkbox checked, clicking Invite AI Reflection shows consent error
    fireEvent.click(screen.getByRole('button', { name: /Invite AI Reflection/i }));
    expect(
      await screen.findByText(/confirm explicit AI consent/i),
    ).toBeInTheDocument();

    // Check consent and enter high-risk text -> immediate deterministic safety intervention
    const consentBox = screen.getByRole('checkbox');
    fireEvent.click(consentBox);
    fireEvent.change(textarea, {
      target: { value: 'I want to hurt myself tonight and do not feel safe.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Invite AI Reflection/i }));

    expect(
      await screen.findByText(/You deserve real human care right now/i),
    ).toBeInTheDocument();
  });
});
