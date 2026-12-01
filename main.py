import os

from dotenv import load_dotenv

from backend.app.main import app

# Load environment variables from the backend folder
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "backend", ".env"))

if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="127.0.0.1", port=port, reload=True)
