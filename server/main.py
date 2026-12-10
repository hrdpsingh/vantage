"""FastAPI application entry point for the Vantage server."""

from dotenv import load_dotenv

from app import create_app

load_dotenv()

app = create_app()
