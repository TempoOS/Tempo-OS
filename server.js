services:
  - type: web
    name: tempo-os
    runtime: node
    plan: free
    startCommand: node server.js
    envVars:
      - key: ANTHROPIC_API_KEY
        sync: false        # Render will prompt you to paste your key during deploy
      - key: TEMPO_MODEL
        value: claude-sonnet-4-6
