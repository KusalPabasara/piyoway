"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type ChatContextType = {
    isOpen: boolean;
    prefill: string;
    openChat: (message?: string) => void;
    closeChat: () => void;
    clearPrefill: () => void;
};

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [prefill, setPrefill] = useState("");

    const openChat = (message?: string) => {
        if (message) setPrefill(message);
        setIsOpen(true);
    };

    const closeChat = () => {
        setIsOpen(false);
    };

    const clearPrefill = () => {
        setPrefill("");
    };

    return (
        <ChatContext.Provider value={{ isOpen, prefill, openChat, closeChat, clearPrefill }}>
            {children}
        </ChatContext.Provider>
    );
}

export function useChat() {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error("useChat must be used within a ChatProvider");
    }
    return context;
}
