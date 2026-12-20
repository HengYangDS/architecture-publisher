---
subject: architecture-publisher:terms
role: reference
state: canonical
relations:
  governed_by: ../product-contract.md
---

# Terms

Each concept the plates, the page and the reader file name, the word English, Simplified Chinese and Traditional
Chinese name it by, and the keys of the product's words that use it. This table is the product's vocabulary in
those languages: `tests/terms.test.mjs` refuses a key listed here whose text in one of them does not hold its word.
Each word is set as code, as the product's words write it.

| Concept           | `en`                | `zh-CN`    | `zh-TW`    | Keys                                                                                                                                                              |
| ----------------- | ------------------- | ---------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| plates            | `plates`            | `图册`     | `圖冊`     | `plates.plates`, `plates.attached`, `plates.license`, `plates.colophonNote`                                                                                       |
| plate             | `plate`             | `图版`     | `圖版`     | `plates.plateCount`, `plates.plate`, `plates.readingNote`, `plates.indexLead`, `page.plate`, `page.plates`, `reader.unplated`, `reader.noPalette`, `reader.plate` |
| overview          | `overview`          | `总览`     | `總覽`     | `plates.overview`, `reader.notCarried`                                                                                                                            |
| view              | `view`              | `视图`     | `視圖`     | `page.overview`, `page.view`, `reader.unselected`, `reader.view`                                                                                                  |
| component         | `component`         | `组件`     | `元件`     | `page.component`, `plates.indexLead`, `reader.beyond`, `plates.readingNote`, `reader.component`                                                                   |
| group             | `group`             | `分组`     | `分組`     | `page.group`, `reader.beyond`, `reader.group`                                                                                                                     |
| relation          | `relation`          | `关系`     | `關係`     | `page.relations`, `reader.beyond`, `reader.relation`                                                                                                              |
| statement         | `statement`         | `陈述`     | `陳述`     | `reader.statements`, `reader.unselected`, `reader.unplated`, `reader.noPalette`, `reader.beyond`                                                                  |
| guide             | `guide`             | `导读`     | `導讀`     | `reader.guide`, `reader.noGuide`, `reader.notCarried`                                                                                                             |
| delivery          | `delivery`          | `交付物`   | `交付物`   | `reader.delivery`, `reader.noPalette`, `reader.verify`                                                                                                            |
| manifest          | `manifest`          | `清单`     | `清單`     | `plates.manifest`, `plates.colophonNote`, `reader.verify`                                                                                                         |
| pinned commit     | `pin`               | `固定提交` | `固定提交` | `reader.pin`, `reader.noCheckout`, `reader.check`                                                                                                                 |
| checkout          | `checkout`          | `检出目录` | `簽出目錄` | `reader.noCheckout`, `reader.check`                                                                                                                               |
| commit            | `commit`            | `提交`     | `提交`     | `plates.commit`                                                                                                                                                   |
| acceptance record | `acceptance record` | `验收记录` | `驗收記錄` | `plates.colophon`, `plates.colophonNote`                                                                                                                          |
| reviewer          | `reviewer`          | `审阅者`   | `審閱者`   | `plates.reviewer`                                                                                                                                                 |
| repository        | `repository`        | `仓库`     | `儲存庫`   | `plates.repository`, `reader.noCheckout`                                                                                                                          |
| model             | `model`             | `模型`     | `模型`     | `reader.model`, `plates.attached`, `reader.noGuide`, `reader.check`                                                                                               |
| web page          | `page`              | `网页`     | `網頁`     | `plates.page`, `plates.readingNote`                                                                                                                               |
| contents          | `contents`          | `目录`     | `目錄`     | `plates.contents`                                                                                                                                                 |
| index             | `index`             | `索引`     | `索引`     | `plates.index`, `plates.readingNote`, `page.index`                                                                                                                |
| data              | `data`              | `数据`     | `資料`     | `plates.data`, `reader.data`                                                                                                                                      |
| scope             | `scope`             | `范围`     | `範圍`     | `plates.scope`, `reader.scope`                                                                                                                                    |
| kind              | `kind`              | `种类`     | `種類`     | `page.kind`                                                                                                                                                       |
| after             | `after`             | `之后`     | `之後`     | `page.after`                                                                                                                                                      |
| at                | `at`                | `处`       | `處`       | `page.at`                                                                                                                                                         |
