# LLM API pricing data

Current API prices for Claude, GPT and Gemini models as JSON and CSV, plus measured token counts showing how
differently each tokenizer counts the same text.

- **Prices** ([`prices.json`](prices.json), [`prices.csv`](prices.csv)): input, output, cached input and batch
  prices in USD per 1M tokens, announced price changes, and the cost per 1M English words.
- **Tokenizer measurements** ([`tokenizers/`](tokenizers)): the same texts counted with Claude’s and GPT-5’s
  tokenizers, with every sample text included so you can re-run them.
- **Price history** ([`CHANGES.md`](CHANGES.md) and this repo’s commit history): price changes since
  November 2026, with the date each took effect.

The prices update automatically: a daily GitHub Action pulls them from
[boring-web.com/data/prices.json](https://boring-web.com/data/prices.json) and commits only when something changed.
Those prices are re-checked automatically against each provider’s official pricing page.

## Current prices

<!-- prices:start -->
Prices in USD per 1M tokens, standard tier. Last checked against the official pricing pages: **2026-12-22**.

| Model | Provider | Input | Output | Cached input | Output per 1M words | Scheduled change |
|---|---|---:|---:|---:|---:|---|
| Claude Fable 5.2 | Anthropic | $8 | $40 | $0.20 | $66.84 |  |
| Claude Opus 5.6 | Anthropic | $4 | $20 | $0.20 | $33.42 |  |
| Claude Sonnet 5.6 | Anthropic | $2 | $10 | $0.10 | $16.71 |  |
| Claude Opus 5.5 | Anthropic | $4 | $20 | $0.20 | $33.42 |  |
| Claude Sonnet 5.5 | Anthropic | $2 | $10 | $0.10 | $16.71 |  |
| Claude Haiku 5.5 | Anthropic | $0.10 | $0.50 | $0.01 | $0.84 |  |
| GPT-6.3 Astra | OpenAI | $8 | $40 | $0.40 | ≈$45.68 |  |
| GPT-6.2 Astra | OpenAI | $8 | $40 | $0.40 | ≈$45.68 |  |
| GPT-6.2 Sol | OpenAI | $2 | $10 | $0.10 | ≈$11.42 |  |
| GPT-6.1 Sol | OpenAI | $2 | $10 | $0.10 | ≈$11.42 |  |
| GPT-6.1 Terra | OpenAI | $1 | $5 | $0.05 | ≈$5.71 |  |
| GPT-6 Astra | OpenAI | $10 | $50 | $1 | ≈$57.10 |  |
| GPT-6 Luna | OpenAI | $0.10 | $0.50 | $0.01 | ≈$0.57 |  |
| GPT-5.6 Sol | OpenAI | $5 | $30 | $0.50 | $34.26 |  |
| GPT-5.5 | OpenAI | $5 | $30 | $0.50 | $34.26 |  |
| GPT-5.4 mini | OpenAI | $0.75 | $4.50 | $0.075 | $5.14 |  |
| Gemini 4 Carbon | Google | $4 | $20 | $0.20 | ≈$28.60 |  |
| Gemini 4 Neon | Google | $3 | $15 | $0.15 | ≈$21.45 |  |
| Gemini Helium | Google | $1.50 | $7.50 | $0.075 | ≈$10.72 |  |
| Gemini 4 Hydrogen | Google | $1.50 | $7.50 | $0.075 | ≈$10.72 |  |
| Gemini 3.8 Flash | Google | $0.75 | $3.75 | $0.075 | ≈$5.36 | $1.50 / $7.50 from 2027-01-01 |
| Gemini 3.1 Pro (preview) | Google | $2 | $12 | $0.20 | ≈$17.16 |  |
| Gemini 3.1 Flash-Lite | Google | $0.25 | $1.50 | $0.025 | ≈$2.15 |  |
<!-- prices:end -->

≈ = estimate. Google and OpenAI haven’t published the Gemini 4 and GPT-6 tokenizers, so per-word costs for those
models use Google’s guidance and the GPT-5 tokenizer. Longer prompts cost more on some models; see `notes` in the data.

## Use the data

Live, always current (CORS enabled):

```bash
curl https://boring-web.com/data/prices.json
curl https://boring-web.com/data/prices.csv
```

From this repository (pinned to a commit if you need reproducibility):

```bash
curl https://raw.githubusercontent.com/Fraza365/llm-pricing-data/main/prices.json
```

```python
import pandas as pd
prices = pd.read_csv("https://boring-web.com/data/prices.csv")
```

### Fields

| Field | Meaning |
|---|---|
| `input`, `output` | USD per 1M tokens, standard tier, short prompts |
| `cached_input` | USD per 1M tokens read from the prompt cache (a cache hit) |
| `batch_input`, `batch_output` | Batch / asynchronous price, 50% off on all three providers |
| `input_per_1m_words`, `output_per_1m_words` | Cost of 1M English words, using the tokens-per-word figures below |
| `per_word_is_estimate` | `true` when the model’s tokenizer isn’t public |
| `scheduled_change` | An announced price change not yet in effect: date and new prices |
| `notes` | Long-context surcharges, deprecations and similar |

## Why per-word prices

A price per token only compares fairly between models with the same tokenizer. On the same English text, Claude’s
tokenizer produces about 46% more tokens than GPT-5’s, so $3 per 1M tokens on Claude buys less text than $3 per 1M
tokens on GPT-5. The per-word columns use these measured averages:

| Tokenizer | Tokens per 1,000 English words |
|---|---:|
| GPT-5 (`o200k_base`) | 1,142 |
| Claude (all current models) | 1,671 |
| Gemini (estimate from Google’s documentation) | ≈1,430 |

## Tokenizer measurements

[`tokenizers/tokenizer-comparison.csv`](tokenizers/tokenizer-comparison.csv): 13 kinds of text. Claude used 55% more
tokens than GPT-5 overall (1,829 vs 1,179).

| Text | GPT-5 tokens | Claude tokens | Claude vs GPT-5 |
|---|---:|---:|---:|
| English prose | 82 | 116 | +41% |
| Python | 135 | 212 | +57% |
| SQL | 101 | 192 | +90% |
| JSON | 137 | 177 | +29% |
| CSV numbers | 134 | 137 | +2% |
| Spanish | 47 | 92 | +96% |
| Hindi | 52 | 128 | +146% |
| Urdu | 60 | 138 | +130% |
| Emoji & symbols | 45 | 84 | +87% |

[`tokenizers/tokens-per-word.csv`](tokenizers/tokens-per-word.csv): six kinds of English writing (1,053 words) and a
fiction sample translated into five languages. Claude ranged from 1,506 tokens per 1,000 words (casual chat) to 1,939
(academic), and from 2,208 (Spanish) to 3,470 (Urdu).

**Method.** Claude counts come from Anthropic’s `count_tokens` API, with the 8-token message wrapper subtracted so
the counts are for the text alone; every current Claude model returns the same count. GPT-5 counts use OpenAI’s
`o200k_base` encoding. Words are whitespace-separated. Last measured: see
[`tokenizers/measurement.json`](tokenizers/measurement.json). The sample texts are in
[`tokenizers/samples/`](tokenizers/samples), written for this dataset.

## License

Data and texts: [CC BY 4.0](LICENSE). You can use them for anything, including commercially, as long as you credit
**boring-web.com** with a link, for example: “Source: [boring-web.com](https://boring-web.com/llm-api-pricing)”.

The prices are copied from each provider’s public pricing page and can change without notice. Check the official
page before relying on a number for billing.

## More

- [LLM API pricing comparison](https://boring-web.com/llm-api-pricing): every model per million words
- [Claude vs GPT token counts](https://boring-web.com/claude-vs-gpt-tokens): the full write-up of the measurements
- [Token counter](https://boring-web.com/token-counter): exact Claude and GPT-5 counts for your own text, with the
  cost on every model

Found a wrong price? [Open an issue](../../issues).
