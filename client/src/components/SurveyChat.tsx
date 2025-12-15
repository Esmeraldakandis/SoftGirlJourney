import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Heart, Send, X, MessageCircle, Sparkles, Plane, Compass } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useChatContext } from "@/lib/chatContext";
import logoMascot from "@assets/generated_images/soft_girl_mascot_logo.png";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function SurveyChat() {
  const { isOpen, initialContext, openChat, closeChat, clearContext } = useChatContext();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [hasSentInitialContext, setHasSentInitialContext] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startSession = async () => {
    setIsStarting(true);
    try {
      const response = await apiRequest("POST", "/api/survey/sessions");
      const data = await response.json();
      setSessionId(data.sessionId);
      setMessages([{ role: "assistant", content: data.message }]);
      return data.sessionId;
    } catch (error) {
      console.error("Failed to start session:", error);
      return null;
    } finally {
      setIsStarting(false);
    }
  };

  const sendMessage = async (customMessage?: string, overrideSessionId?: string) => {
    const messageToSend = customMessage || input.trim();
    const currentSessionId = overrideSessionId || sessionId;
    if (!messageToSend || !currentSessionId || isLoading) return;

    if (!customMessage) setInput("");
    setMessages(prev => [...prev, { role: "user", content: messageToSend }]);
    setIsLoading(true);
    setShowQuickActions(false);

    try {
      const response = await apiRequest("POST", `/api/survey/sessions/${currentSessionId}/messages`, {
        message: messageToSend
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.message }]);
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: "browse" | "custom") => {
    const message = action === "browse" 
      ? "I'd love to see what tour packages you have!"
      : "I want to plan a custom trip that's just for me!";
    sendMessage(message);
  };

  useEffect(() => {
    const initializeChat = async () => {
      if (isOpen && !sessionId && !isStarting) {
        const newSessionId = await startSession();
        
        if (newSessionId && initialContext && !hasSentInitialContext) {
          setHasSentInitialContext(true);
          setTimeout(() => {
            sendMessage(initialContext, newSessionId);
          }, 1000);
        }
      }
    };
    
    initializeChat();
  }, [isOpen, sessionId, isStarting, initialContext, hasSentInitialContext]);

  useEffect(() => {
    if (!isOpen) {
      setHasSentInitialContext(false);
    }
  }, [isOpen]);

  const handleOpen = () => {
    openChat();
  };

  const handleClose = () => {
    closeChat();
    clearContext();
    setSessionId(null);
    setMessages([]);
    setShowQuickActions(true);
    setHasSentInitialContext(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-50 rounded-full shadow-lg bg-primary hover-elevate"
        size="lg"
        data-testid="button-open-chat"
      >
        <MessageCircle className="mr-2 h-5 w-5" />
        Chat with Yul
        <Heart className="ml-2 h-4 w-4" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 z-50 w-96 shadow-2xl border-primary/20" data-testid="survey-chat-widget">
      <CardHeader className="bg-primary text-primary-foreground rounded-t-md flex flex-row items-center justify-between gap-2 py-3">
        <div className="flex items-center gap-2">
          <img src={logoMascot} alt="Yul" className="h-8 w-8 rounded-full" />
          <CardTitle className="text-lg font-semibold">Meet Yul</CardTitle>
          <Heart className="h-4 w-4" />
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="text-primary-foreground"
          onClick={handleClose}
          data-testid="button-close-chat"
        >
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-80 p-4">
          {isStarting ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-pulse text-muted-foreground">
                Yul is typing...
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                    data-testid={`message-${msg.role}-${i}`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              
              {showQuickActions && messages.length > 0 && !isLoading && !initialContext && (
                <div className="flex flex-col gap-2 mt-4">
                  <p className="text-xs text-muted-foreground text-center">Quick options:</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs"
                      onClick={() => handleQuickAction("browse")}
                      data-testid="button-browse-tours"
                    >
                      <Plane className="h-3 w-3 mr-1" />
                      Browse Tours
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs"
                      onClick={() => handleQuickAction("custom")}
                      data-testid="button-custom-trip"
                    >
                      <Compass className="h-3 w-3 mr-1" />
                      Custom Trip
                    </Button>
                  </div>
                </div>
              )}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg px-4 py-2 text-sm animate-pulse">
                    Yul is typing...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>
        <div className="border-t p-3 flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={isLoading || isStarting}
            className="flex-1"
            data-testid="input-chat-message"
          />
          <Button
            onClick={() => sendMessage()}
            disabled={isLoading || isStarting || !input.trim()}
            size="icon"
            data-testid="button-send-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
