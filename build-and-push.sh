#!/bin/bash

# Exit on error
set -e

# Check if username and password are provided
if [ -z "$RISKTECH_DOCKER_USERNAME" ] || [ -z "$RISKTECH_DOCKER_PASSWORD" ]; then
    echo "Error: RISKTECH_DOCKER_USERNAME and RISKTECH_DOCKER_PASSWORD environment variables must be set"
    exit 1
fi

# Get the version tag (default to 'latest' if not provided)
TAG=${1:-latest}

# Registry URL
RISKTECH_DOCKER_REGISTRY="registry.dev.risktech.asia/grc/web"

echo "Remove dist directory"
rm -rf dist

echo "Logging in to Docker registry..."
echo "$RISKTECH_DOCKER_PASSWORD" | docker login registry.dev.risktech.asia -u "$RISKTECH_DOCKER_USERNAME" --password-stdin

echo "Building Docker image with tag: $TAG"
docker build --no-cache -t $RISKTECH_DOCKER_REGISTRY:$TAG .

echo "Pushing image to registry: $RISKTECH_DOCKER_REGISTRY:$TAG"
docker push $RISKTECH_DOCKER_REGISTRY:$TAG

echo "Successfully built and pushed image $RISKTECH_DOCKER_REGISTRY:$TAG"

# Logout for security
docker logout registry.dev.risktech.asia