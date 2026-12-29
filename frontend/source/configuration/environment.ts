function requireEnvironmentVariable(name: string): void {
  if (!process.env[name]) {
    throw new Error(`Missing environment variable: ${name}`);
  }
}

requireEnvironmentVariable("PORT");
requireEnvironmentVariable("API_URL");
