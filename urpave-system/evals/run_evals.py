import json
import httpx
import asyncio

ORCHESTRATOR_URL = "http://localhost:8001"

async def run_evals():
    with open("golden_dataset.json", "r") as f:
        dataset = json.load(f)
    
    passed = 0
    total = len(dataset)
    
    print(f"Running evals on {total} scenarios...\n")
    
    async with httpx.AsyncClient() as client:
        for idx, item in enumerate(dataset):
            print(f"Test {idx + 1}: {item['query']}")
            try:
                resp = await client.post(f"{ORCHESTRATOR_URL}/orchestrate", json={
                    "user_id": "eval_user",
                    "user_type": item["user_type"],
                    "message": item["query"]
                })
                
                response_text = resp.json().get("response", "")
                
                # Check keywords
                missing_keywords = [kw for kw in item["expected_keywords"] if kw.lower() not in response_text.lower()]
                
                if not missing_keywords:
                    print("✅ PASS")
                    passed += 1
                else:
                    print(f"❌ FAIL - Missing keywords: {missing_keywords}")
                    print(f"Response was: {response_text}")
            except Exception as e:
                print(f"❌ ERROR: {str(e)}")
            print("-" * 40)
            
    print(f"\nEval Summary: {passed}/{total} Passed ({(passed/total)*100:.1f}%)")

if __name__ == "__main__":
    asyncio.run(run_evals())
