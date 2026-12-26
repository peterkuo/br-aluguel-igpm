# BR Rent Reajuste & Fine (`br-aluguel-igpm`)

**Live App**: https://peterkuo.github.io/br-aluguel-igpm/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for Brazilian residential and commercial leases (`BR` region only). Computes **annual rent adjustment (Reajuste Anual)** using **IPCA (IBGE)** or **IGP-M (FGV)** and **proportional early-termination penalty (Multa Rescisória Proporcional)** under Brazil's *Lei do Inquilinato* (Lei nº 8.245/1991, Art. 4º & Art. 18).

> **Disclaimer**: For local estimation reference only — not formal legal or financial advice. Reference index presets reflect 2025–2026 IBGE IPCA (`4.82%` 12m ref.; 2025 close `4.26%`) and FGV IGP-M (`6.26%` 12m ref.; 2025 close `-1.05%`). Always verify the exact index accumulated up to your contract's anniversary month and specific lease clauses.

## Features

- **Annual Reajuste Calculator**: Enter your current monthly rent (BRL) and switch between **IPCA (IBGE)**, **IGP-M (FGV)**, or a **Custom %** rate (including negative deflation values). Shows the new rent, monthly difference, 12-month cumulative impact, and a direct IPCA vs. IGP-M savings comparison.
- **Proportional Early-Termination Fine (Art. 4º)**: Calculates `fullFine * (remainingMonths / totalMonths)` for any contract term (12 / 24 / 30 / 36m or custom) and penalty basis (1x / 2x / 3x rent), renders a pure SVG decay curve, detects indeterminate leases (`R$ 0` when term is completed), and supports the **employer-mandated job transfer exemption** (Art. 4º, sole paragraph, with 30-day written notice).
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero uploads, zero runtime CDN dependencies.
- **Languages**: Supports Portuguese (`pt`) and English (`en`) UI per `(A)`-class region-specific rules (`BR`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/br-aluguel-igpm/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
