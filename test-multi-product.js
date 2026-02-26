async function testChatApi() {
    const products = [
        "Premium Wireless Earbuds Pro",
        "Gaming Mouse Elite",
        "4K Monitor Ultra",
        "Smart Coffee Maker"
    ];

    for (const product of products) {
        console.log(`\n--- Testing for product: ${product} ---`);
        try {
            const response = await fetch("http://localhost:3000/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    query: "Tell me about the quality of this product.",
                    productName: product
                })
            });

            const data = await response.json();
            if (response.ok) {
                console.log(`Success: Received answer for ${product}`);
                console.log(`Answer Snippet: ${data.answer.substring(0, 100)}...`);
            } else {
                console.error(`Error for ${product}:`, data);
            }
        } catch (error) {
            console.error(`Fetch failed for ${product}:`, error.message);
        }
    }
}

testChatApi();
