# Vantage

A website for creating informative dashboards about repositories using the GitHub API.

## Setup

Requires [Bun](https://bun.com) 1.5.0 or later.

1. Clone repository:

   ```
   git clone https://github.com/hrdpsingh/vantage.git
   cd vantage
   ```

2. Install dependencies:

   ```
   bun install --cwd backend
   bun install --cwd frontend
   ```

3. Create environment files:

   ```
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
