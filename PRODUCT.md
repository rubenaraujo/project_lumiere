# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
A person deciding what to watch tonight, who does not want to wade through endless catalogues. Uses PT or EN, mostly on phone, TV or laptop.

## Product Purpose
Lumiere helps people discover high-quality movies, series and miniseries via the TMDb API. Success: the visitor lands on a title worth watching quickly, and can see where to watch it.

## Positioning
One quality suggestion at a time, never repeated (even after reload), with filters shareable by URL and a personal watchlist.

## Operating Context
Filters (type, genres, years, original language, minimum rating) live in the URL and localStorage. Details include synopsis, cast, director/creator, where to watch, IMDb/TMDb links, trailer and similar titles.

## Capabilities and Constraints
- React 18 + TypeScript (strict), Vite, Tailwind, shadcn/ui, TanStack Query; tests with Vitest and Playwright.
- Bilingual UI (PT/EN); TMDb content follows the selected language.
- Static deploy to GitHub Pages; TMDb credentials are client-side (read-only).
- Must credit TMDb and not claim endorsement.

## Brand Commitments
Existing identity: dark, cinematic look (README). Name "Lumiere". Author: Ruben Araujo.

## Evidence on Hand
Real data from TMDb only; no testimonials or metrics exist and none may be invented.

## Product Principles
- Decide fast: one good suggestion beats a catalogue.
- Quality over quantity.
- State is shareable and persistent.
- PT and EN are equal citizens.

## Accessibility & Inclusion
No specific standard recorded; aim for WCAG AA and usable on TV/remote-like input.
