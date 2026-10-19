#!/bin/sh
export FEDAPAY_ENVIRONMENT=sandbox
export FEDAPAY_SECRET_KEY=dummy_secret_key
export FEDAPAY_WEBHOOK_SECRET=wh_dummy_secret
export NEXT_PUBLIC_APP_URL=http://localhost:3056
exec npx next start -p 3056
