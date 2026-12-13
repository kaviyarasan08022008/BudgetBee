import os

from dotenv import load_dotenv

# Load environment variables before importing the FastAPI app
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "backend", ".env"))

from backend.app.main import app  # noqa: E402

if __name__ == "__main__":
    import uvicorn

    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    reload_enabled = os.getenv("UVICORN_RELOAD", "false").lower() == "true"
    uvicorn.run("main:app", host=host, port=port, reload=reload_enabled)
