import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Heart, Send, X, MessageCircle, Sparkles, ChevronRight, ChevronLeft, Check } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useChatContext } from "@/lib/chatContext";
import logoMascot from "@assets/generated_images/soft_girl_mascot_logo.png";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface SurveyAnswers {
  // Batch 1 — Dream Discovery
  tripType: string;
  destinationRegion: string;
  travelStyle: string;
  // Batch 2 — Travel Profile
  groupSize: string;
  travelExperience: string;
  topPriority: string;
  // Batch 3 — Budget & Readiness
  budgetPerPerson: string;
  bookingTimeline: string;
  shoppingAround: string;
  // Batch 4 — Contact
  name: string;
  email: string;
  phone: string;
  additionalNotes: string;
}

const BATCH_CONFIG = [
  {
    batch: 1,
    title: "Let's dream a little ✨",
    subtitle: "Tell me what kind of escape you're craving",
    questions: [
      {
        key: "tripType",
        label: "What kind of trip is this?",
        options: [
          { value: "solo", label: "Solo Escape", emoji: "🌟" },
          { value: "couple", label: "Couple's Getaway", emoji: "💑" },
          { value: "girls_trip", label: "Girls Trip", emoji: "👯‍♀️" },
          { value: "honeymoon", label: "Honeymoon", emoji: "💍" },
          { value: "bachelorette", label: "Bachelorette", emoji: "🥂" },
          { value: "family", label: "Family Vacation", emoji: "👨‍👩‍👧‍👦" },
        ],
      },
      {
        key: "destinationRegion",
        label: "Where are you feeling pulled?",
        options: [
          { value: "caribbean_islands", label: "Caribbean / Islands", emoji: "🏝️" },
          { value: "hawaii", label: "Hawaii", emoji: "🌺" },
          { value: "europe", label: "Europe", emoji: "🗼" },
          { value: "mexico_central", label: "Mexico / Central America", emoji: "🌮" },
          { value: "domestic_us", label: "Domestic US", emoji: "🇺🇸" },
          { value: "surprise_me", label: "Surprise Me!", emoji: "✨" },
        ],
      },
      {
        key: "travelStyle",
        label: "What's your ideal travel vibe?",
        options: [
          { value: "beach_relax", label: "Beach & Relax", emoji: "🏖️" },
          { value: "luxury_pampering", label: "Luxury & Pampering", emoji: "💆‍♀️" },
          { value: "adventure_outdoors", label: "Adventure & Outdoors", emoji: "🧗‍♀️" },
          { value: "culture_food", label: "Culture & Food", emoji: "🍷" },
          { value: "nightlife_party", label: "Nightlife & Party", emoji: "🪩" },
          { value: "mix_of_everything", label: "Mix of Everything", emoji: "🌈" },
        ],
      },
    ],
  },
  {
    batch: 2,
    title: "Tell me about your crew",
    subtitle: "So I can find the perfect fit for everyone",
    questions: [
      {
        key: "groupSize",
        label: "How many people are traveling?",
        options: [
          { value: "just_me", label: "Just Me", emoji: "🙋‍♀️" },
          { value: "2_people", label: "2 People", emoji: "👫" },
          { value: "3_4", label: "3 – 4", emoji: "👯" },
          { value: "5_7", label: "5 – 7", emoji: "🎉" },
          { value: "8_plus", label: "8 or More", emoji: "🥳" },
        ],
      },
      {
        key: "travelExperience",
        label: "How seasoned a traveler are you?",
        options: [
          { value: "first_big_trip", label: "This is my first big trip!", emoji: "🌱" },
          { value: "occasional", label: "I travel occasionally", emoji: "✈️" },
          { value: "frequent", label: "I travel pretty often", emoji: "🗺️" },
          { value: "world_explorer", label: "I've been everywhere", emoji: "🌍" },
        ],
      },
      {
        key: "topPriority",
        label: "What matters most to you?",
        options: [
          { value: "all_inclusive_ease", label: "All-Inclusive Ease", emoji: "🍹" },
          { value: "unique_experiences", label: "Unique Experiences", emoji: "💎" },
          { value: "best_value", label: "Best Value for Money", emoji: "💰" },
          { value: "full_luxury", label: "Full Luxury Experience", emoji: "👑" },
          { value: "safety_comfort", label: "Safety & Comfort", emoji: "🛡️" },
        ],
      },
    ],
  },
  {
    batch: 3,
    title: "Let's talk numbers",
    subtitle: "No judgment — this helps me find you the best options",
    questions: [
      {
        key: "budgetPerPerson",
        label: "What's your budget per person?",
        options: [
          { value: "under_1500", label: "Under $1,500", emoji: "💵" },
          { value: "1500_3000", label: "$1,500 – $3,000", emoji: "💵💵" },
          { value: "3000_5000", label: "$3,000 – $5,000", emoji: "💵💵💵" },
          { value: "5000_plus", label: "$5,000+", emoji: "💎" },
          { value: "flexible", label: "Flexible / Depends", emoji: "🤷‍♀️" },
        ],
      },
      {
        key: "bookingTimeline",
        label: "How soon are you looking to travel?",
        options: [
          { value: "ready_now", label: "Ready to book NOW!", emoji: "🚀" },
          { value: "within_30_days", label: "Within 30 days", emoji: "📅" },
          { value: "2_3_months", label: "2 – 3 months out", emoji: "🗓️" },
          { value: "6_months_plus", label: "6+ months out", emoji: "⏳" },
          { value: "just_exploring", label: "Just exploring ideas", emoji: "💭" },
        ],
      },
      {
        key: "shoppingAround",
        label: "Are you shopping around?",
        options: [
          { value: "first_stop", label: "You're my first stop!", emoji: "⭐" },
          { value: "comparing_few", label: "Looking at a few options", emoji: "🔍" },
          { value: "price_checking", label: "Price checking everywhere", emoji: "🧮" },
          { value: "ready_to_commit", label: "Ready to commit today", emoji: "✅" },
        ],
      },
    ],
  },
];

function OptionCard({
  option,
  selected,
  onClick,
}: {
  option: { value: string; label: string; emoji: string };
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative w-full text-left p-3 rounded-xl border-2 transition-all duration-150 flex items-center gap-2.5 group ${
        selected
          ? "border-primary bg-primary/10 shadow-sm"
          : "border-border bg-card hover:border-primary/50 hover:bg-primary/5"
      }`}
      data-testid={`option-${option.value}`}
    >
      <span className="text-lg leading-none shrink-0">{option.emoji}</span>
      <span className={`text-sm font-medium leading-tight ${selected ? "text-primary" : "text-foreground"}`}>
        {option.label}
      </span>
      {selected && (
        <Check className="w-3.5 h-3.5 text-primary ml-auto shrink-0" />
      )}
    </button>
  );
}

export function SurveyChat() {
  const { isOpen, initialContext, openChat, closeChat, clearContext } = useChatContext();

  const [phase, setPhase] = useState<"survey" | "chat">("survey");
  const [currentBatch, setCurrentBatch] = useState(1);

  const [answers, setAnswers] = useState<SurveyAnswers>({
    tripType: "", destinationRegion: "", travelStyle: "",
    groupSize: "", travelExperience: "", topPriority: "",
    budgetPerPerson: "", bookingTimeline: "", shoppingAround: "",
    name: "", email: "", phone: "", additionalNotes: "",
  });

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [hasSentInitialContext, setHasSentInitialContext] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const currentBatchConfig = BATCH_CONFIG.find((b) => b.batch === currentBatch);

  const getBatchAnswers = (batch: number) => {
    if (batch === 1) return [answers.tripType, answers.destinationRegion, answers.travelStyle];
    if (batch === 2) return [answers.groupSize, answers.travelExperience, answers.topPriority];
    if (batch === 3) return [answers.budgetPerPerson, answers.bookingTimeline, answers.shoppingAround];
    return [];
  };

  const isBatchComplete = (batch: number) => {
    if (batch <= 3) return getBatchAnswers(batch).every((a) => a !== "");
    return answers.name.trim().length >= 2 && (answers.email.trim() !== "" || answers.phone.trim() !== "");
  };

  const setAnswer = (key: keyof SurveyAnswers, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (currentBatch < 4) setCurrentBatch((b) => b + 1);
  };

  const handleBack = () => {
    if (currentBatch > 1) setCurrentBatch((b) => b - 1);
  };

  const handleStartChat = async () => {
    setIsStarting(true);
    try {
      const response = await apiRequest("POST", "/api/survey/sessions", { surveyAnswers: answers });
      const data = await response.json();
      setSessionId(data.sessionId);
      setMessages([{ role: "assistant", content: data.message }]);
      setPhase("chat");

      if (initialContext && !hasSentInitialContext) {
        setHasSentInitialContext(true);
        setTimeout(() => sendMessage(initialContext, data.sessionId), 1200);
      }
    } catch (error) {
      console.error("Failed to start session:", error);
    } finally {
      setIsStarting(false);
    }
  };

  const sendMessage = async (customMessage?: string, overrideSessionId?: string) => {
    const messageToSend = customMessage || input.trim();
    const currentSessionId = overrideSessionId || sessionId;
    if (!messageToSend || !currentSessionId || isLoading) return;
    if (!customMessage) setInput("");
    setMessages((prev) => [...prev, { role: "user", content: messageToSend }]);
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", `/api/survey/sessions/${currentSessionId}/messages`, { message: messageToSend });
      const data = await response.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.message }]);
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    closeChat();
    clearContext();
    setPhase("survey");
    setCurrentBatch(1);
    setAnswers({ tripType: "", destinationRegion: "", travelStyle: "", groupSize: "", travelExperience: "", topPriority: "", budgetPerPerson: "", bookingTimeline: "", shoppingAround: "", name: "", email: "", phone: "", additionalNotes: "" });
    setSessionId(null);
    setMessages([]);
    setHasSentInitialContext(false);
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => openChat()}
        className="fixed bottom-6 right-6 z-50 rounded-full shadow-lg bg-primary hover:bg-primary/90 gap-2"
        size="lg"
        data-testid="button-open-chat"
      >
        <MessageCircle className="h-5 w-5" />
        Chat with Yul
        <Heart className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 z-50 w-[400px] shadow-2xl border-primary/20 overflow-hidden" data-testid="survey-chat-widget">
      {/* Header */}
      <CardHeader className="bg-primary text-primary-foreground rounded-t-md flex flex-row items-center justify-between gap-2 py-3 px-4 shrink-0">
        <div className="flex items-center gap-2">
          <img src={logoMascot} alt="Yul" className="h-8 w-8 rounded-full border-2 border-white/30" />
          <div>
            <CardTitle className="text-sm font-semibold leading-none">Meet Yul</CardTitle>
            {phase === "survey" && (
              <p className="text-xs text-white/70 mt-0.5">Step {currentBatch} of 4</p>
            )}
            {phase === "chat" && (
              <p className="text-xs text-white/70 mt-0.5">Your travel concierge</p>
            )}
          </div>
        </div>
        <Button size="icon" variant="ghost" className="text-primary-foreground h-7 w-7 hover:bg-white/20" onClick={handleClose} data-testid="button-close-chat">
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>

      {/* Progress bar */}
      {phase === "survey" && (
        <div className="h-1 bg-primary/10">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${(currentBatch / 4) * 100}%` }}
          />
        </div>
      )}

      <CardContent className="p-0">
        {/* ── SURVEY PHASE ── */}
        {phase === "survey" && currentBatch <= 3 && currentBatchConfig && (
          <div className="flex flex-col h-[500px]">
            <ScrollArea className="flex-1 px-4 py-3">
              <div className="space-y-1 mb-3">
                <h3 className="text-base font-bold text-foreground">{currentBatchConfig.title}</h3>
                <p className="text-xs text-muted-foreground">{currentBatchConfig.subtitle}</p>
              </div>
              <div className="space-y-5">
                {currentBatchConfig.questions.map((q) => (
                  <div key={q.key} className="space-y-2">
                    <p className="text-sm font-semibold text-foreground">{q.label}</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {q.options.map((opt) => (
                        <OptionCard
                          key={opt.value}
                          option={opt}
                          selected={answers[q.key as keyof SurveyAnswers] === opt.value}
                          onClick={() => setAnswer(q.key as keyof SurveyAnswers, opt.value)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="border-t px-4 py-3 flex gap-2 shrink-0">
              {currentBatch > 1 && (
                <Button variant="outline" size="sm" onClick={handleBack} className="gap-1" data-testid="button-survey-back">
                  <ChevronLeft className="h-4 w-4" /> Back
                </Button>
              )}
              <Button
                className="flex-1 gap-1"
                size="sm"
                disabled={!isBatchComplete(currentBatch)}
                onClick={handleNext}
                data-testid="button-survey-next"
              >
                {currentBatch === 3 ? "Almost there!" : "Next"}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ── BATCH 4 — Contact ── */}
        {phase === "survey" && currentBatch === 4 && (
          <div className="flex flex-col h-[500px]">
            <ScrollArea className="flex-1 px-4 py-3">
              <div className="space-y-1 mb-4">
                <h3 className="text-base font-bold">Last step — let's meet!</h3>
                <p className="text-xs text-muted-foreground">Yul will use everything you've shared to personalize your experience</p>
              </div>

              {/* Answers recap */}
              <div className="bg-primary/5 rounded-xl p-3 mb-4 space-y-1.5">
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">Your Travel Profile</p>
                {[
                  { label: "Trip type", value: answers.tripType.replace(/_/g, " ") },
                  { label: "Destination", value: answers.destinationRegion.replace(/_/g, " ") },
                  { label: "Vibe", value: answers.travelStyle.replace(/_/g, " ") },
                  { label: "Group", value: answers.groupSize.replace(/_/g, " ") },
                  { label: "Budget/person", value: answers.budgetPerPerson.replace(/_/g, " ") },
                  { label: "Timeline", value: answers.bookingTimeline.replace(/_/g, " ") },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between text-xs">
                    <span className="text-muted-foreground capitalize">{item.label}</span>
                    <span className="font-medium capitalize">{item.value || "—"}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-foreground">Your name *</label>
                  <Input
                    className="mt-1 h-9 text-sm"
                    placeholder="First name"
                    value={answers.name}
                    onChange={(e) => setAnswer("name", e.target.value)}
                    data-testid="input-survey-name"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-semibold text-foreground">Email</label>
                    <Input
                      className="mt-1 h-9 text-sm"
                      placeholder="you@example.com"
                      type="email"
                      value={answers.email}
                      onChange={(e) => setAnswer("email", e.target.value)}
                      data-testid="input-survey-email"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-foreground">Phone</label>
                    <Input
                      className="mt-1 h-9 text-sm"
                      placeholder="+1 (555) 000"
                      type="tel"
                      value={answers.phone}
                      onChange={(e) => setAnswer("phone", e.target.value)}
                      data-testid="input-survey-phone"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground">Anything specific? (optional)</label>
                  <Textarea
                    className="mt-1 text-sm resize-none"
                    rows={3}
                    placeholder="Special occasion, dietary needs, accessibility, dream activities..."
                    value={answers.additionalNotes}
                    onChange={(e) => setAnswer("additionalNotes", e.target.value)}
                    data-testid="input-survey-notes"
                  />
                </div>
              </div>
            </ScrollArea>
            <div className="border-t px-4 py-3 flex gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={handleBack} className="gap-1" data-testid="button-survey-back-4">
                <ChevronLeft className="h-4 w-4" /> Back
              </Button>
              <Button
                className="flex-1 gap-1"
                size="sm"
                disabled={!isBatchComplete(4) || isStarting}
                onClick={handleStartChat}
                data-testid="button-survey-start-chat"
              >
                {isStarting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Starting…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Chat with Yul!
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* ── CHAT PHASE ── */}
        {phase === "chat" && (
          <>
            <ScrollArea className="h-[420px] p-4">
              {isStarting ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-pulse text-muted-foreground text-sm">Yul is reading your profile…</div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      {msg.role === "assistant" && (
                        <img src={logoMascot} alt="Yul" className="w-6 h-6 rounded-full mr-2 mt-1 shrink-0" />
                      )}
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-muted rounded-bl-sm"
                        }`}
                        data-testid={`message-${msg.role}-${i}`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <img src={logoMascot} alt="Yul" className="w-6 h-6 rounded-full mr-2 mt-1 shrink-0" />
                      <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-2.5">
                        <div className="flex gap-1 items-center h-4">
                          <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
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
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Type your message…"
                disabled={isLoading || isStarting}
                className="flex-1 h-9"
                data-testid="input-chat-message"
              />
              <Button
                onClick={() => sendMessage()}
                disabled={isLoading || isStarting || !input.trim()}
                size="icon"
                className="h-9 w-9"
                data-testid="button-send-message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
