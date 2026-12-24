import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AppProvider } from '../../context/AppContext';
import { DocumentChatPage } from '../DocumentChatPage';

function renderChat() {
  return render(
    <AppProvider>
      <DocumentChatPage />
    </AppProvider>
  );
}

describe('DocumentChatPage', () => {
  it('shows empty state initially and prompts to upload if no document is active', () => {
    renderChat();
    expect(screen.getByText(/Start a conversation/i)).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Explain this topic' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send/i }));

    expect(screen.getByTestId('chat-messages')).toHaveTextContent(/upload a PDF/i);
  });
});
