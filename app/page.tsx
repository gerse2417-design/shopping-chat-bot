"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  Plus,
  MessageSquare,
  Settings,
  HelpCircle,
  User,
  MoreVertical,
  Share2,
  Mic,
  Send,
  Headphones,
  MousePointer2,
  Monitor,
  Coffee,
  Activity,
  ChevronDown,
  Sparkles,
  Zap,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  ThumbsUp,
  ThumbsDown,
  Search
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Message = {
  role: "user" | "ai";
  content: string;
  analysis?: {
    title?: string;
    summary?: string;
    score: number;
    positivity: number;
    neutrality: number;
    negativity: number;
    pros: string[];
    cons: string[];
    sourceQuotes?: string[];
  };
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState({
    name: "Premium Wireless Earbuds Pro",
    icon: <Headphones size={80} className="text-white drop-shadow-xl animate-pulse" />,
    smallIcon: <Headphones size={18} />
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleIndex = async () => {
    setIndexing(true);
    try {
      const res = await fetch("/api/indexing", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        alert(`${data.count}개의 레코드가 성공적으로 인덱싱되었습니다!`);
      } else {
        alert(`오류: ${data.error}`);
      }
    } catch (error) {
      alert("데이터 인덱싱에 실패했습니다.");
    } finally {
      setIndexing(false);
    }
  };

  const handleSearch = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const finalQuery = customQuery || query;
    if (!finalQuery || loading) return;

    const newMessage: Message = { role: "user", content: finalQuery };
    setMessages((prev) => [...prev, newMessage]);
    setQuery("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ query: finalQuery, productName: currentProduct.name }),
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();

      const aiResponse: Message = {
        role: "ai",
        content: data.answer || "죄송합니다. 답변을 생성하지 못했습니다.",
        analysis: {
          score: 4.8, // Mock score for design
          positivity: 85,
          neutrality: 10,
          negativity: 5,
          pros: ["30시간 이상의 배터리 수명", "빠른 충전 속도", "탁월한 음질"],
          cons: ["충전기 미포함", "짧은 케이블 길이"]
        }
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      alert("검색에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] text-zinc-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 flex flex-col border-r border-zinc-200 bg-white">
        <div className="p-4 flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm tracking-tight">ReviewAI</span>
            <span className="text-[10px] text-zinc-400 font-medium">제품 분석</span>
          </div>
        </div>

        <div className="px-4 mb-6">
          <button
            onClick={handleIndex}
            disabled={indexing}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 disabled:opacity-50"
          >
            <Plus size={18} />
            {indexing ? "인덱싱 중..." : "새 분석 시작"}
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          <div className="px-3 text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2">최근 분석 제품</div>

          <NavItem
            active={currentProduct.name === "Premium Wireless Earbuds Pro"}
            icon={<Headphones size={18} />}
            title="Premium Wireless Earbuds Pro"
            subtitle="방금 전 활성"
            onClick={() => {
              setCurrentProduct({
                name: "Premium Wireless Earbuds Pro",
                icon: <Headphones size={80} className="text-white drop-shadow-xl animate-pulse" />,
                smallIcon: <Headphones size={18} />
              });
              setMessages([]);
            }}
          />
          <NavItem
            active={currentProduct.name === "Gaming Mouse Elite"}
            icon={<MousePointer2 size={18} />}
            title="Gaming Mouse Elite"
            subtitle="2시간 전"
            onClick={() => {
              setCurrentProduct({
                name: "Gaming Mouse Elite",
                icon: <MousePointer2 size={80} className="text-white drop-shadow-xl animate-pulse" />,
                smallIcon: <MousePointer2 size={18} />
              });
              setMessages([]);
            }}
          />
          <NavItem
            active={currentProduct.name === "4K Monitor Ultra"}
            icon={<Monitor size={18} />}
            title="4K Monitor Ultra"
            subtitle="어제"
            onClick={() => {
              setCurrentProduct({
                name: "4K Monitor Ultra",
                icon: <Monitor size={80} className="text-white drop-shadow-xl animate-pulse" />,
                smallIcon: <Monitor size={18} />
              });
              setMessages([]);
            }}
          />
          <NavItem
            active={currentProduct.name === "Smart Coffee Maker"}
            icon={<Coffee size={18} />}
            title="Smart Coffee Maker"
            subtitle="2일 전"
            onClick={() => {
              setCurrentProduct({
                name: "Smart Coffee Maker",
                icon: <Coffee size={80} className="text-white drop-shadow-xl animate-pulse" />,
                smallIcon: <Coffee size={18} />
              });
              setMessages([]);
            }}
          />
        </nav>

        <div className="p-4 border-t border-zinc-100 space-y-1">
          <NavItem icon={<Settings size={18} />} title="설정" noSub />
          <NavItem icon={<HelpCircle size={18} />} title="도움말 및 지원" noSub />
          <div className="pt-4 flex items-center gap-3 px-3">
            <div className="w-8 h-8 rounded-full bg-orange-100 border border-orange-200 overflow-hidden flex items-center justify-center text-orange-600 font-bold text-xs">
              AM
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold">Alex Morgan</span>
              <span className="text-[10px] text-zinc-500">무료 플랜</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0 relative">
        {/* Header */}
        <header className="h-16 border-b border-zinc-200 bg-white flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-400 font-medium">현재 선택된 제품:</span>
            <div className="flex items-center gap-2 font-semibold text-sm">
              <div className="text-blue-600">
                {currentProduct.smallIcon}
              </div>
              {currentProduct.name}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-400">
              <Share2 size={18} />
            </button>
            <button className="p-2 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-400">
              <MoreVertical size={18} />
            </button>
          </div>
        </header>

        {/* Chat / Content Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col items-center">
          {messages.length === 0 ? (
            <div className="max-w-4xl w-full pt-12 text-center animate-in fade-in zoom-in duration-500">
              {/* Feature Visualization */}
              <div className="mb-8 flex justify-center">
                <div className="relative w-48 h-48 rounded-3xl bg-[#E0E7FF] flex items-center justify-center p-8 overflow-hidden shadow-2xl skew-y-1 rotate-1 group">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
                  <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/20 blur-2xl rounded-full" />
                  {currentProduct.icon}
                </div>
              </div>

              <h1 className="text-3xl font-extrabold text-zinc-900 mb-2 tracking-tight">{currentProduct.name}</h1>
              <p className="text-zinc-500 mb-12 max-w-xl mx-auto leading-relaxed">
                <span className="text-blue-600 font-bold">실제 검증된 리뷰</span>를 분석했습니다. 성능, 사용성, 만족도 등에 대해 무엇이든 물어보세요.
              </p>

              <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
                <SuggestionCard icon={<Zap className="text-blue-500" size={20} />} title="운동할 때 사용하기 좋나요?" subtitle="안정감 및 방수 성능" onClick={() => handleSearch(undefined, "운동할 때 사용하기 좋아? 안정감이나 땀 방수 기능이 궁금해.")} />
                <SuggestionCard icon={<TrendingUp className="text-blue-500" size={20} />} title="배터리 수명은 어떤가요?" subtitle="실제 사용 시간 통계" onClick={() => handleSearch(undefined, "배터리 수명은 어때? 실사용 기준 얼마나 가는지 알려줘.")} />
                <SuggestionCard icon={<ShieldCheck className="text-blue-500" size={20} />} title="노이즈 캔슬링 효과가 있나요?" subtitle="ANC 성능 확인" onClick={() => handleSearch(undefined, "노이즈 캔슬링 성능은 어때? 시끄러운 곳에서도 잘 들리는지 궁금해.")} />
                <SuggestionCard icon={<HelpCircle className="text-blue-500" size={20} />} title="마이크 음질이 깨끗한가요?" subtitle="통화 품질 분석" onClick={() => handleSearch(undefined, "통화 품질은 어때? 마이크 성능이 깨끗한지 확인해줘.")} />
              </div>
            </div>
          ) : (
            <div className="max-w-3xl w-full flex flex-col gap-6 pt-4 pb-24">
              {messages.map((msg, i) => (
                <div key={i} className={cn("flex w-full", msg.role === "user" ? "justify-end" : "justify-start")}>
                  {msg.role === "user" ? (
                    <div className="bg-blue-600 text-white rounded-2xl rounded-tr-none px-6 py-3.5 max-w-[80%] shadow-md font-medium text-[15px] animate-in slide-in-from-right-2 duration-300">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 w-full animate-in slide-in-from-left-2 duration-300">
                      <div className="flex gap-4">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                          <Sparkles size={16} className="text-blue-600" />
                        </div>
                        <div className="flex flex-col gap-4 flex-1">
                          <div className="text-sm text-zinc-500 font-bold flex items-center gap-2">
                            ReviewAI <span className="text-[10px] font-medium bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-400 uppercase tracking-tighter">1,245개의 리뷰를 분석함</span>
                          </div>

                          <div className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm text-zinc-800 leading-relaxed text-[15px]">
                            {msg.content}
                          </div>

                          {msg.analysis && (
                            <div className="bg-white border border-zinc-100 rounded-3xl shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
                              <div className="p-6 border-b border-zinc-50 flex items-center justify-between">
                                <div className="flex flex-col">
                                  <h3 className="font-bold text-base">{msg.analysis.title || "분석 결과"}</h3>
                                  <p className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">{msg.analysis.summary || "리뷰 분석 기반"}</p>
                                </div>
                                <div className="bg-zinc-50 px-3 py-1.5 rounded-xl border border-zinc-100 flex items-center gap-2">
                                  <span className="text-yellow-400">★</span>
                                  <span className="font-bold text-sm">{msg.analysis.score?.toFixed(1) || "0.0"} <span className="text-zinc-300">/ 5.0</span></span>
                                </div>
                              </div>

                              <div className="p-6">
                                <div className="mb-6">
                                  <div className="flex justify-between text-[11px] font-bold text-zinc-400 uppercase mb-2">
                                    <span>감성 분포</span>
                                  </div>
                                  <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden flex">
                                    <div className="h-full bg-green-500" style={{ width: `${msg.analysis.positivity}%` }} />
                                    <div className="h-full bg-zinc-300" style={{ width: `${msg.analysis.neutrality}%` }} />
                                    <div className="h-full bg-red-400" style={{ width: `${msg.analysis.negativity}%` }} />
                                  </div>
                                  <div className="flex gap-4 mt-3">
                                    <Legend color="bg-green-500" label={`${msg.analysis.positivity}% 긍정`} />
                                    <Legend color="bg-zinc-400" label={`${msg.analysis.neutrality}% 중립`} />
                                    <Legend color="bg-red-400" label={`${msg.analysis.negativity}% 부정`} />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6 pt-4 border-t border-zinc-50">
                                  <div className="space-y-3">
                                    <div className="text-[11px] font-bold text-green-600 uppercase flex items-center gap-2">
                                      <ThumbsUp size={12} /> 장점
                                    </div>
                                    <ul className="space-y-2">
                                      {msg.analysis.pros.map((pro, idx) => (
                                        <li key={idx} className="text-sm font-medium text-zinc-600 flex items-center gap-2">
                                          <div className="w-1 h-1 rounded-full bg-zinc-300" /> {pro}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div className="space-y-3">
                                    <div className="text-[11px] font-bold text-red-600 uppercase flex items-center gap-2">
                                      <ThumbsDown size={12} /> 단점
                                    </div>
                                    <ul className="space-y-2">
                                      {msg.analysis.cons.map((con, idx) => (
                                        <li key={idx} className="text-sm font-medium text-zinc-600 flex items-center gap-2">
                                          <div className="w-1 h-1 rounded-full bg-zinc-300" /> {con}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              </div>

                              <details className="group border-t border-zinc-50">
                                <summary className="p-4 flex items-center justify-between cursor-pointer hover:bg-zinc-50 transition-colors list-none">
                                  <span className="text-xs font-bold text-zinc-500 flex items-center gap-2">
                                    <MessageSquare size={14} /> 원본 리뷰 보기
                                  </span>
                                  <ChevronDown size={14} className="text-zinc-400 group-open:rotate-180 transition-transform" />
                                </summary>
                                <div className="p-4 bg-zinc-50 space-y-3">
                                  {msg.analysis.sourceQuotes?.map((quote, idx) => (
                                    <div key={idx} className="text-[11px] italic text-zinc-500">&quot;{quote}&quot;</div>
                                  ))}
                                </div>
                              </details>
                            </div>
                          )}

                          <div className="flex gap-2">
                            <button className="px-3 py-1.5 rounded-full border border-zinc-200 bg-white text-xs font-medium hover:bg-zinc-50 transition-colors">Bose QC45와 비교</button>
                            <button className="px-3 py-1.5 rounded-full border border-zinc-200 bg-white text-xs font-medium hover:bg-zinc-50 transition-colors">착용감에 대해 알려줘</button>
                            <button className="px-3 py-1.5 rounded-full border border-zinc-200 bg-white text-xs font-medium hover:bg-zinc-50 transition-colors">가격 변동 이력 보기</button>
                          </div>

                          {loading && i === messages.length - 1 && (
                            <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium px-1">
                              <div className="flex gap-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-bounce" style={{ animationDelay: '300ms' }} />
                              </div>
                              ReviewAI가 생각 중입니다...
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 bg-gradient-to-t from-white via-white to-white/0">
          <div className="max-w-3xl mx-auto relative group">
            <form onSubmit={handleSearch} className="relative flex items-center">
              <div className="absolute left-4 p-1 rounded-full hover:bg-zinc-100 text-zinc-400 cursor-pointer transition-colors">
                <Plus size={20} />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={messages.length === 0 ? "리뷰에 대해 질문해 보세요..." : "추가 질문을 입력하세요..."}
                className="w-full bg-white border border-zinc-200 rounded-[28px] pl-14 pr-24 py-5 text-[15px] focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-300 shadow-xl transition-all placeholder:text-zinc-400"
              />
              <div className="absolute right-4 flex items-center gap-2">
                <button type="button" className="p-2 hover:bg-zinc-100 rounded-full text-zinc-400 transition-colors">
                  <Mic size={20} />
                </button>
                <button
                  type="submit"
                  disabled={!query || loading}
                  className={cn(
                    "p-2.5 rounded-full transition-all shadow-md active:scale-90",
                    query ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-300"
                  )}
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
            <p className="text-center text-[10px] text-zinc-400 mt-4 font-medium opacity-60 group-hover:opacity-100 transition-opacity">
              AI는 실수를 할 수 있습니다. 중요한 제품 정보는 직접 확인해 주세요.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, title, subtitle, active, noSub, onClick }: { icon: any, title: string, subtitle?: string, active?: boolean, noSub?: boolean, onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group",
        active ? "bg-blue-50 text-blue-700 font-bold" : "hover:bg-zinc-50 text-zinc-600"
      )}>
      <div className={cn("shrink-0 transition-colors", active ? "text-blue-600" : "text-zinc-400 group-hover:text-zinc-900")}>
        {icon}
      </div>
      <div className="flex flex-col items-start min-w-0">
        <span className="text-[13px] truncate w-full tracking-tight">{title}</span>
        {!noSub && subtitle && <span className={cn("text-[10px] truncate w-full font-medium transition-colors", active ? "text-blue-500/80" : "text-zinc-400")}>{subtitle}</span>}
      </div>
      {active && <div className="ml-auto w-1 h-1 rounded-full bg-blue-600 shrink-0" />}
    </button>
  );
}

function SuggestionCard({ icon, title, subtitle, onClick }: { icon: any, title: string, subtitle: string, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="bg-white border border-zinc-200 p-5 rounded-3xl hover:border-blue-200 hover:bg-blue-50/30 transition-all text-left group flex flex-col gap-3 shadow-sm hover:shadow-md"
    >
      <div className="w-10 h-10 rounded-2xl bg-zinc-50 flex items-center justify-center group-hover:bg-white border border-zinc-100 group-hover:border-blue-100 transition-colors">
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="font-bold text-sm text-zinc-900">{title}</span>
        <span className="text-xs text-zinc-500 font-medium">{subtitle}</span>
      </div>
      <div className="mt-auto pt-2 opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 ml-auto">
        <ChevronRight size={16} />
      </div>
    </button>
  );
}

function Legend({ color, label }: { color: string, label: string }) {
  return (
    <div className="flex items-center gap-1.5 focus:outline-none">
      <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", color)} />
      <span className="text-[10px] font-bold text-zinc-500 whitespace-nowrap">{label}</span>
    </div>
  );
}
