import fs from "fs";
import path from "path";
import Papa from "papaparse";
import { Document } from "@langchain/core/documents";
import { PineconeStore } from "@langchain/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";
import { getPineconeIndex } from "./pinecone";
import { supabase } from "./supabase";

export async function indexSampleData() {
    const csvFilePath = path.join(process.cwd(), "samples", "review.csv");
    const csvFileContent = fs.readFileSync(csvFilePath, "utf8");

    const { data: records } = Papa.parse(csvFileContent, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
    });

    console.log(`Parsed ${records.length} records from CSV.`);

    // 1. Supabase에 데이터 저장
    const { error: supabaseError } = await supabase
        .from("reviews")
        .upsert(records, { onConflict: "id" });

    if (supabaseError) {
        console.warn(`Supabase upsert warning (might be RLS): ${supabaseError.message}`);
    } else {
        console.log("Uploaded records to Supabase.");
    }

    // 2. Pinecone에 벡터 인덱싱
    const index = getPineconeIndex();

    // OpenAI Embeddings 설정
    const embeddings = new OpenAIEmbeddings({
        modelName: "text-embedding-3-small", // OpenAI의 표준 임베딩 모델
        dimensions: 1024,
    });

    const documents = records.map((record: any) => {
        return new Document({
            pageContent: `Title: ${record.title}\nContent: ${record.content}`,
            metadata: {
                id: record.id,
                rating: record.rating,
                author: record.author,
                date: record.date,
                product_name: record.product_name || 'Premium Wireless Earbuds Pro',
            },
        });
    });

    // PineconeStore를 사용하여 문서 임베딩 및 저장 (배치 처리)
    // llama-text-embed-v2의 제한(96개)을 피하기 위해 50개씩 나누어 처리합니다.
    const batchSize = 50;
    for (let i = 0; i < documents.length; i += batchSize) {
        const batch = documents.slice(i, i + batchSize);
        console.log(`Indexing batch ${Math.floor(i / batchSize) + 1}...`);

        if (i === 0) {
            await PineconeStore.fromDocuments(batch, embeddings, {
                pineconeIndex: index,
                namespace: "default",
            });
        } else {
            const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
                pineconeIndex: index,
                namespace: "default",
            });
            await vectorStore.addDocuments(batch);
        }
    }

    console.log("Indexed documents in Pinecone.");

    return { success: true, count: records.length };
}
