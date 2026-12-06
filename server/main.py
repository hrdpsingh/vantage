from fastapi import FastAPI

from api.repos import router as repos_router

app = FastAPI(title="Vantage")
app.include_router(repos_router)
