import { indexSampleData } from "./lib/indexing";
import * as dotenv from "dotenv";
dotenv.config();

async function test() {
    try {
        console.log("Starting indexing test...");
        const result = await indexSampleData();
        console.log("Success:", result);
    } catch (error) {
        console.error("Failed:", error);
    }
}

test();
