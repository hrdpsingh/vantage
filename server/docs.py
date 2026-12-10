"""Utility script to export the FastAPI OpenAPI schema to disk."""

import json
from pathlib import Path

from main import app

OPENAPI_OUTPUT_PATH = Path("openapi.json")
OPENAPI_JSON_INDENT = 2
UTF8_ENCODING = "utf-8"


def export_openapi_schema(output_path: Path = OPENAPI_OUTPUT_PATH) -> None:
    """Write the generated OpenAPI schema for the Vantage app to a JSON file.

    Args:
        output_path: Destination path for the serialized OpenAPI JSON file.
    """
    schema_json = json.dumps(app.openapi(), indent=OPENAPI_JSON_INDENT)
    output_path.write_text(schema_json, encoding=UTF8_ENCODING)


if __name__ == "__main__":
    export_openapi_schema()
