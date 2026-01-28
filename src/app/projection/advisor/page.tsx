'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, User, Bot, ArrowLeft } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card } from "@/components/ui/card";
import Link from 'next/link';

interface Message {
    role: 'user' | 'model';
    content: string;
}

export default function AdvisorPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [contextData, setContextData] = useState<any>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Load context from local storage on mount
    useEffect(() => {
        const data = localStorage.getItem('projection_context');
        if (data) {
            const parsed = JSON.parse(data);
            setContextData(parsed);
            // Trigger initial analysis
            fetchAnalysis(parsed, []);
        }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchAnalysis = async (context: any, currentMessages: Message[]) => {
        setIsLoading(true);

        // Add initial empty message for streaming
        const newMessage: Message = { role: 'model', content: '' };
        setMessages(prev => [...prev, newMessage]);

        try {
            const response = await fetch('/api/optimize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...currentMessages, { role: 'user', content: 'Hãy phân tích kịch bản tài chính này.' }],
                    contextData: context
                })
            });

            if (!response.body) return;

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let done = false;
            let text = '';

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                const chunkValue = decoder.decode(value, { stream: !done });
                text += chunkValue;

                setMessages(prev => {
                    const updated = [...prev];
                    updated[updated.length - 1].content = text;
                    return updated;
                });
            }
        } catch (error) {
            console.error('Error fetching stream:', error);
            setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1].content = "Đã xảy ra lỗi kết nối. Vui lòng thử lại.";
                return updated;
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        // Add empty model message
        setMessages(prev => [...prev, { role: 'model', content: '' }]);

        try {
            const response = await fetch('/api/optimize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...messages, userMsg],
                    contextData: null // Context already set in system prompt initially, or we could send it again if stateless
                })
            });

            if (!response.body) return;
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let done = false;
            let text = '';

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                const chunkValue = decoder.decode(value, { stream: !done });
                text += chunkValue;

                setMessages(prev => {
                    const updated = [...prev];
                    updated[updated.length - 1].content = text;
                    return updated;
                });
            }

        } catch (error) {
            // Error handling
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative h-[calc(100vh-4rem)] flex flex-col gap-4 max-w-5xl mx-auto p-4">
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
            </div>

            <div className="flex items-center gap-4 border-b border-white/20 pb-4 relative z-10">
                <Link href="/projection">
                    <Button variant="ghost" className="h-10 w-10 p-0 hover:bg-white/40"><ArrowLeft className="h-5 w-5" /></Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-700 to-pink-700">Trợ Lý Thuế AI</h1>
                    <p className="text-sm text-slate-500 font-medium">Tư vấn tối ưu hóa dựa trên luật thuế 2026</p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 pr-4 relative z-10 scrollbar-hide">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'model' && (
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shrink-0 shadow-lg text-white">
                                <Bot className="h-5 w-5" />
                            </div>
                        )}

                        <Card className={`p-4 max-w-[85%] border-0 shadow-md backdrop-blur-sm ${msg.role === 'user'
                            ? 'bg-slate-800 text-white rounded-2xl rounded-tr-sm'
                            : 'glass-panel bg-white/80 rounded-2xl rounded-tl-sm'
                            }`}>
                            {msg.role === 'model' ? (
                                <div className="prose prose-sm max-w-none dark:prose-invert prose-indigo">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content || '...'}</ReactMarkdown>
                                </div>
                            ) : (
                                <p>{msg.content}</p>
                            )}
                        </Card>

                        {msg.role === 'user' && (
                            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                                <User className="h-5 w-5 text-slate-600" />
                            </div>
                        )}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="flex gap-2 pt-2 relative z-10">
                <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Hỏi thêm về chiến lược..."
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    disabled={isLoading}
                    className="flex-1 glass-panel bg-white/50 border-white/40 focus:ring-violet-500"
                />
                <Button
                    onClick={handleSend}
                    disabled={isLoading || !input.trim()}
                    className="bg-gradient-to-r from-violet-600 to-pink-600 text-white shadow-lg hover:opacity-90 transition-all border-0"
                >
                    <Send className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
