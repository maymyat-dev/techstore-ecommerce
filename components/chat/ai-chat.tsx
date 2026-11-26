"use client";

import { Sparkles, ArrowUp } from "lucide-react";
import type { ProductCardData } from "@/types/product";
import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

import { ProductCard } from "../products/product-card";
import SuggestionGrid from "./suggestion-grid";
import { ProductComparison } from "./product-comparison";
import type { ComparisonProduct } from "@/ai/tools/compareProducts";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: ProductCardData[];
  comparison?: ComparisonProduct[];
  createdAt: string;
};

const createInitialMessage = (): Message => ({
  id: "welcome-message",
  role: "assistant",
  content:
    "Welcome to TechStore AI! Tell me what you're looking for, and I'll help you find the right product.",
  createdAt: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
});

export default function AiChat() {
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<Message[]>(() => [
    createInitialMessage(),
  ]);
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const sendAudioRef = useRef<HTMLAudioElement | null>(null);
  const receiveAudioRef = useRef<HTMLAudioElement | null>(null);

  const getCurrentTime = () =>
    new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  useEffect(() => {
    sendAudioRef.current = new Audio("/sounds/send.mp3");
    receiveAudioRef.current = new Audio("/sounds/receive.mp3");
  }, []);

  const playSound = (type: "send" | "receive") => {
    const audio =
      type === "send" ? sendAudioRef.current : receiveAudioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch(() => { });
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      150;

    if (isNearBottom || loading) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const sendMessage = async (input: string) => {
    const trimmedInput = input.trim();
    if (!trimmedInput || loading) return;

    playSound("send");

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedInput,
      createdAt: getCurrentTime(),
    };

    const historyWithContext = messages.map((msg) => {
      if (
        msg.role === "assistant" &&
        (msg.products?.length || msg.comparison)
      ) {

        const minimalProducts = msg.products?.map((p) => ({
          id: p.productId,
          variantId: p.variantId,
          title: p.title,
          price: p.price,
        }));

        return {
          ...msg,
          content: `${msg.content}\n\n[SYSTEM_CONTEXT:\n${JSON.stringify({
            products: minimalProducts,
            comparison: msg.comparison,
          })}\n]`,
        };
      }
      return msg;
    });

    const finalMessages = [...historyWithContext, userMessage];

    setMessages((prev) => [...prev, userMessage]);
    setChatInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ messages: finalMessages }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();
      console.log("CHAT RESPONSE:", data);

      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          data.text ||
          (data.comparison
            ? "Here is your product comparison:"
            : data.products?.length
              ? "Here are some products I found:"
              : "Sorry, I couldn't find anything that matches your request 😢"),
        products: data.products || [],
        comparison: data.comparison,
        createdAt: getCurrentTime(),
      };

      setMessages((prev) => [...prev, aiMessage]);
      playSound("receive");
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            "⚠️ Rate limit reached or connection issue, please try again later. Thank you for your patience.",
          createdAt: getCurrentTime(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(chatInput);
  };

  const handleSuggestionClick = (value: string) => {
    sendMessage(value);
  };

  return (
    <section
      aria-label="TechStore AI shopping assistant"
      className="mx-auto flex h-[80dvh] w-full max-w-4xl flex-col px-4"
    >

      <div
        ref={containerRef}
        className="min-h-0 flex-1 overflow-y-auto no-scrollbar"
      >
        {messages.length === 1 && !loading ? (
          <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center py-10">
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Find your next favorite tech.
              </h2>

              <p className="mx-auto mt-3 max-w-md text-muted-foreground">
                Discover products, compare specifications,
                and find the perfect fit.
              </p>
            </div>

            <SuggestionGrid onSelect={handleSuggestionClick} />
          </div>
        ) : (
          <div
            role="log"
            aria-label="Conversation"
            className="space-y-8 py-6"
          >
            {messages
              .filter((message) => message.id !== "welcome-message")
              .map((message) => {
                const isUser = message.role === "user";

                return (
                  <article
                    key={message.id}
                    aria-label={isUser ? "You" : "TechStore AI"}
                    className={
                      isUser ? "flex justify-end" : "min-w-0"
                    }
                  >
                    <div
                      className={
                        isUser
                          ? "min-w-0 max-w-[85%] space-y-2"
                          : "min-w-0 space-y-3"
                      }
                    >
                      {!isUser && (
                        <p className="font-semibold">TechStore AI</p>
                      )}

                      <div
                        className={
                          isUser
                            ? "rounded-2xl bg-secondary px-4 py-3"
                            : "space-y-4"
                        }
                      >
                        <div className="wrap-break-word">
                          <ReactMarkdown
                            components={{
                              p: ({ children }) => (
                                <p className="mb-3 last:mb-0">
                                  {children}
                                </p>
                              ),
                              ul: ({ children }) => (
                                <ul className="my-3 list-disc space-y-1 pl-5">
                                  {children}
                                </ul>
                              ),
                              ol: ({ children }) => (
                                <ol className="my-3 list-decimal space-y-1 pl-5">
                                  {children}
                                </ol>
                              ),
                              a: ({ children, ...props }) => (
                                <a
                                  {...props}
                                  className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
                                >
                                  {children}
                                </a>
                              ),
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>

                        {message.comparison &&
                          message.comparison.length >= 2 && (
                            <div
                              role="region"
                              aria-label="Product comparison"
                              tabIndex={0}
                              className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-ring"
                            >
                              <ProductComparison
                                products={message.comparison}
                              />
                            </div>
                          )}

                        {!!message.products?.length && (
                          <div
                            role="region"
                            aria-label="Recommended products"
                            tabIndex={0}
                            className="flex snap-x gap-3 overflow-x-auto scroll-thin py-2 focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            {message.products.map((product) => (
                              <div
                                key={product.variantId}
                                className="w-48 shrink-0 snap-start"
                              >
                                <ProductCard product={product} isChat />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <p
                        className={`text-xs text-muted-foreground ${isUser ? "text-right" : ""
                          }`}
                      >
                        {message.createdAt}
                      </p>
                    </div>
                  </article>
                );
              })}

            {loading && (
              <div role="status" className="space-y-2">
                <p className="font-semibold">TechStore AI</p>

                <p className="text-muted-foreground motion-safe:animate-pulse">
                  Finding the right products for you...
                </p>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="mx-auto w-full max-w-3xl shrink-0 py-4">
        <form
  onSubmit={handleSubmit}
  className="flex items-center gap-3 rounded-2xl border bg-card p-2 focus-within:ring-2 focus-within:ring-ring"
>
          <label htmlFor="chat-input" className="sr-only">
            Ask TechStore AI
          </label>

          <input
  id="chat-input"
  value={chatInput}
  onChange={(e) => setChatInput(e.target.value)}
  placeholder="Ask anything about our products..."
  autoComplete="off"
  className="min-w-0 flex-1 bg-transparent px-3 py-2 outline-none placeholder:text-muted-foreground"
/>

          <button
            type="submit"
            disabled={!chatInput.trim() || loading}
            aria-label="Send message"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowUp size={20} aria-hidden="true" />
          </button>
        </form>

        <p className="mt-3 text-center text-xs text-muted-foreground">
          AI recommendations may not always be accurate.
        </p>
      </div>
    </section>
  );
}
