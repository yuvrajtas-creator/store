---
name: store-operations
description: Use when the user needs help managing, reviewing, or improving the Atelier No. 07 fashion storefront, catalog, product API, or deployment configuration.
---

# Atelier Fashion Store operations

Use this workflow for the Atelier No. 07 storefront in the GitHub repository
`https://github.com/yuvrajtas-creator/store.git`.

## Product and catalog context

The storefront is a Vite/React client backed by an Express API. Products have
these fields: `name`, `category`, `price`, optional `oldPrice`, `image`, `tag`,
`description`, `sizes`, and `colors`. The API exposes `GET /api/products` and
`GET /api/health`. MongoDB is optional: without `MONGODB_URI`, the app serves a
demo catalog.

Current collection categories include Outerwear, Dresses, Accessories,
Knitwear, Trousers, and Essentials. The UI also supports All pieces, New in,
and Sale filters.

## How to help

- When reviewing a product change, check that prices are numeric, images are
  usable HTTPS URLs, category and tag values match the storefront filters, and
  optional fields remain optional.
- When changing the UI, preserve the existing editorial tone: restrained,
  premium, minimal, and focused on the shopping flow.
- When changing API behavior, keep the demo fallback working when MongoDB is
  unavailable and keep `/api/health` useful for deployment checks.
- When discussing deployment, inspect `vercel.json`; the production client is
  built to `client/dist` and API routes are served from the `api` entry point.
- Do not expose `.env` values, database credentials, or other secrets in
  responses, commits, or generated files.

## Response conventions

State the result first. For code changes, identify the affected files and
include a concise verification step. If the request requires a GitHub write,
ask for confirmation before creating commits, branches, pull requests, or
changing repository settings.
