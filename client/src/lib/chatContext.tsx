import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface ChatContextType {
  isOpen: boolean;
  initialContext: string | null;
  openChat: (context?: string) => void;
  closeChat: () => void;
  clearContext: () => void;
}

const ChatContext = createContext<ChatContextType | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialContext, setInitialContext] = useState<string | null>(null);

  const openChat = useCallback((context?: string) => {
    if (context) {
      setInitialContext(context);
    }
    setIsOpen(true);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const clearContext = useCallback(() => {
    setInitialContext(null);
  }, []);

  return (
    <ChatContext.Provider value={{ isOpen, initialContext, openChat, closeChat, clearContext }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return context;
}
