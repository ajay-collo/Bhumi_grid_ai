from fastapi import FastAPI

app = FastAPI(title="Bhumi Grid AI")

@app.get("/")
def read_root():
    return {"status": "active", "message": "Backend Running"}