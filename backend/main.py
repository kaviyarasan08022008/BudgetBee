import os

import uvicorn
from dotenv import load_dotenv

from app.main import app

# Load env variables from the backend folder
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    # Run the FastAPI app on port from env (default 8000)
    uvicorn.run("main:app", host="127.0.0.1", port=port, reload=True)
