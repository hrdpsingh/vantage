from fastapi import FastAPI

from api.routes import repository_router

app = FastAPI(title="Vantage")
app.include_router(repository_router)
