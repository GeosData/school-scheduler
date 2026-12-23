PAGES_PROJECT := horarios-escolares

export MSYS2_ARG_CONV_EXCL := --startup-probe

.PHONY: deploy deploy-api deploy-web

deploy:
	cd landing && npm ci && npm run build
	cd landing && npx wrangler pages deploy dist --project-name $(PAGES_PROJECT) --branch main

deploy-api:
	gcloud run deploy school-scheduler-api --source . --project geosdata --region us-east1 --cpu 2 --memory 2Gi --concurrency 1 --max-instances 2 --timeout 120 --cpu-boost --allow-unauthenticated --set-env-vars CORS_ORIGINS=https://school-scheduler.geosdata.com --startup-probe=httpGet.path=/livez,httpGet.port=8080,periodSeconds=5,failureThreshold=24

deploy-web:
	cd web && VITE_ONLINE=1 VITE_API_URL=https://school-scheduler-api.geosdata.com npm run build -- --outDir dist-online
	npx wrangler pages deploy web/dist-online --project-name school-scheduler --branch main
