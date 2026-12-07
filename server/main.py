from fastapi import FastAPI

from api.routes import router

app = FastAPI(title="Vantage")
app.include_router(router)
