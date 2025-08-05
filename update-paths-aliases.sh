#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Path to the configuration files
PATHS_CONFIG="./paths.json"
TSCONFIG="./tsconfig.json"
VITE_CONFIG="./vite.config.ts"

# Check if jq is installed
if ! command -v jq &> /dev/null; then
    echo -e "${RED}Error: jq is required but not installed.${NC}"
    echo "Install it using: brew install jq"
    exit 1
fi

echo "🔄 Updating path aliases..."

# Update tsconfig.json
jq --arg paths "$(cat $PATHS_CONFIG)" '
    .compilerOptions.paths = ($paths | fromjson)
' $TSCONFIG > tmp.json && mv tmp.json $TSCONFIG

# Create a temporary JSON for vite aliases
jq -r '
  to_entries | 
  map(
    select(
      (.key | contains("*") | not) or
      (.key | startswith("@features-"))
    ) |
    if (.key | contains("*")) then
      {
        key: (.key | rtrimstr("/*")),
        value: (.value[0] | rtrimstr("/*"))
      }
    else
      {
        key: .key,
        value: .value[0]
      }
    end
  ) |
  unique_by(.key) |
  tojson
' $PATHS_CONFIG > temp_aliases.json

# Generate Vite config
cat > $VITE_CONFIG << 'EOF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from 'path'

// Path aliases are automatically generated from paths.json
const aliases = ALIASES_PLACEHOLDER

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: Object.fromEntries(
      aliases.map(({key, value}) => [
        key,
        path.resolve(__dirname, value)
      ])
    )
  }
})
EOF

# Replace placeholder with actual aliases
ALIASES=$(cat temp_aliases.json)
sed -i '' "s|ALIASES_PLACEHOLDER|$ALIASES|" $VITE_CONFIG

# Clean up temporary file
rm temp_aliases.json

# Format the generated files if prettier is available
if command -v prettier &> /dev/null; then
    prettier --write $TSCONFIG $VITE_CONFIG
fi

echo -e "${GREEN}✅ Path aliases updated successfully!${NC}"