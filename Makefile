PAGES_PROJECT := horarios-escolares

.PHONY: deploy

deploy:
	cd landing && npm ci && npm run build
	cd landing && npx wrangler pages deploy dist --project-name $(PAGES_PROJECT) --branch main
