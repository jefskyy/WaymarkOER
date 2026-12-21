# Licensing submitted teaching tools

The noncommercial requirement covers both educational content and code. Curators verify the author's published terms. This policy concerns external submissions and leaves the hub's license undecided.

## Candidates for review

- [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) permits noncommercial sharing and adaptation of instructional materials with attribution.
- [PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0) covers software. Its separate permission for educational institutions applies regardless of funding. Review that provision against the goal of preventing sales.
- [MIT](https://opensource.org/license/mit) permits selling copies. Avoid offering MIT as an alternative for the same code. Use “source-available” for published noncommercial source because the [Open Source Definition](https://opensource.org/osd) precludes restrictions on business use.

Prefer compatible GitHub templates. [GitHub also supports manual license files](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository). Contributors could put full code terms in LICENSE and content terms in LICENSE-CONTENT.md. Explain coverage in README.md, especially when one HTML file contains both. Documents without code need only content terms.

Proposed form fields include separate license dropdowns and an Other option with a required license link for human review.

## Contributor guide

Open [Licensing your teaching tool](../licensing.html) from Contribute. Edit [the guide source](licensing-body.html) and run `node scripts/pages.js` to regenerate the public page with shared navigation.

The worksheet example uses CC BY-NC 4.0 alone. [Sections 1–3](https://creativecommons.org/licenses/by-nc/4.0/legalcode.en) cover noncommercial purposes, sharing, adaptation and attribution. A contributor adapting an existing worksheet must also retain applicable prior notices and identify changes.

The simulation example separates the lesson from the program. Check the software notice against [PolyForm’s distribution, notices and permitted purposes](https://polyformproject.org/licenses/noncommercial/1.0.0). Keep the license URL and every supplied Required Notice line with distributed copies. The educational institution provision needs legal review before final adoption.
