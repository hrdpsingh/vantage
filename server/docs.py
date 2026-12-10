import json
from main import app

with open("openapi.json", "w") as file:
    json.dump(app.openapi(), file, indent=2)