SHELL:=/bin/bash
MAKEFLAGS += --silent
TRIVY_IMAGE ?= aquasec/trivy:latest

# Security vulnerability scanning with Trivy
security-scan:
	@echo "🔍 Running Trivy filesystem scan..."
	docker run --rm \
		-v $(PWD):/project \
		-v trivy-cache:/root/.cache/trivy \
		$(TRIVY_IMAGE) fs \
		--scanners vuln,secret \
		--exit-code 0 \
		--include-dev-deps \
		--severity HIGH,CRITICAL,MEDIUM \
		--skip-files src/.env \
		--format table \
		/project/

# Security scan with strict mode (for CI/CD)
security-scan-strict:
	@echo "🔍 Running Trivy filesystem scan (strict mode)..."
	docker run --rm \
		-v $(PWD):/project \
		-v trivy-cache:/root/.cache/trivy \
		$(TRIVY_IMAGE) fs \
		--scanners vuln,secret \
		--exit-code 1 \
		--include-dev-deps \
		--severity HIGH,CRITICAL \
		--skip-files src/.env \
		--format table \
		/project/

# Scan Docker image for vulnerabilities
security-scan-image:
	@echo "🔍 Building Docker image for security scan..."
	docker build --no-cache -t vertc-gerador-documentos-frontend:security-scan .
	@echo "🔍 Running Trivy image scan..."
	docker run --rm \
		-v /var/run/docker.sock:/var/run/docker.sock \
		-v trivy-cache:/root/.cache/trivy \
		$(TRIVY_IMAGE) image \
		--exit-code 0 \
		--ignore-unfixed \
		--severity HIGH,CRITICAL \
		--format table \
		vertc-gerador-documentos-frontend:security-scan

# Generate security report in JSON format
security-report:
	@echo "📊 Generating security report..."
	mkdir -p reports
	docker run --rm \
		-v $(PWD):/project \
		-v trivy-cache:/root/.cache/trivy \
		$(TRIVY_IMAGE) fs \
		--scanners vuln,secret \
		--include-dev-deps \
		--severity HIGH,CRITICAL,MEDIUM,LOW \
		--skip-files src/.env \
		--format json \
		--output /project/reports/security-report.json \
		/project/

# Development commands
.PHONY: install
install:
	@echo "📦 Installing dependencies..."
	pnpm install

.PHONY: build
build:
	@echo "🏗️ Building application..."
	pnpm run build

.PHONY: dev
dev:
	@echo "🚀 Starting development server..."
	pnpm run dev

.PHONY: lint
lint:
	@echo "🔍 Running linter..."
	pnpm run lint

.PHONY: lint-fix
lint-fix:
	@echo "🔧 Fixing linting issues..."
	pnpm run lintWrite

.PHONY: format
format:
	@echo "✨ Formatting code..."
	pnpm run formatWrite

.PHONY: test
test:
	@echo "🧪 Running tests..."
	pnpm run test

.PHONY: test-ui
test-ui:
	@echo "🧪 Running tests with UI..."
	pnpm run test:ui

.PHONY: typecheck
typecheck:
	@echo "🔍 Running TypeScript type checking..."
	pnpm run typecheck

# Quality checks - run all checks
.PHONY: quality-check
quality-check: lint typecheck test
	@echo "✅ All quality checks completed!"

# Full CI pipeline simulation
.PHONY: ci
ci: install quality-check security-scan build
	@echo "🎉 CI pipeline completed successfully!"

# Clean up
.PHONY: clean
clean:
	@echo "🧹 Cleaning up..."
	rm -rf node_modules
	rm -rf build
	rm -rf .cache
	rm -rf reports

# Docker operations
.PHONY: docker-build
docker-build:
	@echo "🐳 Building Docker image..."
	docker build -t vertc-gerador-documentos-frontend:latest .

.PHONY: docker-run
docker-run:
	@echo "🐳 Running Docker container..."
	docker run -p 3000:3000 vertc-gerador-documentos-frontend:latest

# Help
.PHONY: help
help:
	@echo "🔧 Available commands:"
	@echo ""
	@echo "Security:"
	@echo "  security-scan        - Run Trivy security vulnerability scan"
	@echo "  security-scan-strict - Run Trivy scan with strict mode (exits on HIGH/CRITICAL)"
	@echo "  security-scan-image  - Scan Docker image for vulnerabilities"
	@echo "  security-report      - Generate detailed security report (JSON)"
	@echo ""
	@echo "Development:"
	@echo "  install             - Install dependencies"
	@echo "  build               - Build the application"
	@echo "  dev                 - Start development server"
	@echo "  lint                - Run linting"
	@echo "  lint-fix            - Fix linting issues"
	@echo "  format              - Format code"
	@echo "  test                - Run tests"
	@echo "  test-ui             - Run tests with UI"
	@echo "  typecheck           - Run TypeScript type checking"
	@echo ""
	@echo "Quality:"
	@echo "  quality-check       - Run all quality checks (lint + typecheck + test)"
	@echo "  ci                  - Simulate full CI pipeline"
	@echo ""
	@echo "Docker:"
	@echo "  docker-build        - Build Docker image"
	@echo "  docker-run          - Run Docker container"
	@echo ""
	@echo "Utility:"
	@echo "  clean               - Clean build artifacts"
	@echo "  help                - Show this help message"
