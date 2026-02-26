import { NextResponse } from "next/server";
import { PineconeStore } from "@langchain/pinecone";
import { OpenAIEmbeddings, ChatOpenAI } from "@langchain/openai";
import { getPineconeIndex } from "@/lib/pinecone";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";

export async function POST(req: Request) {
    try {
        const { query, productName = "Premium Wireless Earbuds Pro" } = await req.json();

        if (!query) {
            return NextResponse.json({ error: "Query is required" }, { status: 400 });
        }

        const index = getPineconeIndex();
        const embeddings = new OpenAIEmbeddings({
            modelName: "text-embedding-3-small",
            dimensions: 1024,
        });

        const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
            pineconeIndex: index,
            namespace: "default",
        });

        // 1. 유사한 리뷰 검색 (제품 필터 추가)
        const similarityResults = await vectorStore.similaritySearch(query, 5, {
            product_name: productName
        });
        const context = similarityResults.map(r => r.pageContent).join("\n\n");

        // 2. ChatOpenAI (gpt-5-nano) 설정 및 응답 생성
        const model = new ChatOpenAI({
            modelName: "gpt-5-nano",
        });

        const prompt = PromptTemplate.fromTemplate(`
당신은 쇼핑몰의 리뷰 분석 AI 조수입니다. 현재 분석 중인 제품은 **{productName}**입니다. 
아래 제공된 실제 고객들의 리뷰 내용을 바탕으로 사용자의 질문에 답변해 주세요.
반드시 아래의 **JSON 구조**로만 응답하세요.

{{
  "answer": "사용자 질문에 대한 친절한 한국어 답변",
  "analysis": {{
    "title": "질문 주제에 맞는 분석 제목 (예: 배터리 성능 분석, 착용감 분석 등)",
    "summary": "분석 대상에 대한 짧은 설명",
    "score": 0.0~5.0 사이의 만족도 점수,
    "positivity": 0~100 사이의 긍정 비율,
    "neutrality": 0~100 사이의 중립 비율,
    "negativity": 0~100 사이의 부정 비율,
    "pros": ["리뷰에서 추출한 장점 리스트 3개"],
    "cons": ["리뷰에서 추출한 단점 리스트 2개"],
    "sourceQuotes": ["답변의 근거가 된 실제 리뷰 문구 2개"]
  }}
}}

[제품 정보]
제품명: {productName}

[리뷰 정보]
{context}

[사용자 질문]
{query}

JSON 응답:`);

        const chain = RunnableSequence.from([
            {
                context: () => context,
                query: () => query,
                productName: () => productName,
            },
            prompt,
            model,
            new StringOutputParser(),
        ]);

        const rawResponse = await chain.invoke({ query });
        let result;
        try {
            result = JSON.parse(rawResponse);
        } catch (e) {
            result = {
                answer: rawResponse,
                analysis: null
            };
        }

        return NextResponse.json({
            answer: result.answer,
            analysis: result.analysis,
            results: similarityResults.map(r => ({
                pageContent: r.pageContent,
                metadata: r.metadata
            }))
        });
    } catch (error: any) {
        console.error("Chat API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
