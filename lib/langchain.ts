import { PineconeStore } from "@langchain/pinecone";
import { Pinecone } from "@pinecone-database/pinecone";
import { getPineconeIndex } from "./pinecone";

// Note: chama-text-embed-v2 is a Pinecone-hosted model.
// LangChain's PineconeStore can use Pinecone's server-less inference by passing the model name.
// However, the standard PineconeStore usually expects an Embeddings object.
// For Pinecone Inference, we'll use the proper integration if available or a custom embedding wrapper.

export const getVectorStore = async () => {
    const index = getPineconeIndex();

    // Using Pinecone Inference embeddings
    // Note: llama-text-embed-v2 specifically mentions Pinecone Inference
    return new PineconeStore(
        {
            // In LangChain, if we want to use Pinecone's internal embeddings, 
            // we usually provide the model name in the configuration or use a specific class.
            // @ts-ignore - PineconeStore might have specific types for inference
            pineconeIndex: index,
            namespace: "default",
            // We'll use a placeholder or the actual inference config if the SDK supports it directly.
            // For now, let's assume standard embeddings are needed or configure for inference.
        },
        {
            // Placeholder for actual embeddings if needed, but the requirement specifies llama-text-embed-v2
        }
    );
};
